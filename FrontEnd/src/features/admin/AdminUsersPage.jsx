import { useEffect, useMemo, useRef, useState } from 'react';
import { Ban, Check, Clock3, Eye, RotateCcw, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import { listAdminManagers } from './adminApi.js';

const statusPresentation = {
  Pending: { label: 'En attente', tone: 'yellow' },
  Active: { label: 'Actif', tone: 'green' },
  Suspended: { label: 'Suspendu', tone: 'red' },
  Disabled: { label: 'Désactivé', tone: 'gray' },
};

function formatDate(value) {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Non renseignée'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
}

function managerId(manager) {
  return manager.id ?? manager._id;
}

function statusPresentationFor(status) {
  return statusPresentation[status] ?? { label: status || 'Inconnu', tone: 'gray' };
}

export default function AdminUsersPage() {
  const [managers, setManagers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');
  const [managerToDisable, setManagerToDisable] = useState(null);
  const [disableError, setDisableError] = useState('');
  const [selectedManager, setSelectedManager] = useState(null);
  const [managerDetails, setManagerDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [detailsUnavailable, setDetailsUnavailable] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  const detailRequestId = useRef(0);

  useEffect(() => {
    let active = true;
    listAdminManagers()
      .then((data) => {
        if (active) setManagers(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Impossible de charger les comptes gérant.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredManagers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr');
    return managers.filter((manager) => {
      const matchesStatus = !statusFilter || manager.status === statusFilter;
      const matchesSearch = !query || [manager.fullName, manager.email, manager.phone]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase('fr').includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [managers, search, statusFilter]);

  function applyManagerUpdate(id, data) {
    const mergeManager = (manager) => (
      managerId(manager) === id ? { ...manager, ...data } : manager
    );
    setManagers((current) => current.map(mergeManager));
    setSelectedManager((current) => (current ? mergeManager(current) : current));
    setManagerDetails((current) => (current ? mergeManager(current) : current));
  }

  async function updateStatus(manager, nextStatus) {
    const id = managerId(manager);
    if (!id) {
      setError('Identifiant du compte manquant ; son statut ne peut pas être modifié.');
      return;
    }

    setError('');
    setUpdatingId(id);
    try {
      const { data } = await apiRequest(`/users/${id}/status`, {
        method: 'PATCH',
        token: getAccessToken(),
        body: { status: nextStatus },
      });
      applyManagerUpdate(id, data);
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier le statut du compte.');
    } finally {
      setUpdatingId(null);
    }
  }

  async function disableManager() {
    const id = managerId(managerToDisable);
    if (!id) {
      setDisableError('Identifiant du compte manquant ; il ne peut pas être désactivé.');
      return;
    }

    setDisableError('');
    setUpdatingId(id);
    try {
      const { data } = await apiRequest(`/users/${id}`, {
        method: 'DELETE',
        token: getAccessToken(),
      });
      applyManagerUpdate(id, data);
      setManagerToDisable(null);
    } catch (requestError) {
      setDisableError(requestError.message || 'Impossible de désactiver le compte.');
    } finally {
      setUpdatingId(null);
    }
  }

  function closeDisableConfirmation() {
    setManagerToDisable(null);
    setDisableError('');
  }

  function closeDetails() {
    detailRequestId.current += 1;
    setSelectedManager(null);
    setManagerDetails(null);
    setDetailsUnavailable(false);
    setDetailsError('');
    setIsLoadingDetails(false);
  }

  async function showDetails(manager) {
    const id = managerId(manager);
    setSelectedManager(manager);
    setManagerDetails(manager);
    setDetailsUnavailable(false);
    setDetailsError('');

    if (!id) {
      setDetailsError('Identifiant du compte manquant ; les détails ne peuvent pas être chargés.');
      return;
    }

    const requestId = detailRequestId.current + 1;
    detailRequestId.current = requestId;
    setIsLoadingDetails(true);
    try {
      const { data } = await apiRequest(`/users/managers/${id}`, { token: getAccessToken() });
      if (detailRequestId.current === requestId) setManagerDetails(data);
    } catch (requestError) {
      if (detailRequestId.current !== requestId) return;
      if (requestError.status === 501) {
        setDetailsUnavailable(true);
      } else {
        setDetailsError(requestError.message || 'Impossible de charger les détails du gérant.');
      }
    } finally {
      if (detailRequestId.current === requestId) setIsLoadingDetails(false);
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Gérant',
      render: (manager) => <span className="font-semibold">{manager.fullName}</span>,
    },
    { key: 'email', label: 'E-mail' },
    {
      key: 'status',
      label: 'Statut',
      render: (manager) => {
        const status = statusPresentationFor(manager.status);
        return <Badge tone={status.tone}>{status.label}</Badge>;
      },
    },
    {
      key: 'createdAt',
      label: 'Inscription',
      render: (manager) => formatDate(manager.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (manager) => {
        const id = managerId(manager);
        const isUpdating = updatingId === id;
        return (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => showDetails(manager)}
              aria-label={`Voir les détails de ${manager.fullName}`}
            >
              <Eye size={15} />
              Détails
            </Button>
            {manager.status === 'Pending' && (
              <Button
                size="sm"
                disabled={isUpdating}
                onClick={() => updateStatus(manager, 'Active')}
              >
                <Check size={15} />
                {isUpdating ? 'Validation…' : 'Valider'}
              </Button>
            )}
            {manager.status === 'Active' && (
              <Button
                size="sm"
                variant="danger"
                disabled={isUpdating}
                onClick={() => {
                  setDisableError('');
                  setManagerToDisable(manager);
                }}
              >
                <Ban size={15} />
                Désactiver
              </Button>
            )}
            {['Suspended', 'Disabled'].includes(manager.status) && (
              <Button
                size="sm"
                disabled={isUpdating}
                onClick={() => updateStatus(manager, 'Active')}
              >
                <RotateCcw size={15} />
                {isUpdating ? 'Réactivation…' : 'Réactiver'}
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const activeCount = managers.filter((manager) => manager.status === 'Active').length;
  const pendingCount = managers.filter((manager) => manager.status === 'Pending').length;

  const establishments = Array.isArray(managerDetails?.establishments)
    ? managerDetails.establishments
    : null;
  const establishmentIds = Array.isArray(managerDetails?.establishmentIds)
    ? managerDetails.establishmentIds
    : null;

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Comptes gérant"
        description="Consultez les inscriptions et gérez l’accès des gérants à la plateforme."
      />

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <Users size={20} />
          </span>
          <div>
            <p className="text-sm text-on-surface-variant">Total des gérants</p>
            <p className="font-headline text-2xl font-semibold">{isLoading ? '…' : managers.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-green-500/10 text-green-700">
            <Check size={20} />
          </span>
          <div>
            <p className="text-sm text-on-surface-variant">Comptes actifs</p>
            <p className="font-headline text-2xl font-semibold">{isLoading ? '…' : activeCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-500/10 text-amber-700">
            <Clock3 size={20} />
          </span>
          <div>
            <p className="text-sm text-on-surface-variant">En attente d’activation</p>
            <p className="font-headline text-2xl font-semibold">{isLoading ? '…' : pendingCount}</p>
          </div>
        </Card>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-on-surface-variant">
          {filteredManagers.length} résultat{filteredManagers.length === 1 ? '' : 's'}
        </p>
        <div className="grid w-full gap-3 sm:max-w-2xl sm:grid-cols-[minmax(0,1fr)_190px]">
          <SearchBox value={search} onChange={setSearch} placeholder="Rechercher un gérant…" />
          <label className="flex items-center rounded-xl border border-outline-variant/70 bg-white px-3 focus-within:border-primary">
            <span className="sr-only">Filtrer les gérants par statut</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full bg-transparent py-2.5 text-sm text-on-surface outline-none"
              aria-label="Filtrer les gérants par statut"
            >
              <option value="">Tous les statuts</option>
              {Object.keys(statusPresentation).map((status) => (
                <option key={status} value={status}>{statusPresentation[status].label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des gérants…</p>
        : !error || managers.length > 0
          ? <DataTable columns={columns} rows={filteredManagers} emptyMessage="Aucun compte gérant trouvé." />
          : null}

      <Modal
        open={Boolean(selectedManager)}
        onClose={closeDetails}
        title="Détails du compte gérant"
      >
        {selectedManager && (
          <div className="space-y-4">
            {isLoadingDetails && (
              <p role="status" className="text-sm text-on-surface-variant">Chargement des détails…</p>
            )}
            {detailsUnavailable && (
              <p role="status" className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-900">
                L’API des détails renvoie actuellement une indisponibilité (501). Les établissements associés ne peuvent pas être chargés.
              </p>
            )}
            {detailsError && (
              <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">
                {detailsError}
              </p>
            )}

            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-on-surface-variant">Nom complet</dt>
                <dd className="mt-1 font-semibold">{managerDetails?.fullName || selectedManager.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">E-mail</dt>
                <dd className="mt-1 break-all font-semibold">{managerDetails?.email || selectedManager.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Téléphone</dt>
                <dd className="mt-1 font-semibold">{managerDetails?.phone || selectedManager.phone || 'Non renseigné'}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Statut</dt>
                <dd className="mt-1">
                  <Badge tone={statusPresentationFor(managerDetails?.status ?? selectedManager.status).tone}>
                    {statusPresentationFor(managerDetails?.status ?? selectedManager.status).label}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Date d’inscription</dt>
                <dd className="mt-1 font-semibold">{formatDate(managerDetails?.createdAt ?? selectedManager.createdAt)}</dd>
              </div>
            </dl>

            <div className="border-t border-outline-variant/50 pt-4">
              <h3 className="font-semibold">Établissements associés</h3>
              {establishments
                ? establishments.length > 0
                  ? <ul className="mt-3 space-y-3">
                    {establishments.map((establishment, index) => {
                      if (typeof establishment === 'string') {
                        return (
                          <li
                            key={`${establishment}-${index}`}
                            className="rounded-xl border border-outline-variant/50 px-3 py-2 text-sm"
                          >
                            {establishment}
                          </li>
                        );
                      }

                      const label = establishment.name
                        || establishment.id
                        || establishment._id
                        || 'Nom non fourni';
                      const key = establishment.id
                        || establishment._id
                        || establishment.slug
                        || `${label}-${index}`;
                      return (
                        <li
                          key={key}
                          className="rounded-xl border border-outline-variant/50 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold">{label}</p>
                            {establishment.type && (
                              <Badge tone="orange">{establishment.type}</Badge>
                            )}
                          </div>
                          {establishment.address && (
                            <p className="mt-2 text-sm text-on-surface-variant">
                              {establishment.address}
                            </p>
                          )}
                          {(establishment.phone || establishment.email || establishment.slug) && (
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
                              {establishment.phone && <span>{establishment.phone}</span>}
                              {establishment.email && <span>{establishment.email}</span>}
                              {establishment.slug && <span>/{establishment.slug}</span>}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  : <p className="mt-1 text-sm text-on-surface-variant">Aucun établissement associé.</p>
                : establishmentIds?.length
                  ? <p className="mt-1 text-sm text-on-surface-variant">
                    {establishmentIds.length} association{establishmentIds.length > 1 ? 's' : ''} reçue{establishmentIds.length > 1 ? 's' : ''}, mais les noms ne sont pas fournis par l’API.
                  </p>
                  : <p className="mt-1 text-sm text-on-surface-variant">
                    Information non fournie par l’API actuelle.
                  </p>}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(managerToDisable)}
        onClose={closeDisableConfirmation}
        title="Confirmer la désactivation"
      >
        {managerToDisable && (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-on-surface-variant">
              Désactiver le compte de <span className="font-semibold text-on-surface">{managerToDisable.fullName}</span> ?
              Le compte passera au statut « Désactivé ». Ses établissements et son historique seront conservés.
            </p>
            {disableError && (
              <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">
                {disableError}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={closeDisableConfirmation}
                disabled={updatingId === managerId(managerToDisable)}
              >
                Annuler
              </Button>
              <Button
                variant="danger"
                onClick={disableManager}
                disabled={updatingId === managerId(managerToDisable)}
              >
                {updatingId === managerId(managerToDisable)
                  ? 'Désactivation…'
                  : 'Confirmer la désactivation'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
