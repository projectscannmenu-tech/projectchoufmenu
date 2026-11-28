import { ArrowRight, Clock3, ClipboardList, DollarSign, QrCode, ShoppingBag, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { ordersSeed, formatPrice } from '../../data/mockData.js';
import useMockCollection from '../../hooks/useMockCollection.js';

const statusTone = { 'À préparer': 'orange', 'En préparation': 'yellow', Prête: 'green', Servie: 'gray' };

export default function ManagerDashboard() {
  const [orders] = useMockCollection('orders', ordersSeed);
  const today = new Intl.DateTimeFormat('fr-TN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const columns = [
    { key: 'id', label: 'Commande', render: (row) => <span className="font-semibold">{row.id}</span> },
    { key: 'table', label: 'Table' },
    { key: 'time', label: 'Heure' },
    { key: 'total', label: 'Total', render: (row) => <span className="font-semibold">{formatPrice(row.total)}</span> },
    { key: 'status', label: 'Statut', render: (row) => <Badge tone={statusTone[row.status] || 'gray'}>{row.status}</Badge> },
  ];

  return (
    <>
      <PageHeader eyebrow={today} title="Bonjour, Amira 👋" description="Voici ce qui se passe dans votre établissement aujourd’hui." action={<Link to="/gerant/qr-codes" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"><QrCode size={17} />Mes QR Codes</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Chiffre d’affaires du jour" value="1 284 DT" change="+12,8%" tone="green" />
        <StatCard icon={ShoppingBag} label="Commandes aujourd’hui" value="48" change="+8,2%" />
        <StatCard icon={UsersRound} label="Tables occupées" value="12 / 18" change="67%" tone="yellow" />
        <StatCard icon={QrCode} label="Scans du menu" value="186" change="+16,4%" tone="blue" />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between"><div><h2 className="font-headline text-lg font-semibold">Activité des commandes</h2><p className="mt-1 text-xs text-on-surface-variant">Volume de commandes · cette semaine</p></div><select className="rounded-lg border border-outline-variant/50 bg-white px-3 py-2 text-xs"><option>Cette semaine</option><option>Ce mois</option></select></div>
          <div className="mt-7 flex h-48 items-end justify-between gap-2 border-b border-l border-outline-variant/40 px-2">
            {[42, 60, 48, 76, 59, 90, 68].map((height, index) => <div key={index} className="group flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="w-full max-w-10 rounded-t-lg bg-primary/15 transition-colors group-hover:bg-primary" style={{ height: `${height}%` }} /><span className="text-[10px] text-on-surface-variant">{['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][index]}</span></div>)}
          </div>
          <div className="mt-5 flex items-center gap-2 text-xs text-secondary"><span className="h-2 w-2 rounded-full bg-secondary" />Votre activité est en hausse par rapport à la semaine dernière.</div>
        </Card>
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between"><div><h2 className="font-headline text-lg font-semibold">Plats populaires</h2><p className="mt-1 text-xs text-on-surface-variant">Cette semaine</p></div><Link to="/gerant/produits" aria-label="Voir les produits" className="rounded-lg p-2 text-primary hover:bg-primary/5"><ArrowRight size={17} /></Link></div>
          <div className="mt-5 space-y-4">{[['Couscous du chef', '86 commandes', 85], ['Thé à la menthe', '72 commandes', 70], ['Brik à l’œuf', '58 commandes', 57], ['Citronnade maison', '41 commandes', 40]].map(([name, count, width], index) => <div key={name}><div className="mb-1.5 flex justify-between text-xs"><span className="font-semibold">{name}</span><span className="text-on-surface-variant">{count}</span></div><div className="h-2 rounded-full bg-surface-container"><div className={`h-full rounded-full ${index === 0 ? 'bg-primary' : 'bg-secondary/70'}`} style={{ width: `${width}%` }} /></div></div>)}</div>
          <Link to="/gerant/produits" className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-primary">Gérer la carte <ArrowRight size={14} /></Link>
        </Card>
      </div>
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between"><div><h2 className="font-headline text-lg font-semibold">Commandes récentes</h2><p className="mt-1 text-xs text-on-surface-variant">Les dernières commandes de votre établissement</p></div><Link to="/gerant/commandes" className="inline-flex items-center gap-1 text-xs font-bold text-primary">Tout voir <ArrowRight size={14} /></Link></div>
        <DataTable columns={columns} rows={orders.slice(0, 4)} />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[['Menu numérique', 'Votre carte est en ligne et prête à être scannée.', 'Voir la carte', '/menu/cafe-jasmin/08', QrCode], ['Commandes', `${orders.filter((order) => order.status === 'À préparer').length} commandes attendent votre équipe.`, 'Ouvrir les commandes', '/gerant/commandes', ClipboardList], ['Service', 'Votre équipe est prête pour le prochain service.', 'Voir les tables', '/gerant/tables', Clock3]].map(([title, text, action, to, Icon]) => <Card key={title} className="flex items-start gap-3 p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-container-low text-primary"><Icon size={18} /></span><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-on-surface-variant">{text}</p><Link to={to} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary">{action}<ArrowRight size={13} /></Link></div></Card>)}
      </div>
    </>
  );
}
