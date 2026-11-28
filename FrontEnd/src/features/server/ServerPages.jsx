import { useMemo } from 'react';
import { ArrowRight, Check, ClipboardList, Clock3, CookingPot, Printer } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import useMockCollection from '../../hooks/useMockCollection.js';
import { ordersSeed, formatPrice } from '../../data/mockData.js';

const statusTone = { 'À préparer': 'orange', 'En préparation': 'yellow', Prête: 'green', Servie: 'gray' };

export default function ServerPages({ page }) {
  const [orders, setOrders] = useMockCollection('orders', ordersSeed);
  const navigate = useNavigate();
  const { orderId } = useParams();
  const activeOrders = orders.filter((order) => order.status !== 'Servie');

  function advance(order) {
    const nextStatus = { 'À préparer': 'En préparation', 'En préparation': 'Prête', Prête: 'Servie' }[order.status];
    if (!nextStatus) return;
    setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status: nextStatus } : item));
  }

  if (page === 'detail') {
    const order = orders.find((item) => item.id === orderId) || orders[0];
    return <OrderDetail order={order} onAdvance={() => advance(order)} onBack={() => navigate('/serveur/commandes')} />;
  }

  if (page === 'orders') {
    const columns = [
      { key: 'id', label: 'Commande', render: (row) => <Link to={`/serveur/commandes/${row.id}`} className="font-semibold text-primary hover:underline">{row.id}</Link> },
      { key: 'table', label: 'Table' },
      { key: 'items', label: 'Articles' },
      { key: 'time', label: 'Reçue à' },
      { key: 'status', label: 'Statut', render: (row) => <Badge tone={statusTone[row.status] || 'gray'}>{row.status}</Badge> },
      { key: 'action', label: '', render: (row) => <Link to={`/serveur/commandes/${row.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-primary">Détails <ArrowRight size={14} /></Link> },
    ];
    return <><PageHeader eyebrow="Le service en salle" title="Commandes reçues" description="Consultez les commandes envoyées par vos convives et suivez leur préparation." /><div className="mb-5 flex flex-wrap gap-2"><Badge tone="orange">À préparer · {orders.filter((order) => order.status === 'À préparer').length}</Badge><Badge tone="yellow">En préparation · {orders.filter((order) => order.status === 'En préparation').length}</Badge><Badge tone="green">Prêtes · {orders.filter((order) => order.status === 'Prête').length}</Badge></div><DataTable columns={columns} rows={orders} /></>;
  }

  const columns = [
    { key: 'id', label: 'Commande', render: (row) => <Link to={`/serveur/commandes/${row.id}`} className="font-semibold text-primary">{row.id}</Link> },
    { key: 'table', label: 'Table' },
    { key: 'items', label: 'Articles' },
    { key: 'time', label: 'Heure' },
    { key: 'status', label: 'Statut', render: (row) => <Badge tone={statusTone[row.status] || 'gray'}>{row.status}</Badge> },
    { key: 'action', label: '', render: (row) => row.status !== 'Servie' && <button onClick={() => advance(row)} className="rounded-lg bg-secondary/10 px-3 py-2 text-xs font-bold text-secondary hover:bg-secondary/15">{row.status === 'Prête' ? 'Marquer servie' : 'Mettre à jour'}</button> },
  ];

  return (
    <>
      <PageHeader eyebrow="Bienvenue au service" title="Bonjour, Youssef 👋" description="Les commandes et les tables de votre service sont réunies ici." action={<Button onClick={() => navigate('/serveur/commandes')}><ClipboardList size={16} />Toutes les commandes</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard icon={CookingPot} label="À préparer" value={orders.filter((order) => order.status === 'À préparer').length} tone="orange" /><StatCard icon={Clock3} label="En préparation" value={orders.filter((order) => order.status === 'En préparation').length} tone="yellow" /><StatCard icon={Check} label="Prêtes à servir" value={orders.filter((order) => order.status === 'Prête').length} tone="green" /><StatCard icon={Printer} label="Commandes du service" value={orders.length} tone="blue" /></div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <div><div className="mb-3 flex items-center justify-between"><div><h2 className="font-headline text-lg font-semibold">Commandes en cours</h2><p className="mt-1 text-xs text-on-surface-variant">Priorité aux commandes les plus anciennes</p></div><Link to="/serveur/commandes" className="text-xs font-bold text-primary">Tout voir →</Link></div><DataTable columns={columns} rows={activeOrders} /></div>
        <Card className="p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="font-headline text-lg font-semibold">Vue de la salle</h2><span className="text-xs text-on-surface-variant">12 / 18 occupées</span></div><div className="mt-5 grid grid-cols-3 gap-3">{Array.from({ length: 9 }, (_, index) => <div key={index} className={`grid aspect-square place-items-center rounded-2xl text-sm font-bold ${[0, 2, 4, 6].includes(index) ? 'bg-primary/10 text-primary' : 'bg-secondary-container text-secondary'}`}>T{String(index + 1).padStart(2, '0')}</div>)}</div><div className="mt-4 flex gap-4 text-xs text-on-surface-variant"><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-primary" />Occupée</span><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-secondary" />Libre</span></div></Card>
      </div>
      <div className="mt-6 rounded-2xl border border-secondary/15 bg-secondary/5 p-4 text-sm text-secondary"><span className="font-semibold">Petit rappel :</span> les statuts sont enregistrés localement pour cette démonstration.</div>
    </>
  );
}

function OrderDetail({ order, onAdvance, onBack }) {
  const transitions = { 'À préparer': 'Commencer la préparation', 'En préparation': 'Marquer comme prête', Prête: 'Marquer comme servie' };
  const [name, items] = useMemo(() => {
    const parts = order.items.split(', ');
    return [order.table, parts];
  }, [order]);
  return (
    <>
      <button onClick={onBack} className="mb-5 text-sm font-semibold text-on-surface-variant hover:text-primary">← Retour aux commandes</button>
      <PageHeader eyebrow={`Reçue à ${order.time}`} title={`Commande ${order.id}`} description={`${name} · Commande à table`} action={<Badge tone={statusTone[order.status] || 'gray'}>{order.status}</Badge>} />
      <div className="grid gap-5 lg:grid-cols-[1fr_0.7fr]">
        <Card className="p-5 sm:p-7"><div className="mb-5 flex items-center justify-between"><h2 className="font-headline text-xl font-semibold">Articles commandés</h2><span className="text-xs text-on-surface-variant">{items.length} article{items.length === 1 ? '' : 's'}</span></div><ul className="divide-y divide-outline-variant/35">{items.map((item) => <li key={item} className="flex items-center justify-between py-4"><span className="font-medium">{item}</span><span className="grid h-8 w-8 place-items-center rounded-full bg-surface-container text-sm font-bold">1</span></li>)}</ul><div className="mt-5 flex justify-between border-t border-outline-variant/40 pt-5 font-semibold"><span>Total commande</span><span className="font-headline text-xl text-primary">{formatPrice(order.total)}</span></div>{transitions[order.status] && <Button onClick={onAdvance} className="mt-6 w-full"><Check size={17} />{transitions[order.status]}</Button>}</Card>
        <div className="space-y-4"><Card className="p-5"><h2 className="font-headline text-lg font-semibold">Détails du service</h2><dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><dt className="text-on-surface-variant">Table</dt><dd className="font-semibold">{order.table}</dd></div><div className="flex justify-between"><dt className="text-on-surface-variant">Heure reçue</dt><dd className="font-semibold">{order.time}</dd></div><div className="flex justify-between"><dt className="text-on-surface-variant">Mode</dt><dd className="font-semibold">Commande via QR</dd></div></dl></Card><Card className="p-5"><h2 className="font-headline text-lg font-semibold">Progression</h2><ol className="mt-4 space-y-4">{['À préparer', 'En préparation', 'Prête', 'Servie'].map((status, index) => { const done = ['À préparer', 'En préparation', 'Prête', 'Servie'].indexOf(order.status) >= index; return <li key={status} className="flex items-center gap-3"><span className={`grid h-7 w-7 place-items-center rounded-full ${done ? 'bg-secondary text-white' : 'bg-surface-container text-on-surface-variant'}`}>{done ? <Check size={14} /> : index + 1}</span><span className={`text-sm ${done ? 'font-semibold' : 'text-on-surface-variant'}`}>{status}</span></li>; })}</ol></Card></div>
      </div>
    </>
  );
}
