import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock3,
  CookingPot,
  RefreshCw,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { getAccessToken } from '../auth/authStorage.js';

const orderStatuses = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Served',
  'Rejected',
  'Cancelled',
];

const statusNames = {
  Pending: 'À traiter',
  Accepted: 'Acceptée',
  Preparing: 'En préparation',
  Ready: 'Prête à servir',
  Served: 'Servie',
  Rejected: 'Refusée',
  Cancelled: 'Annulée',
};

const statusTones = {
  Pending: 'orange',
  Accepted: 'blue',
  Preparing: 'yellow',
  Ready: 'green',
  Served: 'gray',
  Rejected: 'red',
  Cancelled: 'gray',
};

const nextStatuses = {
  Accepted: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Served',
};

const progressStatuses = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Served'];

function recordId(record) {
  if (typeof record === 'string') return record;
  return record?.id ?? record?._id ?? '';
}

function tableName(order) {
  return typeof order.tableId === 'object'
    ? order.tableId?.tableNumber || 'Table indisponible'
    : 'Table indisponible';
}

function formatPrice(value) {
  const amount = typeof value === 'string'
    ? value
    : value?.$numberDecimal ?? value?.toString?.() ?? '';
  const numericAmount = Number(amount);
  return amount && Number.isFinite(numericAmount)
    ? `${new Intl.NumberFormat('fr-TN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    }).format(numericAmount)} TND`
    : '—';
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-TN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function normalizeOrder(order) {
  return {
    ...order,
    id: recordId(order),
    tableName: tableName(order),
    itemSummary: (order.items || [])
      .map((item) => `${item.quantity} × ${item.productName}`)
      .join(', '),
    receivedAt: formatDateTime(order.createdAt),
  };
}

async function explainForbiddenRequest(error, establishmentId) {
  if (error.status !== 403 || error.message !== 'You are not allowed to perform this action') {
    return error.message || 'Impossible de charger les commandes.';
  }

  try {
    const { data } = await apiRequest('/auth/me', { token: getAccessToken() });
    const apiEstablishmentId = recordId(data?.establishmentId);
    if (data?.role !== 'Waiter') {
      return `Le Backend identifie ce compte avec le rôle « ${data?.role || 'inconnu'} », pas « Waiter ». Vérifiez le rôle du compte Serveur auprès du gérant.`;
    }
    if (!apiEstablishmentId || apiEstablishmentId !== establishmentId) {
      return 'Le compte Serveur et l’établissement demandé ne correspondent pas. Déconnectez-vous puis reconnectez-vous avec le compte associé à cet établissement.';
    }
    return 'Le compte est bien identifié comme Waiter, mais le Backend actif refuse encore cette route. Redémarrez le Backend depuis le dossier BackEnd, puis déconnectez-vous et reconnectez-vous.';
  } catch {
    return error.message;
  }
}

export default function ServerPages({ page }) {
  const { user } = useAuth();
  const { orderId } = useParams();
  const navigate = useNavigate();
  const establishmentId = user?.establishmentId || '';
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const loadSequence = useRef(0);

  const loadOrders = useCallback(async () => {
    const requestId = ++loadSequence.current;
    if (!establishmentId) {
      setOrders([]);
      setIsLoading(false);
      setHasLoaded(false);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest(
        `/establishments/${establishmentId}/orders`,
        { token: getAccessToken() },
      );
      if (!Array.isArray(data)) throw new Error('La réponse des commandes est invalide.');
      if (requestId !== loadSequence.current) return;
      setOrders(data.map(normalizeOrder));
      setHasLoaded(true);
      setLastUpdated(new Date());
    } catch (requestError) {
      if (requestId !== loadSequence.current) return;
      setError(await explainForbiddenRequest(requestError, establishmentId));
    } finally {
      if (requestId === loadSequence.current) setIsLoading(false);
    }
  }, [establishmentId]);

  useEffect(() => {
    if (page === 'detail') return undefined;
    loadOrders();
    if (!establishmentId) return undefined;
    const timer = window.setInterval(loadOrders, 20000);
    return () => {
      window.clearInterval(timer);
      loadSequence.current += 1;
    };
  }, [establishmentId, loadOrders, page]);

  async function changeStatus(order, action) {
    if (!establishmentId || !order?.id) return;
    if (action === 'reject' && !window.confirm('Refuser cette commande ?')) return;
    setBusyOrderId(order.id);
    setError('');
    setNotice('');
    try {
      if (action === 'accept' || action === 'reject') {
        await apiRequest(
          `/establishments/${establishmentId}/orders/${order.id}/${action}`,
          { method: 'POST', token: getAccessToken() },
        );
      } else {
        await apiRequest(
          `/establishments/${establishmentId}/orders/${order.id}/status`,
          {
            method: 'PATCH',
            body: { status: action },
            token: getAccessToken(),
          },
        );
      }
      setNotice('Le statut de la commande a été mis à jour.');
      await loadOrders();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier cette commande.');
    } finally {
      setBusyOrderId('');
    }
  }

  const activeOrders = orders.filter((order) => (
    ['Pending', 'Accepted', 'Preparing', 'Ready'].includes(order.status)
  ));
  const filteredOrders = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase('fr');
    return orders.filter((order) => {
      if (statusFilter && order.status !== statusFilter) return false;
      if (!needle) return true;
      return `${order.id} ${order.tableName} ${order.itemSummary}`
        .toLocaleLowerCase('fr')
        .includes(needle);
    });
  }, [orders, search, statusFilter]);

  const tableOrderCounts = useMemo(() => {
    const counts = new Map();
    for (const order of activeOrders) {
      if (order.tableName === 'Table indisponible') continue;
      counts.set(order.tableName, (counts.get(order.tableName) || 0) + 1);
    }
    return [...counts.entries()].sort((left, right) => left[0].localeCompare(right[0], 'fr'));
  }, [activeOrders]);

  const columns = [
    {
      key: 'id',
      label: 'Commande',
      render: (order) => (
        <Link to={`/serveur/commandes/${order.id}`} className="font-semibold text-primary hover:underline">
          #{String(order.id).slice(-6).toUpperCase()}
        </Link>
      ),
    },
    { key: 'tableName', label: 'Table' },
    { key: 'itemSummary', label: 'Articles', render: (order) => order.itemSummary || '—' },
    { key: 'receivedAt', label: 'Reçue à' },
    {
      key: 'status',
      label: 'Statut',
      render: (order) => <Badge tone={statusTones[order.status] || 'gray'}>{statusNames[order.status] || order.status}</Badge>,
    },
    {
      key: 'action',
      label: 'Action',
      render: (order) => (
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/serveur/commandes/${order.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-primary">
            Détails <ArrowRight size={14} />
          </Link>
          <OrderActionButton
            order={order}
            busy={busyOrderId === order.id}
            onChange={changeStatus}
          />
        </div>
      ),
    },
  ];

  if (page === 'detail') {
    return (
      <ServerOrderDetail
        establishmentId={establishmentId}
        orderId={orderId}
        onBack={() => navigate('/serveur/commandes')}
      />
    );
  }

  if (!establishmentId) {
    return (
      <>
        <PageHeader eyebrow="Espace Serveur" title="Compte non associé" description="Ce compte ne contient pas d’établissement associé." />
        <Card className="p-6 text-sm text-on-surface-variant">
          Demandez au gérant de vérifier l’établissement lié à votre compte Serveur.
        </Card>
      </>
    );
  }

  const pendingCount = orders.filter((order) => order.status === 'Pending').length;
  const preparingCount = orders.filter((order) => order.status === 'Preparing').length;
  const readyCount = orders.filter((order) => order.status === 'Ready').length;

  if (page === 'orders') {
    return (
      <>
        <PageHeader
          eyebrow="Le service en salle"
          title="Commandes reçues"
          description="Commandes de votre établissement chargées depuis le Backend et actualisées automatiquement."
          action={(
            <Button variant="outline" onClick={loadOrders} disabled={isLoading}>
              <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} /> Actualiser
            </Button>
          )}
        />
        {error && <ErrorBanner message={error} />}
        {notice && <NoticeBanner message={notice} />}
        <OrderFilters
          orders={orders}
          search={search}
          onSearch={setSearch}
          status={statusFilter}
          onStatus={setStatusFilter}
        />
        {!hasLoaded && isLoading
          ? <LoadingMessage text="Chargement des commandes…" />
          : !hasLoaded
            ? <Card className="p-6 text-sm text-on-surface-variant">Les commandes ne sont pas disponibles tant que le serveur n’a pas répondu.</Card>
            : isLoading
              ? <p role="status" className="mb-3 text-xs text-on-surface-variant">Actualisation…</p>
              : null}
        {hasLoaded && (
          <DataTable
            columns={columns}
            rows={filteredOrders}
            emptyMessage="Aucune commande réelle ne correspond à ces filtres."
          />
        )}
        {lastUpdated && <LastUpdated value={lastUpdated} />}
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={new Intl.DateTimeFormat('fr-TN', { dateStyle: 'full' }).format(new Date())}
        title={`Bonjour${user?.name ? `, ${user.name}` : ''} 👋`}
        description="Suivez les commandes réelles de votre établissement."
        action={(
          <Button onClick={() => navigate('/serveur/commandes')}>
            <ArrowRight size={16} /> Toutes les commandes
          </Button>
        )}
      />
      {error && <ErrorBanner message={error} />}
      {notice && <NoticeBanner message={notice} />}
      {!hasLoaded && isLoading
        ? <LoadingMessage text="Chargement du service…" />
        : !hasLoaded
          ? <Card className="p-6 text-sm text-on-surface-variant">Les commandes ne sont pas disponibles tant que le serveur n’a pas répondu.</Card>
          : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Clock3} label="À traiter" value={pendingCount} tone="orange" />
                <StatCard icon={CookingPot} label="En préparation" value={preparingCount} tone="yellow" />
                <StatCard icon={Check} label="Prêtes à servir" value={readyCount} tone="green" />
                <StatCard icon={RefreshCw} label="Commandes en cours" value={activeOrders.length} tone="blue" />
              </div>
              <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="font-headline text-lg font-semibold">Commandes en cours</h2>
                      <p className="mt-1 text-xs text-on-surface-variant">Les statuts et horaires sont ceux enregistrés par le serveur.</p>
                    </div>
                    <Link to="/serveur/commandes" className="text-xs font-bold text-primary">Tout voir →</Link>
                  </div>
                  <DataTable
                    columns={columns}
                    rows={activeOrders}
                    emptyMessage="Aucune commande en cours."
                  />
                </div>
                <Card className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-headline text-lg font-semibold">Tables avec commandes actives</h2>
                      <p className="mt-1 text-xs text-on-surface-variant">Dérivé des commandes en cours, sans statut d’occupation supposé.</p>
                    </div>
                    <Badge tone="blue">{tableOrderCounts.length}</Badge>
                  </div>
                  {tableOrderCounts.length
                    ? (
                      <ul className="mt-4 divide-y divide-outline-variant/40">
                        {tableOrderCounts.map(([table, count]) => (
                          <li key={table} className="flex items-center justify-between py-3 text-sm">
                            <span className="font-semibold">{table}</span>
                            <span className="text-on-surface-variant">{count} commande{count > 1 ? 's' : ''}</span>
                          </li>
                        ))}
                      </ul>
                    )
                    : <p className="mt-4 text-sm text-on-surface-variant">Aucune table n’a de commande en cours.</p>}
                </Card>
              </div>
              {lastUpdated && <LastUpdated value={lastUpdated} />}
            </>
          )}
    </>
  );
}

