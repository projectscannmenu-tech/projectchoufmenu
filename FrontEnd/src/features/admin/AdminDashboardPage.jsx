import { CreditCard, RefreshCw, Store, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import AdminMetricCard from './AdminMetricCard.jsx';
import useAdminOverviewData from './useAdminOverviewData.js';

function relatedName(value, fields) {
  if (!value || typeof value !== 'object') return 'Non renseigné';
  return fields.map((field) => value[field]).find(Boolean) || 'Non renseigné';
}

function formatDate(value) {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Non renseignée'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
}

function statusTone(status) {
  if (status === 'Active') return 'green';
  if (status === 'Pending') return 'yellow';
  if (status === 'Suspended') return 'orange';
  return 'gray';
}

export default function AdminDashboardPage() {
  const { overview, isLoading, error, refresh } = useAdminOverviewData();
  const counts = overview?.counts ?? {};

  const managerColumns = [
    { key: 'fullName', label: 'Gérant', render: (manager) => <span className="font-semibold">{manager.fullName}</span> },
    { key: 'email', label: 'E-mail' },
    { key: 'status', label: 'Statut', render: (manager) => <Badge tone={statusTone(manager.status)}>{manager.status}</Badge> },
    { key: 'createdAt', label: 'Inscription', render: (manager) => formatDate(manager.createdAt) },
  ];
  const subscriptionColumns = [
    { key: 'establishmentId', label: 'Établissement', render: (subscription) => relatedName(subscription.establishmentId, ['name']) },
    {
      key: 'plan',
      label: 'Offre',
      render: (subscription) => subscription.planSnapshot?.name
        || relatedName(subscription.planId, ['name']),
    },
    { key: 'status', label: 'Statut', render: (subscription) => <Badge tone={statusTone(subscription.status)}>{subscription.status}</Badge> },
    { key: 'endDate', label: 'Expiration', render: (subscription) => formatDate(subscription.endDate) },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Console plateforme"
        title="Vue d’ensemble"
        description="Indicateurs calculés à partir des données réelles de la plateforme."
        action={(
          <Button variant="outline" onClick={refresh} disabled={isLoading}>
            <RefreshCw size={16} /> Actualiser
          </Button>
        )}
      />

      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AdminMetricCard icon={Users} label="Total des gérants" value={counts.managers} isLoading={isLoading} />
        <AdminMetricCard icon={Store} label="Total des établissements" value={counts.establishments} isLoading={isLoading} />
        <AdminMetricCard icon={CreditCard} label="Abonnements actifs" value={counts.activeSubscriptions} isLoading={isLoading} />
        <AdminMetricCard icon={CreditCard} label="Abonnements en attente" value={counts.pendingSubscriptions} isLoading={isLoading} />
        <AdminMetricCard icon={CreditCard} label="Abonnements suspendus" value={counts.suspendedSubscriptions} isLoading={isLoading} />
        <AdminMetricCard icon={CreditCard} label="Abonnements expirés" value={counts.expiredSubscriptions} isLoading={isLoading} />
        <AdminMetricCard icon={CreditCard} label="Paiements à vérifier" value={counts.pendingPayments} isLoading={isLoading} />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-lg font-semibold">Derniers gérants inscrits</h2>
              <p className="text-sm text-on-surface-variant">Données de la base MongoDB</p>
            </div>
            <Link to="/admin/utilisateurs" className="text-sm font-semibold text-primary">Tout voir</Link>
          </div>
          {isLoading
            ? <p role="status" className="py-6 text-center text-sm text-on-surface-variant">Chargement…</p>
            : <DataTable columns={managerColumns} rows={overview?.recentManagers ?? []} emptyMessage="Aucun gérant enregistré." />}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-lg font-semibold">Derniers abonnements</h2>
              <p className="text-sm text-on-surface-variant">Les périodes et statuts enregistrés</p>
            </div>
            <Link to="/admin/abonnements" className="text-sm font-semibold text-primary">Tout voir</Link>
          </div>
          {isLoading
            ? <p role="status" className="py-6 text-center text-sm text-on-surface-variant">Chargement…</p>
            : <DataTable columns={subscriptionColumns} rows={overview?.recentSubscriptions ?? []} emptyMessage="Aucun abonnement enregistré." />}
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="mb-4">
          <h2 className="font-headline text-lg font-semibold">Établissements par type</h2>
          <p className="text-sm text-on-surface-variant">Répartition calculée depuis les établissements enregistrés.</p>
        </div>
        {isLoading
          ? <p role="status" className="py-6 text-center text-sm text-on-surface-variant">Chargement…</p>
          : overview?.establishmentsByType?.length
            ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {overview.establishmentsByType.map((item) => (
                <div key={item._id} className="rounded-xl bg-surface-container-low p-4">
                  <p className="text-sm text-on-surface-variant">{item._id || 'Type non renseigné'}</p>
                  <p className="mt-1 font-headline text-2xl font-semibold">{item.count}</p>
                </div>
              ))}
            </div>
            : <p className="py-6 text-center text-sm text-on-surface-variant">Aucun établissement enregistré.</p>}
      </Card>
    </>
  );
}
