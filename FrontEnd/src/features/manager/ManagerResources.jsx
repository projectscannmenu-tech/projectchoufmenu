import { useMemo, useState } from 'react';
import { Check,  Edit3, Plus,  Trash2, } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { useManagerEstablishments } from './ManagerEstablishmentContext.jsx';   // ← à ajouter
import TeamPage from './TeamPage.jsx';

import useMockCollection from '../../hooks/useMockCollection.js';
import {
  categoriesSeed, ordersSeed, productsSeed, teamSeed, formatPrice,
} from '../../data/mockData.js';
import EstablishmentsPage from './EstablishmentsPage.jsx';
import CategoriesPage from './CategoriesPage.jsx';
import ProductsPage from './ProductsPage.jsx';

import TablesPage from './TablesPage.jsx';
import QrCodesPage from './QrCodesPage.jsx';
const resourceSettings = {
  categories: { title: 'Catégories', description: 'Organisez votre carte pour aider vos convives à trouver leur bonheur.', key: 'categories', seed: categoriesSeed, button: 'Ajouter une catégorie' },
  products: { title: 'Produits', description: 'Présentez vos plats avec de belles photos, des descriptions et les bons prix.', key: 'products', seed: productsSeed, button: 'Ajouter un produit' },
  team: { title: 'Mon équipe', description: 'Gérez les accès des membres de votre établissement.', key: 'team', seed: teamSeed, button: 'Ajouter un membre' },
};

export default function ManagerResources({ type }) {
  if (type === 'restaurant') return <EstablishmentsPage  />;
  if (type === 'categories') return <CategoriesPage />;
  if (type === 'products') return <ProductsPage />; 
if (type === 'team') return <TeamPage />;
  if (type === 'tables') return <TablesPage />;
  if (type === 'qr') return <QrCodesPage />;
  if (type === 'orders') return <OrdersPage />;
  return <CollectionPage key={type} config={resourceSettings[type]} />;
}



function CollectionPage({ config }) {
  const { activeEstablishmentId } = useManagerEstablishments();
  const [items, setItems] = useMockCollection(`${activeEstablishmentId}:${config.key}`, config.seed);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const filtered = useMemo(() => items.filter((item) => `${item.name} ${item.category || ''} ${item.email || ''}`.toLowerCase().includes(search.toLowerCase())), [items, search]);

  function openForm(item = null) {
    setEditItem(item);
    setForm(item ? { ...item } : { name: '', description: '', category: 'Plats', price: '', email: '', role: 'Serveur' });
    setOpen(true);
  }
  if (type === 'tables') return <ManagerTablesPage />;
  if (type === 'qr') return <ManagerQrCodesPage />;
  if (type === 'orders') return <ManagerOrdersPage />;
  if (type === 'team') return <ManagerTeamPage />;
  return null;
}





function OrdersPage() {
  const { activeEstablishmentId } = useManagerEstablishments();
  const [orders, setOrders] = useMockCollection(`${activeEstablishmentId}:orders`, ordersSeed);
  const [search, setSearch] = useState('');
  const statuses = ['À préparer', 'En préparation', 'Prête', 'Servie'];
  const filtered = orders.filter((order) => `${order.id} ${order.table} ${order.status}`.toLowerCase().includes(search.toLowerCase()));
  const columns = [
    { key: 'id', label: 'Commande', render: (row) => <span className="font-semibold">{row.id}</span> },
    { key: 'table', label: 'Table' },
    { key: 'items', label: 'Articles' },
    { key: 'total', label: 'Total', render: (row) => formatPrice(row.total) },
    { key: 'status', label: 'Statut', render: (row) => <select value={row.status} onChange={(event) => setOrders((current) => current.map((item) => item.id === row.id ? { ...item, status: event.target.value } : item))} className="rounded-lg border border-outline-variant/50 bg-white px-2 py-1.5 text-xs"><option>{row.status}</option>{statuses.filter((status) => status !== row.status).map((status) => <option key={status}>{status}</option>)}</select> },
  ];
  return <><PageHeader eyebrow="Service en direct" title="Gestion des commandes" description="Suivez les commandes et mettez à jour leur état pour votre équipe." /><div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-wrap gap-2">{statuses.map((status) => <Badge key={status} tone={status === 'À préparer' ? 'orange' : status === 'Prête' ? 'green' : 'gray'}>{status} · {orders.filter((order) => order.status === status).length}</Badge>)}</div><div className="w-full sm:max-w-xs"><SearchBox value={search} onChange={setSearch} /></div></div><DataTable columns={columns} rows={filtered} /></>;
}

