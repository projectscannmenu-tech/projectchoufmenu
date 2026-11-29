import crypto from 'node:crypto';
import bcrypt from 'bcryptjs'; // ⚠️ utilise la même lib que ton module auth (bcrypt ou bcryptjs)
import { User } from './users.model.js'; // ⚠️ adapte le nom du fichier du modèle
import { WaiterInvitation } from './waiter-invitations.model.js';
import { Establishment } from '../establishments/establishments.model.js';
import { AppError } from '../../shared/errors/app-error.js';
import { UserRole, UserStatus } from '../../shared/constants/roles.js';
import { sendMail } from '../../config/mailer.js';

const INVITE_TTL_MS = 48 * 60 * 60 * 1000;
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function invalidInvitation() {
  return new AppError('This invitation is invalid or has expired.', { statusCode: 400, code: 'INVALID_INVITATION' });
}

async function findValidInvitation(token) {
  const invitation = await WaiterInvitation.findOne({
    tokenHash: hashToken(token),
    status: 'pending',
    expiresAt: { $gt: new Date() },
  });
  if (!invitation) throw invalidInvitation();
  return invitation;
}

export const waitersService = {
  async list(establishmentId) {
    const [waiters, invitations] = await Promise.all([
      User.find({ role: UserRole.WAITER, establishmentId }).sort({ createdAt: -1 }).lean(),
      WaiterInvitation.find({ establishmentId, status: 'pending', expiresAt: { $gt: new Date() } })
        .select('fullName email expiresAt createdAt').sort({ createdAt: -1 }).lean(),
    ]);
    return { waiters, invitations };
  },

  async invite(manager, establishmentId, { fullName, email }) {
    if (await User.exists({ email })) {
      throw new AppError('An account with this email already exists.', { statusCode: 409, code: 'EMAIL_TAKEN' });
    }
    const establishment = await Establishment.findById(establishmentId).select('name').lean();
    if (!establishment) throw new AppError('Establishment not found', { statusCode: 404, code: 'NOT_FOUND' });

    // une seule invitation active par e-mail et par établissement (renvoi = remplacement)
    await WaiterInvitation.updateMany(
      { establishmentId, email, status: 'pending' },
      { $set: { status: 'revoked' } },
    );

    const token = crypto.randomBytes(32).toString('hex'); // 64 caractères hex
    const invitation = await WaiterInvitation.create({
      establishmentId,
      invitedBy: manager.id,
      fullName,
      email,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    });

    const link = `${process.env.FRONTEND_URL.replace(/\/+$/, '')}/creer-compte-serveur?token=${token}`;
    try {
      await sendMail({
        to: email,
        subject: `Invitation à rejoindre ${establishment.name} sur ChoufMenu`,
        html: `
          <p>Bonjour ${escapeHtml(fullName)},</p>
          <p>Vous êtes invité(e) à rejoindre <strong>${escapeHtml(establishment.name)}</strong> en tant que serveur.</p>
          <p><a href="${link}">Créer mon compte</a></p>
          <p>Ce lien est valable 48 heures.</p>`,
      });
    } catch {
      await invitation.deleteOne(); // pas d'invitation fantôme si l'envoi échoue
      throw new AppError('The invitation email could not be sent.', { statusCode: 502, code: 'EMAIL_FAILED' });
    }

    return { id: invitation.id, email, fullName, expiresAt: invitation.expiresAt };
  },

  async update(establishmentId, userId, changes) {
    const waiter = await User.findOneAndUpdate(
      { _id: userId, establishmentId, role: UserRole.WAITER },
      { $set: changes },
      { new: true, runValidators: true },
    ).lean();
    if (!waiter) throw new AppError('Waiter not found', { statusCode: 404, code: 'NOT_FOUND' });
    return waiter;
  },

  async remove(establishmentId, userId) {
    const waiter = await User.findOneAndDelete({ _id: userId, establishmentId, role: UserRole.WAITER });
    if (!waiter) throw new AppError('Waiter not found', { statusCode: 404, code: 'NOT_FOUND' });
  },

  async revokeInvitation(establishmentId, invitationId) {
    const result = await WaiterInvitation.updateOne(
      { _id: invitationId, establishmentId, status: 'pending' },
      { $set: { status: 'revoked' } },
    );
    if (result.matchedCount !== 1) throw new AppError('Invitation not found', { statusCode: 404, code: 'NOT_FOUND' });
  },

  // --- Public (le serveur n'est pas connecté) ---
  async getInvitation(token) {
    const invitation = await findValidInvitation(token);
    const establishment = await Establishment.findById(invitation.establishmentId).select('name').lean();
    return { email: invitation.email, fullName: invitation.fullName, establishmentName: establishment?.name ?? '' };
  },

  async acceptInvitation(token, password) {
    // "claim" atomique : empêche d'utiliser deux fois le même lien
    const invitation = await WaiterInvitation.findOneAndUpdate(
      { tokenHash: hashToken(token), status: 'pending', expiresAt: { $gt: new Date() } },
      { $set: { status: 'accepted' } },
      { new: true },
    );
    if (!invitation) throw invalidInvitation();

    try {
      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({
        fullName: invitation.fullName,
        email: invitation.email,
        passwordHash,
        role: UserRole.WAITER,
        establishmentId: invitation.establishmentId,
        status: UserStatus.ACTIVE, // ⚠️ vérifie le nom dans shared/constants/roles.js
      });
      return { id: user.id, email: user.email };
    } catch (error) {
      await WaiterInvitation.updateOne({ _id: invitation._id }, { $set: { status: 'pending' } }); // on rend le lien réutilisable
      if (error?.code === 11000) {
        throw new AppError('An account with this email already exists.', { statusCode: 409, code: 'EMAIL_TAKEN' });
      }
      throw error;
    }
  },
};