import { useEffect, useRef, useState } from 'react';
import { Check, Edit3, Plus, RefreshCw, UserRound, UserRoundX } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
};

function recordId(record) {
  return record.id ?? record._id;
}

function statusTone(status) {
  if (status === 'Active') return 'green';
  if (status === 'Suspended') return 'yellow';
  return 'gray';
}

export default function ManagerTeamPage() {
  const [establishments, setEstablishments] = useState([]);
  const [establishmentId, setEstablishmentId] = useState('');
  const [waiters, setWaiters] = useState([]);
  const [isLoadingEstablishments, setIsLoadingEstablishments] = useState(true);
  const [isLoadingWaiters, setIsLoadingWaiters] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingWaiter, setEditingWaiter] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const waiterRequestSequence = useRef(0);

  useEffect(() => {
    let active = true;
    setIsLoadingEstablishments(true);
    apiRequest('/establishments', { token: getAccessToken() })
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error('La réponse des établissements est invalide.');
        if (!active) return;
        const ownedEstablishments = data.map((establishment) => ({
          ...establishment,
          id: recordId(establishment),
        }));
        setEstablishments(ownedEstablishments);
        setEstablishmentId((current) => current || ownedEstablishments[0]?.id || '');
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Impossible de charger vos établissements.');
      })
      .finally(() => {
        if (active) setIsLoadingEstablishments(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const sequence = waiterRequestSequence.current + 1;
    waiterRequestSequence.current = sequence;
    let active = true;

    if (!establishmentId) {
      setWaiters([]);
      setIsLoadingWaiters(false);
      return () => {
        active = false;
      };
    }

    setIsLoadingWaiters(true);
    setError('');
    apiRequest(`/establishments/${establishmentId}/waiters`, { token: getAccessToken() })
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error('La réponse des serveurs est invalide.');
        if (active && waiterRequestSequence.current === sequence) {
          setWaiters(data.map((waiter) => ({ ...waiter, id: recordId(waiter) })));
        }
      })
      .catch((requestError) => {
        if (active && waiterRequestSequence.current === sequence) {
          setError(requestError.message || 'Impossible de charger les serveurs.');
          setWaiters([]);
        }
      })
      .finally(() => {
        if (active && waiterRequestSequence.current === sequence) setIsLoadingWaiters(false);
      });

    return () => {
      active = false;
    };
  }, [establishmentId]);

  function openCreateForm() {
    setEditingWaiter(null);
    setForm(emptyForm);
    setError('');
    setNotice('');
    setIsFormOpen(true);
  }

  function openEditForm(waiter) {
    setEditingWaiter(waiter);
    setForm({
      fullName: waiter.fullName || '',
      email: waiter.email || '',
      phone: waiter.phone || '',
      password: '',
    });
    setError('');
    setNotice('');
    setIsFormOpen(true);
  }

  async function reloadWaiters() {
    const { data } = await apiRequest(
      `/establishments/${establishmentId}/waiters`,
      { token: getAccessToken() },
    );
    if (!Array.isArray(data)) throw new Error('La réponse des serveurs est invalide.');
    setWaiters(data.map((waiter) => ({ ...waiter, id: recordId(waiter) })));
  }

  async function saveWaiter(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setNotice('');

    const body = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    };
    if (form.password) body.password = form.password;

    try {
      if (editingWaiter) {
        await apiRequest(
          `/establishments/${establishmentId}/waiters/${editingWaiter.id}`,
          { method: 'PATCH', body, token: getAccessToken() },
        );
        setNotice('Compte Serveur mis à jour.');
      } else {
        await apiRequest(
          `/establishments/${establishmentId}/waiters`,
          { method: 'POST', body, token: getAccessToken() },
        );
        setNotice('Compte Serveur créé et activé. Le serveur peut se connecter avec son e-mail et le mot de passe défini.');
      }
      await reloadWaiters();
      setIsFormOpen(false);
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’enregistrer ce compte Serveur.');
    } finally {
      setIsSaving(false);
    }
  }

  async function updateWaiterStatus(waiter, status) {
    setError('');
    setNotice('');
    try {
      await apiRequest(
        `/establishments/${establishmentId}/waiters/${waiter.id}`,
        { method: 'PATCH', body: { status }, token: getAccessToken() },
      );
      await reloadWaiters();
      setNotice(status === 'Disabled' ? 'Compte Serveur désactivé.' : 'Compte Serveur réactivé.');
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier le statut du compte.');
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Serveur',
      render: (waiter) => <span className="font-semibold">{waiter.fullName || 'Nom indisponible'}</span>,
    },
    { key: 'email', label: 'E-mail', render: (waiter) => waiter.email || 'Non renseigné' },
    { key: 'phone', label: 'Téléphone', render: (waiter) => waiter.phone || 'Non renseigné' },
    {
      key: 'status',
      label: 'Statut',
      render: (waiter) => <Badge tone={statusTone(waiter.status)}>{waiter.status || 'Inconnu'}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (waiter) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => openEditForm(waiter)}>
            <Edit3 size={14} />
            Modifier
          </Button>
          {waiter.status === 'Disabled' || waiter.status === 'Suspended'
            ? (
              <Button size="sm" variant="outline" onClick={() => updateWaiterStatus(waiter, 'Active')}>
                <UserRound size={14} />
                Réactiver
              </Button>
            )
            : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateWaiterStatus(waiter, 'Disabled')}
              >
                <UserRoundX size={14} />
                Désactiver
              </Button>
            )}
        </div>
      ),
    },
  ];

  const selectedEstablishment = establishments.find((item) => item.id === establishmentId);

  return (
    <>
      <PageHeader
        eyebrow="Votre équipe"
        title="Comptes Serveur"
        description="Créez et gérez les accès des serveurs de vos établissements."
        action={(
          <Button onClick={openCreateForm} disabled={!establishmentId || isLoadingEstablishments}>
            <Plus size={16} />
            Ajouter un serveur
          </Button>
        )}
      />

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mb-4 rounded-xl bg-secondary-container px-4 py-3 text-sm text-secondary">
          {notice}
        </p>
      )}

      <div className="mb-5 max-w-xl">
        <label className="grid gap-2 text-sm font-semibold text-on-surface">
          Établissement
          <select
            value={establishmentId}
            onChange={(event) => setEstablishmentId(event.target.value)}
            disabled={isLoadingEstablishments || establishments.length === 0}
            className="w-full rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
          >
            {isLoadingEstablishments && <option value="">Chargement…</option>}
            {!isLoadingEstablishments && establishments.length === 0 && (
              <option value="">Aucun établissement disponible</option>
            )}
            {establishments.map((establishment) => (
              <option key={establishment.id} value={establishment.id}>
                {establishment.name || establishment.id}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selectedEstablishment && (
        <p className="mb-3 text-sm text-on-surface-variant">
          {waiters.length} compte{waiters.length === 1 ? '' : 's'} Serveur pour {selectedEstablishment.name}.
        </p>
      )}

      {isLoadingWaiters
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des serveurs…</p>
        : (
          <DataTable
            columns={columns}
            rows={waiters}
            emptyMessage={selectedEstablishment
              ? 'Aucun compte Serveur pour cet établissement.'
              : 'Créez d’abord un établissement pour gérer ses serveurs.'}
          />
        )}

      <Modal
        open={isFormOpen}
        onClose={() => {
          if (!isSaving) setIsFormOpen(false);
        }}
        title={editingWaiter ? 'Modifier le compte Serveur' : 'Créer un compte Serveur'}
      >
        <form onSubmit={saveWaiter} className="space-y-4">
          <Field
            label="Nom complet"
            value={form.fullName}
            onChange={(event) => setForm({ ...form, fullName: event.target.value })}
            autoComplete="name"
            maxLength={120}
            required
          />
          <Field
            label="E-mail de connexion"
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            autoComplete="email"
            maxLength={254}
            required
          />
          <Field
            label="Téléphone"
            type="tel"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            autoComplete="tel"
            maxLength={40}
          />
          <Field
            label={editingWaiter ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe initial'}
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required={!editingWaiter}
          />
          <p className="text-xs leading-5 text-on-surface-variant">
            {editingWaiter
              ? 'Laissez le champ vide pour conserver le mot de passe actuel.'
              : 'Le serveur utilisera cet e-mail et ce mot de passe pour se connecter. Le mot de passe sera haché par le Backend.'}
          </p>
          {error && (
            <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? <RefreshCw size={15} className="animate-spin" /> : <Check size={16} />}
            {isSaving ? 'Enregistrement…' : editingWaiter ? 'Enregistrer' : 'Créer et activer le compte'}
          </Button>
        </form>
      </Modal>
    </>
  );
}
