import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, RefreshCw, X } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import ManagerEstablishmentPicker from './ManagerEstablishmentPicker.jsx';
import useManagerEstablishments from './useManagerEstablishments.js';

const statuses = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Served',
  'Rejected',
  'Cancelled',
];

const statusNames = {
  Pending: 'En attente',
  Accepted: 'Acceptée',
  Preparing: 'En préparation',
  Ready: 'Prête',
  Served: 'Servie',
  Rejected: 'Refusée',
  Cancelled: 'Annulée',
};

const nextStatus = {
  Accepted: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Served',
};

function idOf(record) {
  return record?.id ?? record?._id ?? '';
}

function toneForStatus(status) {
  if (status === 'Pending' || status === 'Preparing') return 'yellow';
  if (status === 'Accepted' || status === 'Ready') return 'green';
  if (status === 'Rejected' || status === 'Cancelled') return 'red';
  return 'gray';
}

function formatPrice(value) {
  const amount = typeof value === 'string' ? value : value?.$numberDecimal || '';
  return amount ? `${amount.replace('.', ',')} TND` : '—';
}

function formatTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('fr-TN', { hour: '2-digit', minute: '2-digit' }).format(date);
}

export default function ManagerOrdersPage() {
  const {
    establishments,
    selectedId,
    setSelectedId,
    isLoading: isLoadingEstablishments,
    error: establishmentError,
  } = useManagerEstablishments();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadOrders = useCallback(async () => {
    if (!selectedId) {
      setOrders([]);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest(
        `/establishments/${selectedId}/orders`,
        { token: getAccessToken() },
      );
      if (!Array.isArray(data)) throw new Error('La réponse des commandes est invalide.');
      setOrders(data.map((order) => ({ ...order, id: idOf(order) })));
    } catch (requestError) {
      setError(requestError.message || 'Impossible de charger les commandes.');
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadOrders();
    if (!selectedId) return undefined;
    const timer = window.setInterval(loadOrders, 20000);
    return () => window.clearInterval(timer);
  }, [loadOrders, selectedId]);

  const filteredOrders = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase('fr');
    return orders.filter((order) => {
      if (statusFilter && order.status !== statusFilter) return false;
      if (!needle) return true;
      const tableNumber = typeof order.tableId === 'object'
        ? order.tableId.tableNumber
        : '';
      const itemNames = (order.items || []).map((item) => item.productName).join(' ');
      return `${order.id} ${tableNumber} ${itemNames}`.toLocaleLowerCase('fr').includes(needle);
    });
  }, [orders, search, statusFilter]);

  async function changeStatus(order, action) {
    setBusyOrderId(order.id);
    setError('');
    setNotice('');
    try {
      if (action === 'accept' || action === 'reject') {
        await apiRequest(
          `/establishments/${selectedId}/orders/${order.id}/${action}`,
          { method: 'POST', token: getAccessToken() },
        );
      } else {
        await apiRequest(
          `/establishments/${selectedId}/orders/${order.id}/status`,
          {
            method: 'PATCH',
            body: { status: action },
            token: getAccessToken(),
          },
        );
      }
      setNotice('Statut de la commande mis à jour.');
      await loadOrders();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier la commande.');
    } finally {
      setBusyOrderId('');
    }
  }

  const columns = [
    { key: 'id', label: 'Commande', render: (order) => <span className="font-semibold">{order.id.slice(-6).toUpperCase()}</span> },
    {
      key: 'table',
      label: 'Table',
      render: (order) => typeof order.tableId === 'object'
        ? order.tableId.tableNumber || '—'
        : '—',
    },
    {
      key: 'items',
      label: 'Articles',
      render: (order) => (
        <div className="max-w-56">
          {(order.items || []).map((item) => `${item.quantity} × ${item.productName}`).join(', ') || '—'}
        </div>
      ),
    },
    { key: 'createdAt', label: 'Heure', render: (order) => formatTime(order.createdAt) },
    { key: 'total', label: 'Total', render: (order) => <span className="font-semibold">{formatPrice(order.totalAmount)}</span> },
    {
      key: 'status',
      label: 'Statut',
      render: (order) => <Badge tone={toneForStatus(order.status)}>{statusNames[order.status] || order.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (order) => {
        const busy = busyOrderId === order.id;
        if (order.status === 'Pending') {
          return (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => changeStatus(order, 'accept')} disabled={busy}>
                <Check size={14} /> Accepter
              </Button>
              <Button size="sm" variant="danger" onClick={() => changeStatus(order, 'reject')} disabled={busy} aria-label="Refuser la commande">
                <X size={14} />
              </Button>
            </div>
          );
        }
        const status = nextStatus[order.status];
        return status
          ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => changeStatus(order, status)}
              disabled={busy}
            >
              {busy ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
              {statusNames[status]}
            </Button>
          )
          : <span className="text-xs text-on-surface-variant">Aucune action</span>;
      },
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Service en direct"
        title="Commandes"
        description="Les commandes sont chargées depuis le Backend et actualisées automatiquement toutes les 20 secondes."
        action={(
          <Button variant="outline" onClick={loadOrders} disabled={isLoading || !selectedId}>
            <RefreshCw size={15} /> Actualiser
          </Button>
        )}
      />
      {establishmentError && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{establishmentError}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{notice}</p>}

      <div className="mb-5">
        <ManagerEstablishmentPicker
          establishments={establishments}
          selectedId={selectedId}
          onChange={setSelectedId}
          isLoading={isLoadingEstablishments}
        />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((status) => (
          <button
            type="button"
            key={status}
            onClick={() => setStatusFilter((current) => current === status ? '' : status)}
            className={statusFilter === status ? 'rounded-full ring-2 ring-primary ring-offset-2' : 'rounded-full'}
            aria-pressed={statusFilter === status}
          >
            <Badge tone={toneForStatus(status)}>
              {statusNames[status]} · {orders.filter((order) => order.status === status).length}
            </Badge>
          </button>
        ))}
      </div>
      <div className="mb-4 w-full sm:max-w-sm">
        <SearchBox value={search} onChange={setSearch} placeholder="Rechercher par table ou article…" />
      </div>
      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des commandes…</p>
        : (
          <DataTable
            columns={columns}
            rows={filteredOrders}
            emptyMessage="Aucune commande réelle ne correspond à ces filtres."
          />
        )}
    </>
  );
}