function OrderActionButton({ order, busy, onChange }) {
  if (order.status === 'Pending') {
    return (
      <div className="flex gap-1">
        <Button size="sm" onClick={() => onChange(order, 'accept')} disabled={busy}>
          {busy ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
          Accepter
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => onChange(order, 'reject')}
          disabled={busy}
          aria-label="Refuser la commande"
        >
          <X size={14} />
        </Button>
      </div>
    );
  }
  const nextStatus = nextStatuses[order.status];
  if (!nextStatus) return <span className="text-xs text-on-surface-variant">—</span>;
  return (
    <Button size="sm" variant="outline" onClick={() => onChange(order, nextStatus)} disabled={busy}>
      {busy ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
      {statusNames[nextStatus]}
    </Button>
  );
}

function OrderFilters({ orders, search, onSearch, status, onStatus }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <label className="grid w-full gap-1.5 text-xs font-semibold text-on-surface-variant sm:max-w-sm">
        Rechercher une commande
        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="N° commande, table ou article"
          className="rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-sm font-normal text-on-surface outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <FilterPill label="Toutes" count={orders.length} active={!status} onClick={() => onStatus('')} />
        {orderStatuses.map((value) => (
          <FilterPill
            key={value}
            label={statusNames[value]}
            count={orders.filter((order) => order.status === value).length}
            active={status === value}
            onClick={() => onStatus(status === value ? '' : value)}
          />
        ))}
      </div>
    </div>
  );
}

