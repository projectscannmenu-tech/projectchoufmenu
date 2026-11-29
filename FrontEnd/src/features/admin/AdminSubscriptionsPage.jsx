import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, RefreshCw, X } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import AdminPaymentMethodsPanel from './AdminPaymentMethodsPanel.jsx';
import AdminPaymentsPanel from './AdminPaymentsPanel.jsx';

function recordId(record) {
  return typeof record === 'string' ? record : record?.id ?? record?._id;
}

function relatedName(value, fields) {
  if (!value || typeof value !== 'object') return 'Non renseigné';
  return fields.map((field) => value[field]).find(Boolean) || 'Non renseigné';
}

function priceText(value) {
  const amount = typeof value === 'string'
    ? value
    : value?.$numberDecimal || '';
  return amount ? `${amount.replace('.', ',')} TND` : 'Prix historique indisponible';
}

function formatDate(value) {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Non renseignée'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
}

function statusLabel(status) {
  return {
    Active: 'Actif',
    Pending: 'En attente',
    Suspended: 'Suspendu',
    Expired: 'Expiré',
    Cancelled: 'Annulé',
  }[status] ?? status ?? 'Inconnu';
}

function statusTone(status) {
  if (status === 'Active') return 'green';
  if (status === 'Pending') return 'yellow';
  if (status === 'Suspended') return 'orange';
  if (status === 'Cancelled' || status === 'Expired') return 'gray';
  return 'gray';
}

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activeTab, setActiveTab] = useState('subscriptions');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [selected, setSelected] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [nextPlanId, setNextPlanId] = useState('');

  const loadSubscriptions = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (statusFilter) query.set('status', statusFilter);
      if (search.trim()) query.set('search', search.trim());
      const { data } = await apiRequest(
        `/subscriptions${query.size ? `?${query.toString()}` : ''}`,
        { token: getAccessToken() },
      );
      if (!Array.isArray(data)) throw new Error('La réponse des abonnements est invalide.');
      setSubscriptions(data);
    } catch (requestError) {
      setError(requestError.message || 'Impossible de charger les abonnements.');
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadSubscriptions();
  }, [loadSubscriptions, refreshVersion]);

  useEffect(() => {
    apiRequest('/subscription-plans', { token: getAccessToken() })
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error('La réponse des offres est invalide.');
        setPlans(data);
      })
      .catch((requestError) => {
        setPlans([]);
        setError(requestError.message || 'Impossible de charger les offres pour modifier un abonnement.');
      });
  }, []);

  const activePlans = useMemo(
    () => plans.filter((plan) => plan.status === 'Active'),
    [plans],
  );

  async function updateSubscriptionStatus(subscription, status) {
    const id = recordId(subscription);
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      const { data } = await apiRequest(`/subscriptions/${id}/status`, {
        method: 'PATCH',
        token: getAccessToken(),
        body: { status },
      });
      setSubscriptions((current) => current.map((item) => (recordId(item) === id ? data : item)));
      setSelected((current) => (current && recordId(current) === id ? { ...current, ...data } : current));
      setSuccess(status === 'Suspended'
        ? 'Abonnement suspendu.'
        : status === 'Cancelled'
          ? 'Abonnement annulé; son historique est conservé.'
          : 'Abonnement réactivé.');
      if (status === 'Cancelled') setCancelTarget(null);
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier le statut de cet abonnement.');
    } finally {
      setBusyId(null);
    }
  }

  async function changeOffer(event) {
    event.preventDefault();
    const id = recordId(selected);
    if (!id || !nextPlanId) return;
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      const { data } = await apiRequest(`/subscriptions/${id}/plan`, {
        method: 'PATCH',
        token: getAccessToken(),
        body: { planId: nextPlanId },
      });
      setSubscriptions((current) => current.map((item) => (recordId(item) === id ? data : item)));
      setSelected(data);
      setSuccess('Offre et snapshot mis à jour pour cette demande en attente.');
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier l’offre.');
    } finally {
      setBusyId(null);
    }
  }

  async function showDetails(subscription) {
    setSelected(subscription);
    const id = recordId(subscription);
    if (!id) return;
    try {
      const { data } = await apiRequest(`/subscriptions/${id}`, { token: getAccessToken() });
      setSelected(data);
      setNextPlanId(recordId(data.planId) || '');
    } catch (requestError) {
      setError(requestError.message || 'Impossible de charger les détails de l’abonnement.');
    }
  }

  const columns = [
    {
      key: 'establishment',
      label: 'Établissement / gérant',
      render: (subscription) => (
        <div className="min-w-40">
          <p className="font-semibold">{relatedName(subscription.establishmentId, ['name'])}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {relatedName(subscription.establishmentId?.managerId, ['fullName', 'email'])}
          </p>
        </div>
      ),
    },
    {
      key: 'plan',
      label: 'Offre / prix',
      render: (subscription) => (
        <div>
          <p>{subscription.planSnapshot?.name || relatedName(subscription.planId, ['name'])}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {priceText(subscription.planSnapshot?.priceTnd ?? subscription.planId?.price)}
          </p>
        </div>
      ),
    },
    { key: 'startDate', label: 'Début', render: (subscription) => formatDate(subscription.startDate) },
    { key: 'endDate', label: 'Expiration', render: (subscription) => formatDate(subscription.endDate) },
    {
      key: 'status',
      label: 'Statut',
      render: (subscription) => <Badge tone={statusTone(subscription.status)}>{statusLabel(subscription.status)}</Badge>,
    },
    {
      key: 'renewalOf',
      label: 'Renouvellement',
      render: (subscription) => subscription.renewalOf
        ? <Badge tone="blue">Renouvellement</Badge>
        : <span className="text-sm text-on-surface-variant">Initial</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (subscription) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => showDetails(subscription)}>
            <Eye size={14} /> Détails
          </Button>
          {subscription.status === 'Active' && (
            <Button
              size="sm"
              variant="outline"
              disabled={busyId === recordId(subscription)}
              onClick={() => updateSubscriptionStatus(subscription, 'Suspended')}
            >
              Suspendre
            </Button>
          )}
          {subscription.status === 'Suspended' && (
            <Button
              size="sm"
              disabled={busyId === recordId(subscription)}
              onClick={() => updateSubscriptionStatus(subscription, 'Active')}
            >
              Réactiver
            </Button>
          )}
          {['Pending', 'Active', 'Suspended'].includes(subscription.status) && (
            <Button
              size="sm"
              variant="danger"
              disabled={busyId === recordId(subscription)}
              onClick={() => setCancelTarget(subscription)}
            >
              <X size={14} /> Annuler
            </Button>
          )}
        </div>
      ),
    },
  ];

  const tabs = [
    ['subscriptions', 'Abonnements'],
    ['payments', 'Paiements manuels'],
    ['methods', 'Moyens de paiement'],
  ];

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Abonnements et paiements"
        description="Consultez les périodes, suivez les renouvellements et vérifiez les paiements manuels."
        action={(
          <Button variant="outline" onClick={() => setRefreshVersion((value) => value + 1)} disabled={isLoading}>
            <RefreshCw size={15} /> Actualiser
          </Button>
        )}
      />

      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}

      <div role="tablist" aria-label="Gestion des abonnements" className="mb-5 flex flex-wrap gap-2 border-b border-outline-variant/50">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            onClick={() => setActiveTab(key)}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${activeTab === key ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'subscriptions' && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <SearchBox value={search} onChange={setSearch} placeholder="Rechercher par établissement ou gérant…" />
            <label className="flex items-center rounded-xl border border-outline-variant/70 bg-white px-3">
              <span className="sr-only">Filtrer les abonnements par statut</span>
              <select
                aria-label="Filtrer les abonnements par statut"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full bg-transparent py-2.5 text-sm outline-none"
              >
                <option value="">Tous les statuts</option>
                <option value="Pending">En attente</option>
                <option value="Active">Actifs</option>
                <option value="Suspended">Suspendus</option>
                <option value="Expired">Expirés</option>
                <option value="Cancelled">Annulés</option>
              </select>
            </label>
          </div>
          {isLoading
            ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des abonnements…</p>
            : <DataTable columns={columns} rows={subscriptions} emptyMessage="Aucun abonnement ne correspond à ces critères." />}
        </>
      )}
      {activeTab === 'payments' && (
        <AdminPaymentsPanel
          onPaymentReviewed={() => setRefreshVersion((value) => value + 1)}
        />
      )}
      {activeTab === 'methods' && <AdminPaymentMethodsPanel />}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Détails de l’abonnement">
        {selected && (
          <div className="space-y-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div><dt className="text-xs text-on-surface-variant">Établissement</dt><dd className="mt-1 font-semibold">{relatedName(selected.establishmentId, ['name'])}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Gérant</dt><dd className="mt-1 font-semibold">{relatedName(selected.establishmentId?.managerId, ['fullName', 'email'])}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Offre</dt><dd className="mt-1 font-semibold">{selected.planSnapshot?.name || relatedName(selected.planId, ['name'])}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Prix historique</dt><dd className="mt-1 font-semibold">{priceText(selected.planSnapshot?.priceTnd ?? selected.planId?.price)}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Durée</dt><dd className="mt-1 font-semibold">{selected.planSnapshot?.durationInMonths ?? selected.planId?.durationInMonths ?? 'Non renseignée'} mois</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Période</dt><dd className="mt-1 font-semibold">{formatDate(selected.startDate)} – {formatDate(selected.endDate)}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Statut</dt><dd className="mt-1"><Badge tone={statusTone(selected.status)}>{statusLabel(selected.status)}</Badge></dd></div>
              <div><dt className="text-xs text-on-surface-variant">Renouvellement de</dt><dd className="mt-1 font-semibold">{selected.renewalOf ? recordId(selected.renewalOf) : 'Abonnement initial'}</dd></div>
            </dl>
            {Array.isArray(selected.planSnapshot?.features) && selected.planSnapshot.features.length > 0 && (
              <div>
                <h3 className="font-semibold">Fonctionnalités du snapshot</h3>
                <ul className="mt-2 list-inside list-disc text-sm text-on-surface-variant">
                  {selected.planSnapshot.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </div>
            )}
            {selected.status === 'Pending'
              && new Date(selected.startDate).getTime() > Date.now()
              && activePlans.length > 0 && (
                <form onSubmit={changeOffer} className="border-t border-outline-variant/50 pt-4">
                  <label className="grid gap-2 text-sm font-medium">
                    Modifier l’offre avant le début
                    <select
                      value={nextPlanId}
                      onChange={(event) => setNextPlanId(event.target.value)}
                      className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
                    >
                      {activePlans.map((plan) => (
                        <option key={recordId(plan)} value={recordId(plan)}>
                          {plan.name} · {priceText(plan.price)} · {plan.durationInMonths} mois
                        </option>
                      ))}
                    </select>
                  </label>
                  <Button type="submit" className="mt-3" disabled={Boolean(busyId)}>
                    {busyId ? 'Mise à jour…' : 'Mettre à jour l’offre'}
                  </Button>
                </form>
              )}
          </div>
        )}
      </Modal>

      <Modal open={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} title="Annuler l’abonnement ?">
        {cancelTarget && (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-on-surface-variant">
              L’abonnement de {relatedName(cancelTarget.establishmentId, ['name'])} sera annulé.
              L’enregistrement et les paiements associés resteront consultables.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" disabled={Boolean(busyId)} onClick={() => setCancelTarget(null)}>Retour</Button>
              <Button
                variant="danger"
                disabled={Boolean(busyId)}
                onClick={() => updateSubscriptionStatus(cancelTarget, 'Cancelled')}
              >
                {busyId ? 'Annulation…' : 'Confirmer l’annulation'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
