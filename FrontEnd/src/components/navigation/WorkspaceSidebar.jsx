import {
  BarChart3, ChefHat, ClipboardList, CreditCard, Grid2X2, LayoutDashboard,
  LogOut, QrCode, Settings2, Store, Tags, Users, UtensilsCrossed, X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext.jsx';

const navigation = {
  manager: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard },
    { label: 'Établissement', path: 'restaurant', icon: Store },
    { label: 'Catégories', path: 'categories', icon: Tags },
    { label: 'Produits', path: 'produits', icon: UtensilsCrossed },
    { label: 'Tables', path: 'tables', icon: Grid2X2 },
    { label: 'QR Codes', path: 'qr-codes', icon: QrCode },
    { label: 'Commandes', path: 'commandes', icon: ClipboardList },
    { label: 'Mon équipe', path: 'equipe', icon: Users },
    { label: 'Abonnement', path: 'abonnement', icon: CreditCard },
  ],
  server: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard },
    { label: 'Commandes reçues', path: 'commandes', icon: ClipboardList },
  ],
  admin: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard },
    { label: 'Utilisateurs', path: 'utilisateurs', icon: Users },
    { label: 'Établissements', path: 'etablissements', icon: Store },
    { label: 'Offres', path: 'offres', icon: Tags },
    { label: 'Abonnements établissements', path: 'abonnements', icon: CreditCard },
    { label: 'Statistiques', path: 'statistiques', icon: BarChart3 },
  ],
};

const roleRoot = { manager: '/gerant', server: '/serveur', admin: '/admin' };
const roleTitle = { manager: 'Espace gérant', server: 'Espace serveur', admin: 'Administration' };

export default function WorkspaceSidebar({ role, mobileOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const root = roleRoot[role];

  function handleLogout() {
    logout();
    navigate('/connexion');
  }

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-outline-variant/40 bg-surface transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-[76px] items-center justify-between border-b border-outline-variant/35 px-6">
        <NavLink to="/" className="font-headline text-2xl font-bold tracking-tight text-primary">ChoufMenu<span className="text-amber-500">.</span></NavLink>
        <button onClick={onClose} className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container lg:hidden" aria-label="Fermer le menu"><X size={19} /></button>
      </div>
      <div className="px-5 pt-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-on-surface-variant/70">{roleTitle[role]}</p>
        {role === 'manager' && <div className="mb-5 flex items-center gap-3 rounded-2xl bg-surface-container-low p-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Store size={18} /></span><span className="min-w-0"><span className="block truncate text-sm font-semibold">Espace gérant</span><span className="block text-xs text-on-surface-variant">Gestion de vos établissements</span></span></div>}
      </div>
      <nav className="flex-1 space-y-1 px-4">
        {navigation[role].map(({ label, path, icon: Icon, badge }) => (
          <NavLink key={path} to={`${root}/${path}`} onClick={onClose} className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors ${isActive ? 'bg-primary text-white shadow-sm shadow-primary/20' : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'}`}>
            <Icon size={18} strokeWidth={1.8} /><span className="flex-1">{label}</span>
            {badge && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary group-[.active]:bg-white/20 group-[.active]:text-white">{badge}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-outline-variant/35 p-4">
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-low hover:text-primary"><LogOut size={18} />Se déconnecter</button>
        {role === 'manager' && <div className="mt-3 rounded-2xl bg-secondary/5 p-4"><div className="mb-2 flex items-center gap-2 text-secondary"><ChefHat size={16} /><span className="text-xs font-bold">Besoin d’aide ?</span></div><p className="text-xs leading-5 text-on-surface-variant">Notre équipe est là pour vous accompagner.</p><NavLink to="/faq" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary">Centre d’aide <Settings2 size={12} /></NavLink></div>}
      </div>
    </aside>
  );
}
