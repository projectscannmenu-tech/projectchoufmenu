import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ClipboardList,
  Package,
  QrCode,
  ShoppingBag,
  Table2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import { useAuth } from '../auth/AuthContext.jsx';
import ManagerEstablishmentPicker from './ManagerEstablishmentPicker.jsx';
import useManagerEstablishments from './useManagerEstablishments.js';

const statusNames = {
  Pending: 'En attente',
  Accepted: 'Acceptée',
  Preparing: 'En préparation',
  Ready: 'Prête',
  Served: 'Servie',
  Rejected: 'Refusée',
  Cancelled: 'Annulée',
};

function idOf(record) {
  return record?.id ?? record?._id ?? '';
}

function orderDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatPrice(value) {
  const amount = typeof value === 'string' ? value : value?.$numberDecimal || '';
  if (!amount) return '—';
  return `${new Intl.NumberFormat('fr-TN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  }).format(Number(amount))} TND`;
}

function numericAmount(value) {
  const amount = typeof value === 'string'
    ? value
    : value?.$numberDecimal ?? value?.toString?.() ?? '';
  const numericValue = Number(amount);
  return amount && Number.isFinite(numericValue) ? numericValue : null;
}

function sameDay(left, right) {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate();
}

function dayStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function statusTone(status) {
  if (status === 'Pending' || status === 'Preparing') return 'yellow';
  if (status === 'Accepted' || status === 'Ready') return 'green';
  if (status === 'Rejected' || status === 'Cancelled') return 'red';
  return 'gray';
}

