import { useMemo, useState } from 'react';
import { Check, Copy, Download, Edit3, Plus, Printer, Trash2, UtensilsCrossed } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import useMockCollection from '../../hooks/useMockCollection.js';
import {
  categoriesSeed, ordersSeed, productsSeed, restaurant, tablesSeed, teamSeed, formatPrice,
} from '../../data/mockData.js';

const resourceSettings = {
  categories: { title: 'Catégories', description: 'Organisez votre carte pour aider vos convives à trouver leur bonheur.', key: 'categories', seed: categoriesSeed, button: 'Ajouter une catégorie' },
  products: { title: 'Produits', description: 'Présentez vos plats avec de belles photos, des descriptions et les bons prix.', key: 'products', seed: productsSeed, button: 'Ajouter un produit' },
  team: { title: 'Mon équipe', description: 'Gérez les accès des membres de votre établissement.', key: 'team', seed: teamSeed, button: 'Ajouter un membre' },
};

export default function ManagerResources({ type }) {
  if (type === 'restaurant') return <RestaurantSettings />;
  if (type === 'tables') return <TablesPage />;
  if (type === 'qr') return <QrCodesPage />;
  if (type === 'orders') return <OrdersPage />;
  return <CollectionPage key={type} config={resourceSettings[type]} />;
}

function RestaurantSettings() {
  const [form, setForm] = useState(restaurant);
  const [saved, setSaved] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setSaved(false);
  }

  return (
    <>
      <PageHeader eyebrow="Votre établissement" title="Les informations du restaurant" description="Ces détails sont visibles sur le menu numérique de vos clients." />
      <div className="grid gap-5 lg:grid-cols-[1fr_0.65fr]">
        <Card className="p-5 sm:p-7">
          <form onSubmit={(event) => { event.preventDefault(); setSaved(true); }} className="space-y-5">
            <Field label="Nom de l’établissement" name="name" value={form.name} onChange={update} required />
            <Field label="Type d’établissement" name="category" value={form.category} onChange={update} required />
            <Field label="Adresse" name="address" value={form.address} onChange={update} required />
            <div className="grid gap-5 sm:grid-cols-2"><Field label="Téléphone" name="phone" type="tel" value={form.phone} onChange={update} /><Field label="Horaires" name="hours" value={form.hours} onChange={update} /></div>
            <Field label="Adresse du menu" value={`choufmenu.tn/${form.slug}`} readOnly />
            <div className="flex flex-wrap items-center gap-3"><Button type="submit"><Check size={16} />Enregistrer</Button>{saved && <span role="status" className="text-sm font-semibold text-secondary">Modifications enregistrées dans la démo.</span>}</div>
          </form>
        </Card>
        <Card className="h-fit p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary-container text-secondary"><UtensilsCrossed size={20} /></span><div><h2 className="font-headline text-lg font-semibold">Votre vitrine</h2><p className="text-xs text-on-surface-variant">Aperçu de votre établissement</p></div></div>
          <div className="mt-5 rounded-2xl bg-surface-container-low p-4"><p className="font-headline text-xl font-bold">{form.name}</p><p className="mt-1 text-sm text-on-surface-variant">{form.category}</p><p className="mt-4 text-xs leading-5 text-on-surface-variant">{form.address}<br />{form.hours}</p></div>
          <a href="/menu/cafe-jasmin/08" className="mt-4 inline-flex text-sm font-bold text-primary">Voir le menu public →</a>
        </Card>
      </div>
    </>
  );
}

function CollectionPage({ config }) {
  const [items, setItems] = useMockCollection(config.key, config.seed);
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

function TablesPage() {
  const [tables, setTables] = useMockCollection('tables', tablesSeed);
  const [open, setOpen] = useState(false);
  const [number, setNumber] = useState('');
  const occupied = tables.filter((table) => table.status === 'Occupée').length;
  const free = tables.filter((table) => table.status === 'Libre').length;

  function addTable(event) {
    event.preventDefault();
    setTables((current) => [...current, { id: `table-${Date.now()}`, number: number.padStart(2, '0'), area: 'Salle', status: 'Libre', guests: 0 }]);
    setNumber('');
    setOpen(false);
  }

  return (
    <>
      <PageHeader eyebrow="Votre salle" title="Gestion des tables" description="Visualisez l’occupation et organisez vos QR Codes table par table." action={<Button onClick={() => setOpen(true)}><Plus size={17} />Ajouter une table</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3"><Card className="p-4"><p className="text-xs text-on-surface-variant">Total des tables</p><p className="mt-1 font-headline text-2xl font-bold">{tables.length}</p></Card><Card className="p-4"><p className="text-xs text-on-surface-variant">Occupées</p><p className="mt-1 font-headline text-2xl font-bold text-primary">{occupied}</p></Card><Card className="p-4"><p className="text-xs text-on-surface-variant">Disponibles</p><p className="mt-1 font-headline text-2xl font-bold text-secondary">{free}</p></Card></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{tables.map((table) => <Card key={table.id} className="flex items-center justify-between gap-3 p-4"><div className="flex items-center gap-3"><span className={`grid h-12 w-12 place-items-center rounded-xl font-headline text-lg font-bold ${table.status === 'Occupée' ? 'bg-primary/10 text-primary' : 'bg-secondary-container text-secondary'}`}>{table.number}</span><div><p className="font-semibold">Table {table.number}</p><p className="text-xs text-on-surface-variant">{table.area}{table.guests ? ` · ${table.guests} convives` : ''}</p></div></div><div className="flex items-center gap-2"><Badge tone={table.status === 'Occupée' ? 'orange' : table.status === 'Réservée' ? 'yellow' : 'green'}>{table.status}</Badge><button onClick={() => setTables((current) => current.map((item) => item.id === table.id ? { ...item, status: item.status === 'Libre' ? 'Occupée' : 'Libre', guests: item.status === 'Libre' ? 2 : 0 } : item))} aria-label={`Changer le statut de la table ${table.number}`} className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container"><Edit3 size={15} /></button></div></Card>)}</div>
      <Modal open={open} onClose={() => setOpen(false)} title="Ajouter une table"><form onSubmit={addTable} className="space-y-4"><Field label="Numéro de table" type="number" min="1" value={number} onChange={(event) => setNumber(event.target.value)} required /><Button type="submit" className="w-full"><Plus size={16} />Créer la table</Button></form></Modal>
    </>
  );
}

