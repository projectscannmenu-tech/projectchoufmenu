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

  function save(event) {
    event.preventDefault();
    const next = { ...form, id: editItem?.id || `${config.key}-${Date.now()}` };
    if (config.key === 'products') next.price = Number(form.price);
    setItems((current) => editItem ? current.map((item) => item.id === editItem.id ? next : item) : [...current, next]);
    setOpen(false);
  }

  function remove(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  const columns = config.key === 'categories'
    ? [
      { key: 'name', label: 'Catégorie', render: (row) => <span className="font-semibold">{row.name}</span> },
      { key: 'description', label: 'Description' },
      { key: 'order', label: 'Ordre', render: (row) => `#${row.order}` },
      { key: 'actions', label: '', render: (row) => <RowActions onEdit={() => openForm(row)} onDelete={() => remove(row.id)} /> },
    ]
    : config.key === 'products'
      ? [
        { key: 'name', label: 'Produit', render: (row) => <div className="flex items-center gap-3"><img src={row.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span><span className="block font-semibold">{row.name}</span><span className="text-xs text-on-surface-variant">{row.category}</span></span></div> },
        { key: 'price', label: 'Prix', render: (row) => <span className="font-semibold">{formatPrice(row.price)}</span> },
        { key: 'available', label: 'Disponibilité', render: (row) => <button onClick={() => setItems((current) => current.map((item) => item.id === row.id ? { ...item, available: !item.available } : item))}><Badge tone={row.available ? 'green' : 'gray'}>{row.available ? 'Disponible' : 'Indisponible'}</Badge></button> },
        { key: 'actions', label: '', render: (row) => <RowActions onEdit={() => openForm(row)} onDelete={() => remove(row.id)} /> },
      ]
      : [
        { key: 'name', label: 'Membre', render: (row) => <span className="font-semibold">{row.name}</span> },
        { key: 'email', label: 'E-mail' },
        { key: 'role', label: 'Rôle', render: (row) => <Badge tone="blue">{row.role}</Badge> },
        { key: 'status', label: 'Statut', render: (row) => <Badge tone="green">{row.status}</Badge> },
        { key: 'actions', label: '', render: (row) => <RowActions onEdit={() => openForm(row)} onDelete={() => remove(row.id)} /> },
      ];

  return (
    <>
      <PageHeader eyebrow="Votre carte" title={config.title} description={config.description} action={<Button onClick={() => openForm()}><Plus size={17} />{config.button}</Button>} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-on-surface-variant">{filtered.length} élément{filtered.length === 1 ? '' : 's'}</p><div className="w-full sm:max-w-xs"><SearchBox value={search} onChange={setSearch} placeholder={`Rechercher ${config.title.toLowerCase()}…`} /></div></div>
      <DataTable columns={columns} rows={filtered} emptyMessage={`Aucun ${config.title.toLowerCase()} trouvé`} />
      <Modal open={open} onClose={() => setOpen(false)} title={`${editItem ? 'Modifier' : 'Ajouter'} ${config.key === 'categories' ? 'une catégorie' : config.key === 'products' ? 'un produit' : 'un membre'}`}>
        <form onSubmit={save} className="space-y-4">
          <Field label={config.key === 'team' ? 'Nom complet' : 'Nom'} value={form.name || ''} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          {config.key === 'categories' && <Field label="Description" value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} />}
          {config.key === 'products' && <><label className="grid gap-2 text-sm font-semibold">Catégorie<select value={form.category || 'Plats'} onChange={(event) => setForm({ ...form, category: event.target.value })} className="rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal">{categoriesSeed.map((category) => <option key={category.id}>{category.name}</option>)}</select></label><Field label="Prix (DT)" type="number" min="0" step="0.1" value={form.price ?? ''} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></>}
          {config.key === 'team' && <><Field label="E-mail" type="email" value={form.email || ''} onChange={(event) => setForm({ ...form, email: event.target.value })} required /><label className="grid gap-2 text-sm font-semibold">Rôle<select value={form.role || 'Serveur'} onChange={(event) => setForm({ ...form, role: event.target.value })} className="rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal"><option>Serveur</option><option>Responsable de salle</option></select></label></>}
          <Button type="submit" className="w-full"><Check size={16} />{editItem ? 'Enregistrer les changements' : 'Ajouter'}</Button>
        </form>
      </Modal>
    </>
  );
}

function RowActions({ onEdit, onDelete }) {
  return <div className="flex justify-end gap-1"><button onClick={onEdit} aria-label="Modifier" className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary"><Edit3 size={15} /></button><button onClick={onDelete} aria-label="Supprimer" className="rounded-lg p-2 text-on-surface-variant hover:bg-red-50 hover:text-error"><Trash2 size={15} /></button></div>;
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