export default function ManagerDashboard() {
  const { user } = useAuth();
  const {
    establishments,
    selectedId,
    setSelectedId,
    isLoading: isLoadingEstablishments,
    error: establishmentError,
  } = useManagerEstablishments();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const loadSequence = useRef(0);

  const loadOverview = useCallback(async () => {
    const requestId = ++loadSequence.current;
    if (!selectedId) {
      setOrders([]);
      setProducts([]);
      setTables([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const token = getAccessToken();
      const [ordersResponse, productsResponse, tablesResponse] = await Promise.all([
        apiRequest(`/establishments/${selectedId}/orders`, { token }),
        apiRequest(`/establishments/${selectedId}/products`, { token }),
        apiRequest(`/establishments/${selectedId}/tables`, { token }),
      ]);
      if (!Array.isArray(ordersResponse.data)
        || !Array.isArray(productsResponse.data)
        || !Array.isArray(tablesResponse.data)) {
        throw new Error('Les indicateurs reçus du serveur sont invalides.');
      }
      if (requestId !== loadSequence.current) return;
      setOrders(ordersResponse.data.map((record) => ({ ...record, id: idOf(record) })));
      setProducts(productsResponse.data);
      setTables(tablesResponse.data);
      setLastUpdated(new Date());
    } catch (requestError) {
      if (requestId !== loadSequence.current) return;
      setError(requestError.message || 'Impossible de charger le tableau de bord.');
      setOrders([]);
      setProducts([]);
      setTables([]);
    } finally {
      if (requestId === loadSequence.current) setIsLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadOverview();
    if (!selectedId) return undefined;
    const timer = window.setInterval(loadOverview, 30000);
    return () => window.clearInterval(timer);
  }, [loadOverview, selectedId]);

  const now = new Date();
  const todayOrders = orders.filter((order) => {
    const createdAt = orderDate(order.createdAt);
    return createdAt && sameDay(createdAt, now);
  });
  const openOrders = orders.filter((order) => (
    ['Pending', 'Accepted', 'Preparing', 'Ready'].includes(order.status)
  ));
  const todaysAmounts = todayOrders
    .filter((order) => !['Rejected', 'Cancelled'].includes(order.status))
    .map((order) => numericAmount(order.totalAmount));
  const orderedValue = todaysAmounts.every((amount) => amount !== null)
    ? todaysAmounts.reduce((sum, amount) => sum + amount, 0)
    : null;

  const weeklyCounts = useMemo(() => {
    const today = dayStart(new Date());
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      return {
        date,
        label: new Intl.DateTimeFormat('fr-TN', { weekday: 'short' }).format(date),
        count: orders.filter((order) => {
          const createdAt = orderDate(order.createdAt);
          return createdAt && sameDay(createdAt, date);
        }).length,
      };
    });
  }, [orders]);
  const maximumDailyCount = Math.max(1, ...weeklyCounts.map((day) => day.count));

  const popularProducts = useMemo(() => {
    const quantities = new Map();
    for (const order of orders) {
      if (['Rejected', 'Cancelled'].includes(order.status)) continue;
      for (const item of order.items || []) {
        const key = item.productName || String(idOf(item.productId));
        quantities.set(key, (quantities.get(key) || 0) + Number(item.quantity || 0));
      }
    }
    return [...quantities.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 5);
  }, [orders]);

  const recentOrders = [...orders]
    .sort((left, right) => (orderDate(right.createdAt)?.getTime() ?? 0) - (orderDate(left.createdAt)?.getTime() ?? 0))
    .slice(0, 5)
    .map((order) => ({
      ...order,
      displayId: String(order.id).slice(-6).toUpperCase(),
      table: typeof order.tableId === 'object' ? order.tableId.tableNumber : '—',
      time: orderDate(order.createdAt)
        ? new Intl.DateTimeFormat('fr-TN', { hour: '2-digit', minute: '2-digit' }).format(orderDate(order.createdAt))
        : '—',
    }));

  const columns = [
    { key: 'displayId', label: 'Commande', render: (order) => <span className="font-semibold">#{order.displayId}</span> },
    { key: 'table', label: 'Table', render: (order) => order.table || '—' },
    { key: 'time', label: 'Heure' },
    { key: 'totalAmount', label: 'Total', render: (order) => formatPrice(order.totalAmount) },
    {
      key: 'status',
      label: 'Statut',
      render: (order) => <Badge tone={statusTone(order.status)}>{statusNames[order.status] || order.status}</Badge>,
    },
  ];

  const todayLabel = new Intl.DateTimeFormat('fr-TN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  return (
    <>
      <PageHeader
        eyebrow={todayLabel}
        title={`Bonjour${user?.name ? `, ${user.name}` : ''} 👋`}
        description="Les indicateurs ci-dessous proviennent des données de votre établissement."
        action={<Link to="/gerant/qr-codes" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"><QrCode size={17} />Mes QR Codes</Link>}
      />
      {establishmentError && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{establishmentError}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <ManagerEstablishmentPicker
          establishments={establishments}
          selectedId={selectedId}
          onChange={setSelectedId}
          isLoading={isLoadingEstablishments}
        />
        {lastUpdated && (
          <p className="text-xs text-on-surface-variant">
            Actualisé à {new Intl.DateTimeFormat('fr-TN', { hour: '2-digit', minute: '2-digit' }).format(lastUpdated)}
          </p>
        )}
      </div>

      {!isLoadingEstablishments && !selectedId && !establishmentError
        ? (
          <Card className="p-6">
            <h2 className="font-headline text-lg font-semibold">Aucun établissement associé</h2>
            <p className="mt-2 text-sm text-on-surface-variant">Créez ou associez un établissement pour consulter ses indicateurs.</p>
            <Link to="/gerant/restaurant" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">Configurer mon établissement <ArrowRight size={15} /></Link>
          </Card>
        )
        : error
          ? null
          : isLoading && !orders.length && !products.length && !tables.length
            ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement du tableau de bord…</p>
            : selectedId ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={ShoppingBag} label="Commandes aujourd’hui" value={isLoading ? '…' : String(todayOrders.length)} />
              <StatCard icon={ClipboardList} label="Commandes en cours" value={isLoading ? '…' : String(openOrders.length)} tone="yellow" />
              <StatCard icon={Package} label="Produits enregistrés" value={isLoading ? '…' : String(products.length)} tone="blue" />
              <StatCard icon={Table2} label="Tables enregistrées" value={isLoading ? '…' : String(tables.length)} tone="green" />
            </div>
            <div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
              <Card className="p-5 sm:p-6">
                <div>
                  <h2 className="font-headline text-lg font-semibold">Commandes des sept derniers jours</h2>
                  <p className="mt-1 text-xs text-on-surface-variant">Comptage calculé à partir des commandes enregistrées.</p>
                </div>
                <div className="mt-7 flex h-48 items-end justify-between gap-2 border-b border-l border-outline-variant/40 px-2">
                  {weeklyCounts.map((day) => (
                    <div key={day.date.toISOString()} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className="text-[10px] text-on-surface-variant">{day.count}</span>
                      <div
                        className="w-full max-w-10 rounded-t-lg bg-primary/70 transition-colors group-hover:bg-primary"
                        style={{ height: `${day.count ? Math.max(5, (day.count / maximumDailyCount) * 75) : 0}%` }}
                        title={`${day.count} commande(s)`}
                      />
                      <span className="text-[10px] text-on-surface-variant">{day.label}</span>
                    </div>
                  ))}
                </div>
              </Card>
              <Card className="p-5 sm:p-6">
                <div>
                  <h2 className="font-headline text-lg font-semibold">Articles les plus commandés</h2>
                  <p className="mt-1 text-xs text-on-surface-variant">Quantités présentes dans les commandes conservées.</p>
                </div>
                {popularProducts.length
                  ? (
                    <div className="mt-5 space-y-4">
                      {popularProducts.map(([name, quantity]) => (
                        <div key={name}>
                          <div className="mb-1.5 flex justify-between gap-2 text-xs">
                            <span className="truncate font-semibold">{name}</span>
                            <span className="shrink-0 text-on-surface-variant">{quantity}</span>
                          </div>
                          <div className="h-2 rounded-full bg-surface-container">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${Math.max(4, (quantity / popularProducts[0][1]) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                  : <p className="mt-5 text-sm text-on-surface-variant">Aucune commande ne permet encore de calculer ce classement.</p>}
                <Link to="/gerant/produits" className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-primary">Gérer la carte <ArrowRight size={14} /></Link>
              </Card>
            </div>
            <Card className="mt-5 p-5">
              <p className="text-xs text-on-surface-variant">Valeur des commandes aujourd’hui (hors refusées/annulées)</p>
              <p className="mt-1 font-headline text-2xl font-bold">{orderedValue === null ? '—' : formatPrice(orderedValue.toFixed(3))}</p>
            </Card>
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-lg font-semibold">Commandes récentes</h2>
                  <p className="mt-1 text-xs text-on-surface-variant">Données réelles de l’établissement sélectionné.</p>
                </div>
                <Link to="/gerant/commandes" className="inline-flex items-center gap-1 text-xs font-bold text-primary">Tout voir <ArrowRight size={14} /></Link>
              </div>
              <DataTable columns={columns} rows={recentOrders} emptyMessage="Aucune commande enregistrée." />
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ['Menu numérique', 'Gérez les catégories et les produits réellement publiés.', 'Gérer la carte', '/gerant/categories', Package],
                ['Commandes', `${openOrders.length} commande(s) en cours selon le statut du serveur.`, 'Ouvrir les commandes', '/gerant/commandes', ClipboardList],
                ['Tables', `${tables.length} table(s) enregistrée(s).`, 'Gérer les tables', '/gerant/tables', Table2],
              ].map(([title, text, action, to, Icon]) => (
                <Card key={title} className="flex items-start gap-3 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-container-low text-primary"><Icon size={18} /></span>
                  <div>
                    <h3 className="text-sm font-bold">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">{text}</p>
                    <Link to={to} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary">{action}<ArrowRight size={13} /></Link>
                  </div>
                </Card>
              ))}
            </div>
          </>
            ) : null}
    </>
  );
}