function FilterPill({ label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-2 text-xs font-semibold ${active ? 'border-primary bg-primary text-white' : 'border-outline-variant bg-white text-on-surface-variant hover:bg-surface-container-low'}`}
    >
      {label} · {count}
    </button>
  );
}

function ServerOrderDetail({ establishmentId, orderId, onBack }) {
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const requestSequence = useRef(0);

  const loadOrder = useCallback(async () => {
    const requestId = ++requestSequence.current;
    if (!establishmentId || !orderId) {
      setOrder(null);
      setIsLoading(false);
      setError('Commande ou établissement introuvable.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest(
        `/establishments/${establishmentId}/orders/${orderId}`,
        { token: getAccessToken() },
      );
      if (!data || !Array.isArray(data.items)) throw new Error('La réponse de la commande est invalide.');
      if (requestId !== requestSequence.current) return;
      setOrder(normalizeOrder(data));
    } catch (requestError) {
      if (requestId !== requestSequence.current) return;
      setError(requestError.message || 'Impossible de charger cette commande.');
      setOrder(null);
    } finally {
      if (requestId === requestSequence.current) setIsLoading(false);
    }
  }, [establishmentId, orderId]);

  useEffect(() => {
    loadOrder();
    if (!establishmentId || !orderId) return undefined;
    const timer = window.setInterval(loadOrder, 20000);
    return () => {
      window.clearInterval(timer);
      requestSequence.current += 1;
    };
  }, [loadOrder]);

  async function changeStatus(action) {
    if (!order) return;
    if (action === 'reject' && !window.confirm('Refuser cette commande ?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (action === 'accept' || action === 'reject') {
        await apiRequest(
          `/establishments/${establishmentId}/orders/${order.id}/${action}`,
          { method: 'POST', token: getAccessToken() },
        );
      } else {
        await apiRequest(
          `/establishments/${establishmentId}/orders/${order.id}/status`,
          {
            method: 'PATCH',
            body: { status: action },
            token: getAccessToken(),
          },
        );
      }
      setNotice('Le statut de la commande a été mis à jour.');
      await loadOrder();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier cette commande.');
    } finally {
      setBusy(false);
    }
  }

  const currentStep = progressStatuses.indexOf(order?.status);

  return (
    <>
      <button type="button" onClick={onBack} className="mb-5 text-sm font-semibold text-on-surface-variant hover:text-primary">
        ← Retour aux commandes
      </button>
      {error && <ErrorBanner message={error} />}
      {notice && <NoticeBanner message={notice} />}
      {isLoading && !order
        ? <LoadingMessage text="Chargement de la commande…" />
        : !order
          ? <Card className="p-6 text-sm text-on-surface-variant">Cette commande n’est pas disponible pour votre établissement.</Card>
          : (
            <>
              <PageHeader
                eyebrow={`Reçue le ${order.receivedAt}`}
                title={`Commande #${String(order.id).slice(-6).toUpperCase()}`}
                description={`${order.tableName} · Détails issus de la commande enregistrée.`}
                action={<Badge tone={statusTones[order.status] || 'gray'}>{statusNames[order.status] || order.status}</Badge>}
              />
              <div className="grid gap-5 lg:grid-cols-[1fr_0.7fr]">
                <Card className="p-5 sm:p-7">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <h2 className="font-headline text-xl font-semibold">Articles commandés</h2>
                    <span className="text-xs text-on-surface-variant">{order.items.length} ligne{order.items.length === 1 ? '' : 's'}</span>
                  </div>
                  <ul className="divide-y divide-outline-variant/35">
                    {order.items.map((item, index) => (
                      <li key={`${item.productId}-${index}`} className="flex items-center justify-between gap-4 py-4">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="mt-1 text-xs text-on-surface-variant">{formatPrice(item.unitPrice)} l’unité</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">× {item.quantity}</p>
                          <p className="mt-1 text-xs text-on-surface-variant">{formatPrice(item.subtotal)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex justify-between border-t border-outline-variant/40 pt-5 font-semibold">
                    <span>Total enregistré</span>
                    <span className="font-headline text-xl text-primary">{formatPrice(order.totalAmount)}</span>
                  </div>
                  <div className="mt-6">
                    <OrderActionButton
                      order={order}
                      busy={busy}
                      onChange={(_order, action) => changeStatus(action)}
                    />
                  </div>
                </Card>
                <div className="space-y-4">
                  <Card className="p-5">
                    <h2 className="font-headline text-lg font-semibold">Détails du service</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between gap-4"><dt className="text-on-surface-variant">Table</dt><dd className="font-semibold">{order.tableName}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="text-on-surface-variant">Reçue à</dt><dd className="font-semibold">{order.receivedAt}</dd></div>
                      {order.waiterId && (
                        <div className="flex justify-between gap-4"><dt className="text-on-surface-variant">Serveur assigné</dt><dd className="font-semibold">{typeof order.waiterId === 'object' ? order.waiterId.fullName : 'Assignée'}</dd></div>
                      )}
                    </dl>
                  </Card>
                  <Card className="p-5">
                    <h2 className="font-headline text-lg font-semibold">Progression</h2>
                    {currentStep < 0
                      ? <p className="mt-4 text-sm text-on-surface-variant">Cette commande est {statusNames[order.status]?.toLowerCase() || 'terminée'}.</p>
                      : (
                        <ol className="mt-4 space-y-4">
                          {progressStatuses.map((status, index) => {
                            const done = index <= currentStep;
                            return (
                              <li key={status} className="flex items-center gap-3">
                                <span className={`grid h-7 w-7 place-items-center rounded-full ${done ? 'bg-secondary text-white' : 'bg-surface-container text-on-surface-variant'}`}>
                                  {done ? <Check size={14} /> : index + 1}
                                </span>
                                <span className={`text-sm ${done ? 'font-semibold' : 'text-on-surface-variant'}`}>{statusNames[status]}</span>
                              </li>
                            );
                          })}
                        </ol>
                      )}
                  </Card>
                </div>
              </div>
            </>
          )}
    </>
  );
}

function ErrorBanner({ message }) {
  return <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{message}</p>;
}

function NoticeBanner({ message }) {
  return <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{message}</p>;
}

function LoadingMessage({ text }) {
  return <p role="status" className="py-8 text-center text-sm text-on-surface-variant">{text}</p>;
}

function LastUpdated({ value }) {
  return (
    <p className="mt-3 text-right text-xs text-on-surface-variant">
      Dernière actualisation : {new Intl.DateTimeFormat('fr-TN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(value)}
    </p>
  );
}
