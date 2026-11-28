import { useMemo, useState } from 'react';
import { ArrowDownToLine, Building2, Check, CreditCard, MoreHorizontal, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import useMockCollection from '../../hooks/useMockCollection.js';
import { establishmentsSeed, plansSeed, usersSeed, formatPrice } from '../../data/mockData.js';

const pageConfig = {
  users: { title: 'Utilisateurs', description: 'Consultez et administrez les comptes de la plateforme.', key: 'users', seed: usersSeed },
  establishments: { title: 'Établissements', description: 'Suivez l’activité des cafés, restaurants et salons de thé inscrits.', key: 'establishments', seed: establishmentsSeed },
  subscriptions: { title: 'Abonnements', description: 'Gérez les offres et les établissements abonnés.', key: 'plans', seed: plansSeed },
};

const statusTone = { Actif: 'green', 'En attente': 'yellow', Suspendu: 'red', Inactif: 'gray' };

export default function AdminPages({ page }) {
  if (page === 'dashboard') return <AdminDashboard />;
  if (page === 'analytics') return <AnalyticsPage />;
  return <AdminCollection config={pageConfig[page]} />;
}

function AdminDashboard() {
  const [users] = useMockCollection('users', usersSeed);
  const [establishments] = useMockCollection('establishments', establishmentsSeed);
  const activeSubscriptions = plansSeed.reduce((sum, plan) => sum + plan.establishments, 0);
  const columns = [
    { key: 'name', label: 'Établissement', render: (row) => <span className="font-semibold">{row.name}</span> },
    { key: 'city', label: 'Ville' },
    { key: 'type', label: 'Type' },
    { key: 'plan', label: 'Offre', render: (row) => <Badge tone="orange">{row.plan}</Badge> },
    { key: 'status', label: 'Statut', render: (row) => <Badge tone={statusTone[row.status]}>{row.status}</Badge> },
  ];

  return (
    <>
      <PageHeader eyebrow="Console plateforme" title="Bonjour, administrateur" description="Un aperçu de l’activité de ChoufMenu et des établissements inscrits." action={<Button variant="outline"><ArrowDownToLine size={16} />Exporter le rapport</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard icon={Building2} label="Établissements" value="136" change="+12 ce mois" tone="orange" /><StatCard icon={Users} label="Utilisateurs actifs" value={users.length + 1248} change="+8,5%" tone="green" /><StatCard icon={CreditCard} label="Abonnements actifs" value={activeSubscriptions} change="+6,2%" tone="blue" /><StatCard icon={Check} label="Taux de conversion" value="68,4%" change="+2,1%" tone="yellow" /></div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <Card className="p-5 sm:p-6"><div className="flex items-start justify-between"><div><h2 className="font-headline text-lg font-semibold">Croissance des établissements</h2><p className="mt-1 text-xs text-on-surface-variant">Nouveaux comptes · 6 derniers mois</p></div><Badge tone="green">+18,6%</Badge></div><div className="mt-6 flex h-48 items-end gap-3 border-b border-l border-outline-variant/40 px-3">{[35, 44, 49, 61, 70, 88].map((height, index) => <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="w-full max-w-12 rounded-t-lg bg-secondary/75 transition-colors hover:bg-secondary" style={{ height: `${height}%` }} /><span className="text-[10px] text-on-surface-variant">{['Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov'][index]}</span></div>)}</div></Card>
        <Card className="p-5 sm:p-6"><h2 className="font-headline text-lg font-semibold">Répartition des offres</h2><p className="mt-1 text-xs text-on-surface-variant">Établissements par formule</p><div className="mt-6 space-y-5">{plansSeed.map((plan, index) => <div key={plan.id}><div className="mb-2 flex justify-between text-xs"><span className="font-semibold">{plan.name}</span><span className="text-on-surface-variant">{plan.establishments}</span></div><div className="h-2 rounded-full bg-surface-container"><div className={`h-full rounded-full ${index === 0 ? 'bg-primary' : index === 1 ? 'bg-secondary' : 'bg-amber-500'}`} style={{ width: `${(plan.establishments / activeSubscriptions) * 100}%` }} /></div></div>)}</div></Card>
      </div>
      <div className="mt-6"><div className="mb-3 flex items-center justify-between"><div><h2 className="font-headline text-lg font-semibold">Établissements récents</h2><p className="mt-1 text-xs text-on-surface-variant">Dernières inscriptions sur la plateforme</p></div><span className="text-xs text-on-surface-variant">{establishments.length} exemples</span></div><DataTable columns={columns} rows={establishments} /></div>
    </>
  );
}

function AdminCollection({ config }) {
  const [items, setItems] = useMockCollection(config.key, config.seed);
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => items.filter((item) => Object.values(item).join(' ').toLowerCase().includes(search.toLowerCase())), [items, search]);

  function updateStatus(item, status) {
    setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status } : entry));
  }

  const columns = config.key === 'users'
    ? [
      { key: 'name', label: 'Utilisateur', render: (row) => <div><p className="font-semibold">{row.name}</p><p className="text-xs text-on-surface-variant">{row.email}</p></div> },
      { key: 'role', label: 'Rôle', render: (row) => <Badge tone="blue">{row.role}</Badge> },
      { key: 'establishment', label: 'Établissement' },
      { key: 'status', label: 'Statut', render: (row) => <StatusSelect value={row.status} onChange={(value) => updateStatus(row, value)} /> },
      { key: 'menu', label: '', render: () => <button aria-label="Plus d’actions" className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container"><MoreHorizontal size={17} /></button> },
    ]
    : config.key === 'establishments'
      ? [
        { key: 'name', label: 'Établissement', render: (row) => <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-surface-container-low text-primary"><Building2 size={18} /></span><span><span className="block font-semibold">{row.name}</span><span className="text-xs text-on-surface-variant">{row.city}</span></span></div> },
        { key: 'type', label: 'Type' },
        { key: 'plan', label: 'Offre', render: (row) => <Badge tone="orange">{row.plan}</Badge> },
        { key: 'status', label: 'Statut', render: (row) => <StatusSelect value={row.status} onChange={(value) => updateStatus(row, value)} /> },
      ]
      : [
        { key: 'name', label: 'Offre', render: (row) => <span className="font-semibold">{row.name}</span> },
        { key: 'price', label: 'Prix', render: (row) => <span className="font-semibold">{formatPrice(row.price)} / {row.cadence}</span> },
        { key: 'establishments', label: 'Établissements' },
        { key: 'status', label: 'Statut', render: (row) => <button onClick={() => updateStatus(row, row.status === 'Actif' ? 'Inactif' : 'Actif')}><Badge tone={statusTone[row.status]}>{row.status}</Badge></button> },
      ];

  return <><PageHeader eyebrow="Administration" title={config.title} description={config.description} /><div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-on-surface-variant">{filtered.length} résultat{filtered.length === 1 ? '' : 's'}</p><div className="w-full sm:max-w-xs"><SearchBox value={search} onChange={setSearch} placeholder={`Rechercher ${config.title.toLowerCase()}…`} /></div></div><DataTable columns={columns} rows={filtered} /></>;
}

function StatusSelect({ value, onChange }) {
  return <select value={value} onChange={(event) => onChange(event.target.value)} className="rounded-full border-0 bg-surface-container-low px-3 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-primary/20"><option>Actif</option><option>En attente</option><option>Suspendu</option><option>Inactif</option></select>;
}

function AnalyticsPage() {
  const bars = [26, 34, 30, 48, 41, 58, 52, 73, 62, 82, 74, 96];
  const cities = [['Tunis', 41], ['Sousse', 24], ['Sfax', 18], ['Nabeul', 11], ['Autres', 6]];
  return (
    <>
      <PageHeader eyebrow="Données de la plateforme" title="Statistiques" description="Suivez les tendances d’utilisation et la croissance du réseau ChoufMenu." action={<select className="rounded-xl border border-outline-variant bg-white px-3 py-2.5 text-sm"><option>12 derniers mois</option><option>30 derniers jours</option></select>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard icon={Building2} label="Établissements inscrits" value="136" change="+18,6%" /><StatCard icon={Users} label="Scans de menus" value="48,2 k" change="+24,3%" tone="green" /><StatCard icon={CreditCard} label="Revenu récurrent" value="8 420 €" change="+12,4%" tone="blue" /><StatCard icon={Check} label="Commandes traitées" value="12 864" change="+17,1%" tone="yellow" /></div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
        <Card className="p-5 sm:p-6"><h2 className="font-headline text-lg font-semibold">Évolution des commandes</h2><p className="mt-1 text-xs text-on-surface-variant">Volume agrégé sur les douze derniers mois</p><div className="mt-7 flex h-56 items-end gap-2 border-b border-l border-outline-variant/40 px-2">{bars.map((height, index) => <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="w-full rounded-t-md bg-primary/70 transition-colors hover:bg-primary" style={{ height: `${height}%` }} /><span className="text-[9px] text-on-surface-variant">{['D', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N'][index]}</span></div>)}</div></Card>
        <Card className="p-5 sm:p-6"><h2 className="font-headline text-lg font-semibold">Établissements par ville</h2><p className="mt-1 text-xs text-on-surface-variant">Répartition du réseau</p><div className="mt-6 space-y-4">{cities.map(([city, value], index) => <div key={city}><div className="mb-1.5 flex justify-between text-xs"><span className="font-semibold">{city}</span><span className="text-on-surface-variant">{value}%</span></div><div className="h-2 rounded-full bg-surface-container"><div className={`h-full rounded-full ${index === 0 ? 'bg-primary' : 'bg-secondary/70'}`} style={{ width: `${value}%` }} /></div></div>)}</div></Card>
      </div>
      <Card className="mt-6 p-5 text-sm leading-6 text-on-surface-variant"><p className="font-semibold text-on-surface">Données de démonstration</p><p className="mt-1">Les indicateurs et graphiques sont des exemples d’interface, sans connexion à une source de données ni calculs de revenus réels.</p></Card>
    </>
  );
}
