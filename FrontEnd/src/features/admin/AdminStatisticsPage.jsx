import { useEffect, useMemo, useState } from 'react';
import { CreditCard, RefreshCw, Store, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import AdminManagerGrowthChart from './AdminManagerGrowthChart.jsx';
import AdminMetricCard from './AdminMetricCard.jsx';

function sum(entries = []) {
  return entries.reduce((total, entry) => total + (entry.count || 0), 0);
}

function labelForStatus(status) {
  return {
    Active: 'Actif',
    Pending: 'En attente',
    Suspended: 'Suspendu',
    Expired: 'Expiré',
    Cancelled: 'Annulé',
  }[status] ?? status ?? 'Non renseigné';
}

function toneForStatus(status) {
  if (status === 'Active' || status === 'Confirmed') return 'green';
  if (status === 'Pending') return 'yellow';
  if (status === 'Rejected' || status === 'Cancelled' || status === 'Expired') return 'red';
  return 'gray';
}

export default function AdminStatisticsPage() {
  const [period, setPeriod] = useState('month');
  const [statistics, setStatistics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    apiRequest(`/admin/dashboard/statistics?period=${period}`, { token: getAccessToken() })
      .then(({ data }) => {
        if (!data || !Array.isArray(data.managerRegistrations)) {
          throw new Error('La réponse des statistiques Admin est invalide.');
        }
        if (active) setStatistics(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Impossible de charger les statistiques.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, refreshVersion]);

  const managerCount = useMemo(() => sum(statistics?.managerRegistrations), [statistics]);
  const establishmentCount = useMemo(() => sum(statistics?.establishmentRegistrations), [statistics]);
  const subscriptionCount = useMemo(() => sum(statistics?.subscriptionRequests), [statistics]);
  const renewalCount = useMemo(() => sum(statistics?.renewalRequests), [statistics]);

  return (
    <>
      <PageHeader
        eyebrow="Données de la plateforme"
        title="Statistiques"
        description="Évolutions et répartitions calculées à partir des données MongoDB."
        action={(
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="statistics-period">Période des statistiques</label>
            <select
              id="statistics-period"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2 text-sm"
            >
              <option value="month">12 derniers mois</option>
              <option value="year">5 dernières années</option>
            </select>
            <Button variant="outline" onClick={() => setRefreshVersion((value) => value + 1)} disabled={isLoading}>
              <RefreshCw size={15} /> Actualiser
            </Button>
          </div>
        )}
      />

      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard icon={Users} label="Gérants inscrits sur la période" value={managerCount} isLoading={isLoading} />
        <AdminMetricCard icon={Store} label="Établissements créés sur la période" value={establishmentCount} isLoading={isLoading} />
        <AdminMetricCard icon={CreditCard} label="Demandes d’abonnement" value={subscriptionCount} isLoading={isLoading} />
        <AdminMetricCard icon={CreditCard} label="Demandes de renouvellement" value={renewalCount} isLoading={isLoading} />
      </div>

      {statistics && (
        <div className="mt-6">
          <AdminManagerGrowthChart data={statistics} period={period} />
        </div>
      )}

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <Card className="p-5">
          <h2 className="font-headline text-lg font-semibold">Abonnements par statut</h2>
          <p className="mb-4 mt-1 text-sm text-on-surface-variant">Statut effectif, dates d’expiration comprises.</p>
          {isLoading
            ? <p role="status" className="py-6 text-center text-sm text-on-surface-variant">Chargement…</p>
            : statistics?.subscriptionStatusCounts?.length
              ? <ul className="space-y-3">
                {statistics.subscriptionStatusCounts.map((item) => (
                  <li key={item._id} className="flex items-center justify-between gap-2">
                    <Badge tone={toneForStatus(item._id)}>{labelForStatus(item._id)}</Badge>
                    <span className="font-semibold">{item.count}</span>
                  </li>
                ))}
              </ul>
              : <p className="py-6 text-center text-sm text-on-surface-variant">Aucun abonnement enregistré.</p>}
        </Card>

        <Card className="p-5">
          <h2 className="font-headline text-lg font-semibold">Répartition des offres</h2>
          <p className="mb-4 mt-1 text-sm text-on-surface-variant">Snapshots conservés, y compris les offres archivées.</p>
          {isLoading
            ? <p role="status" className="py-6 text-center text-sm text-on-surface-variant">Chargement…</p>
            : statistics?.subscriptionsByPlan?.length
              ? <ul className="space-y-3">
                {statistics.subscriptionsByPlan.map((item) => (
                  <li key={item._id ?? 'legacy-unknown'} className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm">{item._id || 'Nom historique indisponible'}</span>
                    <span className="font-semibold">{item.count}</span>
                  </li>
                ))}
              </ul>
              : <p className="py-6 text-center text-sm text-on-surface-variant">Aucune souscription enregistrée.</p>}
        </Card>

        <Card className="p-5">
          <h2 className="font-headline text-lg font-semibold">Paiements</h2>
          <p className="mb-4 mt-1 text-sm text-on-surface-variant">Historique des décisions Admin.</p>
          {isLoading
            ? <p role="status" className="py-6 text-center text-sm text-on-surface-variant">Chargement…</p>
            : statistics?.paymentStatusCounts?.length
              ? <ul className="space-y-3">
                {statistics.paymentStatusCounts.map((item) => (
                  <li key={item._id} className="flex items-center justify-between gap-2">
                    <Badge tone={toneForStatus(item._id)}>{item._id}</Badge>
                    <span className="font-semibold">{item.count}</span>
                  </li>
                ))}
              </ul>
              : <p className="py-6 text-center text-sm text-on-surface-variant">Aucun paiement enregistré.</p>}
        </Card>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-headline text-lg font-semibold">Établissements par type</h2>
          {isLoading
            ? <p role="status" className="py-6 text-center text-sm text-on-surface-variant">Chargement…</p>
            : statistics?.establishmentsByType?.length
              ? <div className="mt-4 flex flex-wrap gap-2">
                {statistics.establishmentsByType.map((item) => (
                  <Badge key={item._id} tone="orange">{item._id || 'Type non renseigné'} · {item.count}</Badge>
                ))}
              </div>
              : <p className="mt-3 text-sm text-on-surface-variant">Aucun établissement enregistré.</p>}
        </Card>
        <Card className="p-5">
          <h2 className="font-headline text-lg font-semibold">État des établissements</h2>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">
            Le modèle d’établissement ne contient pas de statut actif/inactif. Ces totaux ne sont pas déduits du statut du gérant afin de ne pas présenter une interprétation comme une donnée métier.
          </p>
        </Card>
      </div>
    </>
  );
}
