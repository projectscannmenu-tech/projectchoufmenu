import { useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import { waitersService } from '../../services/waitersService.js';

export default function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState(false);

  // Vérifie le lien dès l'ouverture de la page
  useEffect(() => {
    if (!/^[a-f\d]{64}$/i.test(token)) {
      setLoadError('Ce lien d’invitation est incomplet.');
      setLoading(false);
      return;
    }
    waitersService.getInvitation(token)
      .then((res) => setInvitation(res.data))
      .catch((error) => setLoadError(
        error.status === 400
          ? 'Ce lien d’invitation est invalide ou a expiré. Demandez à votre gérant de vous en envoyer un nouveau.'
          : error.message,
      ))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    if (password !== confirm) {
      setFormError('Les deux mots de passe ne sont pas identiques.');
      return;
    }
    setSubmitting(true);
    try {
      await waitersService.acceptInvitation(token, password);
      setDone(true);
    } catch (error) {
      setFormError(error.status === 409
        ? 'Un compte existe déjà avec cette adresse e-mail.'
        : error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-sm text-on-surface-variant">Vérification du lien…</p>;

  if (loadError) {
    return (
      <div className="animate-fade-up" role="alert">
        <h1 className="font-headline text-3xl font-semibold">Invitation indisponible</h1>
        <p className="mt-3 text-sm leading-6 text-on-surface-variant">{loadError}</p>
        <Link to="/connexion" className="mt-7 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
          Aller à la connexion <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="animate-fade-up" role="status">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary-container text-secondary"><Check size={22} /></span>
        <h1 className="mt-5 font-headline text-3xl font-semibold">Compte créé</h1>
        <p className="mt-3 text-sm leading-6 text-on-surface-variant">
          Votre compte serveur est prêt. Vous pouvez maintenant vous connecter avec votre e-mail et votre mot de passe.
        </p>
        <Link to="/connexion" className="mt-7 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
          Se connecter <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Invitation</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">Rejoignez {invitation.establishmentName}</h1>
      <p className="mt-2 text-sm leading-6 text-on-surface-variant">
        Bonjour {invitation.fullName}, choisissez votre mot de passe pour créer votre compte serveur.
      </p>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <Field label="E-mail" type="email" value={invitation.email} readOnly />
        <Field label="Mot de passe" type="password" autoComplete="new-password" placeholder="Au moins 8 caractères"
          value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} maxLength={128} />
        <Field label="Confirmer le mot de passe" type="password" autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} maxLength={128} />
        {formError && <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{formError}</p>}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Création…' : 'Créer mon compte'}
          {!submitting && <ArrowRight size={16} />}
        </Button>
      </form>
    </div>
  );
}