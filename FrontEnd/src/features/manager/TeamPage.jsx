import { useCallback, useEffect, useState } from 'react';
import { Mail, Plus, Send, Trash2, UserCheck, UserX } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { getAccessToken } from '../auth/authStorage.js';
import { waitersService } from '../../services/waitersService.js';
import { useManagerEstablishments } from './ManagerEstablishmentContext.jsx';

const getId = (item) => item._id || item.id;

// ⚠️ adapte aux valeurs réelles de UserStatus (shared/constants/roles.js)
const STATUS_ACTIVE = 'active';
const STATUS_DISABLED = 'suspended';

const formatDate = (value) => new Date(value).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

export default function TeamPage() {
  const token = getAccessToken();
  const { activeEstablishmentId, activeEstablishment } = useManagerEstablishments();

  const [waiters, setWaiters] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState('');

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '' });
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    if (!activeEstablishmentId) { setWaiters([]); setInvitations([]); setLoading(false); return; }
    setLoading(true);
    setPageError('');
    try {
      const res = await waitersService.list(activeEstablishmentId, token);
      setWaiters(res.data?.waiters ?? []);
      setInvitations(res.data?.invitations ?? []);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, [activeEstablishmentId, token]);

  useEffect(() => { load(); }, [load]);

  function openInvite(prefill = { fullName: '', email: '' }) {
    setForm(prefill);
    setFormError('');
    setOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setFormError('');
    try {
      await waitersService.invite(activeEstablishmentId, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
      }, token);
      setOpen(false);
      setNotice(`Invitation envoyée à ${form.email.trim()}.`);
      await load();
    } catch (error) {
      setFormError(error.status === 409
        ? 'Un compte existe déjà avec cette adresse e-mail.'
        : error.message);
    } finally {
      setSending(false);
    }
  }

  async function toggleStatus(waiter) {
    const next = waiter.status === STATUS_ACTIVE ? STATUS_DISABLED : STATUS_ACTIVE;
    try {
      await waitersService.update(activeEstablishmentId, getId(waiter), { status: next }, token);
      await load();
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function removeWaiter(waiter) {
    if (!window.confirm(`Supprimer définitivement le compte de ${waiter.fullName} ?`)) return;
    try {
      await waitersService.remove(activeEstablishmentId, getId(waiter), token);
      await load();
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function revoke(invitation) {
    try {
      await waitersService.revokeInvitation(activeEstablishmentId, getId(invitation), token);
      await load();
    } catch (error) {
      setPageError(error.message);
    }
  }

  if (!activeEstablishmentId) {
    return (
      <>
        <PageHeader eyebrow="Votre équipe" title="Mon équipe" description="Invitez et gérez vos serveurs." />
        <Card className="p-8 text-center text-sm text-on-surface-variant">
          Créez ou choisissez d’abord un établissement dans l’onglet « Établissement ».
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={`Votre équipe · ${activeEstablishment?.name || ''}`}
        title="Mon équipe"
        description="Invitez vos serveurs par e-mail : ils créent eux-mêmes leur mot de passe."
        action={<Button onClick={() => openInvite()}><Plus size={17} />Inviter un serveur</Button>}
      />

      {notice && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm font-semibold text-secondary">{notice}</p>}

      {pageError && (
        <Card className="mb-4 p-4">
          <p role="alert" className="text-sm font-semibold text-error">{pageError}</p>
          <Button variant="outline" className="mt-3" onClick={load}>Réessayer</Button>
        </Card>
      )}

      {loading && <p className="text-sm text-on-surface-variant">Chargement…</p>}

      {!loading && (
        <div className="space-y-6">
          {/* Invitations en attente */}
          {invitations.length > 0 && (
            <section>
              <h2 className="mb-3 font-headline text-lg font-semibold">Invitations en attente</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {invitations.map((inv) => (
                  <Card key={getId(inv)} className="flex items-center justify-between gap-3 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700"><Mail size={18} /></span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{inv.fullName}</p>
                        <p className="truncate text-xs text-on-surface-variant">{inv.email}</p>
                        <p className="text-[11px] text-on-surface-variant">Expire le {formatDate(inv.expiresAt)}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button onClick={() => openInvite({ fullName: inv.fullName, email: inv.email })} aria-label="Renvoyer l’invitation" title="Renvoyer"
                        className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary"><Send size={15} /></button>
                      <button onClick={() => revoke(inv)} aria-label="Annuler l’invitation" title="Annuler"
                        className="rounded-lg p-2 text-on-surface-variant hover:bg-red-50 hover:text-error"><Trash2 size={15} /></button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Serveurs */}
          <section>
            <h2 className="mb-3 font-headline text-lg font-semibold">Serveurs ({waiters.length})</h2>
            {waiters.length === 0 ? (
              <Card className="p-8 text-center text-sm text-on-surface-variant">
                Aucun serveur pour le moment. Cliquez sur « Inviter un serveur ».
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {waiters.map((waiter) => {
                  const active = waiter.status === STATUS_ACTIVE;
                  return (
                    <Card key={getId(waiter)} className="flex items-center justify-between gap-3 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary-container font-headline font-semibold text-secondary">
                          {waiter.fullName.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{waiter.fullName}</p>
                          <p className="truncate text-xs text-on-surface-variant">{waiter.email}</p>
                          <Badge tone={active ? 'green' : 'gray'}>{active ? 'Actif' : 'Désactivé'}</Badge>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => toggleStatus(waiter)} aria-label={active ? 'Désactiver' : 'Réactiver'} title={active ? 'Désactiver' : 'Réactiver'}
                          className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary">
                          {active ? <UserX size={16} /> : <UserCheck size={16} />}
                        </button>
                        <button onClick={() => removeWaiter(waiter)} aria-label="Supprimer" title="Supprimer"
                          className="rounded-lg p-2 text-on-surface-variant hover:bg-red-50 hover:text-error"><Trash2 size={15} /></button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Inviter un serveur">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nom complet" value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} required maxLength={120} />
          <Field label="E-mail du serveur" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required maxLength={254} />
          <p className="text-xs leading-5 text-on-surface-variant">
            Un e-mail contenant un lien (valable 48 h) sera envoyé. Le serveur y choisit son mot de passe.
          </p>
          {formError && <p role="alert" className="text-sm font-semibold text-error">{formError}</p>}
          <Button type="submit" className="w-full" disabled={sending}>
            <Send size={16} />{sending ? 'Envoi…' : 'Envoyer l’invitation'}
          </Button>
        </form>
      </Modal>
    </>
  );
}