function QrCodesPage() {
  const [tables] = useMockCollection('tables', tablesSeed);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(tables[0]?.number || '01');
  const menuUrl = `${window.location.origin}/menu/cafe-jasmin/${selected}`;

  function copyLink() {
    if (!navigator.clipboard?.writeText) {
      setMessage(`Copiez ce lien : ${menuUrl}`);
      return;
    }
    navigator.clipboard.writeText(menuUrl).then(
      () => setMessage('Lien copié dans le presse-papiers.'),
      () => setMessage(`Copie impossible. Lien à copier : ${menuUrl}`),
    );
  }

  function downloadQrCode() {
    const svg = document.getElementById('selected-table-qr');
    if (!svg) {
      setMessage('Le QR Code n’est pas disponible pour le moment.');
      return;
    }

    const content = new XMLSerializer().serializeToString(svg);
    const file = new Blob([content], { type: 'image/svg+xml;charset=utf-8' });
    const objectUrl = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `choufmenu-table-${selected}.svg`;
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(objectUrl);
    }, 1000);
    setMessage(`Téléchargement du QR Code de la table ${selected} lancé.`);
  }

  return (
    <>
      <PageHeader eyebrow="Scannez, découvrez, savourez" title="Vos QR Codes" description="Chaque table dispose d’un code unique qui ouvre directement votre menu numérique." action={<Button onClick={() => window.print()}><Printer size={16} />Imprimer les QR Codes</Button>} />
      <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
        <Card className="p-5 sm:p-7">
          <label className="mb-5 grid gap-2 text-sm font-semibold">Choisir une table<select value={selected} onChange={(event) => { setSelected(event.target.value); setMessage(''); }} className="rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal">{tables.map((table) => <option key={table.id} value={table.number}>Table {table.number} · {table.area}</option>)}</select></label>
          <div className="mx-auto grid max-w-sm place-items-center rounded-3xl bg-surface-container-low p-8 text-center"><div className="rounded-2xl bg-white p-4 shadow-sm"><QRCodeSVG id="selected-table-qr" value={menuUrl} size={210} level="H" includeMargin /></div><p className="mt-5 font-headline text-xl font-bold">Table {selected} · {restaurant.name}</p><p className="mt-1 text-xs text-on-surface-variant">Scannez pour découvrir la carte et commander</p></div>
          <div className="mt-5 flex flex-wrap justify-center gap-2"><Button variant="secondary" onClick={copyLink}><Copy size={15} />Copier le lien</Button><Button variant="outline" onClick={downloadQrCode}><Download size={15} />Télécharger le QR Code</Button></div>
          {message && <p role="status" className="mt-3 break-all text-center text-xs text-secondary">{message}</p>}
        </Card>
        <div className="space-y-4">
          <Card className="p-5 sm:p-6"><h2 className="font-headline text-lg font-semibold">Un code par table</h2><p className="mt-2 text-sm leading-6 text-on-surface-variant">Le QR Code ouvre le menu directement pour vos convives. Vous pouvez l’imprimer ou le placer dans un porte-menu.</p><div className="mt-5 flex items-center gap-3 rounded-xl bg-secondary/5 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary-container text-secondary"><Check size={18} /></span><p className="text-xs leading-5 text-on-surface-variant">Les changements de votre carte sont visibles immédiatement, sans réimprimer les codes.</p></div></Card>
          <Card className="p-5"><h2 className="mb-3 font-headline text-lg font-semibold">Accès direct à la carte</h2><a href={`/menu/cafe-jasmin/${selected}`} className="break-all text-sm font-semibold text-primary underline decoration-primary/30 underline-offset-4">{menuUrl}</a></Card>
        </div>
      </div>
    </>
  );
}

function OrdersPage() {
  const [orders, setOrders] = useMockCollection('orders', ordersSeed);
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

