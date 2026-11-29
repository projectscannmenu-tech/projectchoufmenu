import { useState } from 'react';
import { Bell, ChevronDown, Menu, X } from 'lucide-react';
import GlobalSearch from '../components/ui/GlobalSearch.jsx';
import { useManagerEstablishments } from '../features/manager/ManagerEstablishmentContext.jsx';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';
import WorkspaceSidebar from '../components/navigation/WorkspaceSidebar.jsx';
import { restaurant } from '../data/mockData.js';

const pageNames = {
  dashboard: 'Vue d’ensemble',
  restaurant: 'Mon établissement',
  categories: 'Catégories',
  produits: 'Produits',
  tables: 'Tables',
  'qr-codes': 'QR Codes',
  commandes: 'Commandes',
  equipe: 'Mon équipe',
  utilisateurs: 'Utilisateurs',
  etablissements: 'Établissements',
  offres: 'Offres',
  abonnements: 'Abonnements',
  statistiques: 'Statistiques',
};
function ActiveEstablishmentName() {
  const { activeEstablishment } = useManagerEstablishments();
  return activeEstablishment ? ` · ${activeEstablishment.name}` : '';
}
export default function WorkspaceLayout({ role }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const currentPage = location.pathname.split('/').filter(Boolean).pop();
  const isOrderDetail = role === 'server' && location.pathname.includes('/commandes/');
  const title = isOrderDetail ? 'Détail de commande' : pageNames[currentPage] || (role === 'server' ? 'Service' : 'Espace');
  const roleLabels = { manager: 'Espace gérant', server: 'Espace serveur', admin: 'Administration' };

  function handleLogout() {
    logout();
    navigate('/connexion');
  }

  return (
    <div className="min-h-screen bg-surface-container-low">
      <WorkspaceSidebar role={role} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      {mobileOpen && <button aria-label="Fermer le menu" className="fixed inset-0 z-30 bg-on-surface/40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-20 border-b border-outline-variant/40 bg-surface/90 backdrop-blur-xl">
          <div className="flex h-[76px] items-center justify-between gap-4 px-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setMobileOpen((open) => !open)} className="rounded-xl p-2 text-on-surface-variant hover:bg-surface-container lg:hidden" aria-label="Ouvrir le menu">{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
              <div className="hidden min-w-0 sm:block">
<p className="text-xs text-on-surface-variant">{roleLabels[role]}{role === 'manager' && <ActiveEstablishmentName />}</p>                <h1 className="truncate font-headline text-lg font-semibold">{title}</h1>
              </div>
              {role === 'manager' && (
  <div className="hidden w-72 md:block">
    <GlobalSearch />
  </div>
)}
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <button aria-label="Notifications" className="relative rounded-xl p-2.5 text-on-surface-variant hover:bg-surface-container"><Bell size={19} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-surface" /></button>
              <div className="hidden h-8 w-px bg-outline-variant sm:block" />
              <button className="flex items-center gap-2 rounded-xl p-1.5 text-left hover:bg-surface-container">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary-container font-headline font-semibold text-secondary">{(user?.name || 'C').slice(0, 1)}</span>
                <span className="hidden sm:block"><span className="block text-sm font-semibold">{user?.name || 'Compte démo'}</span><span className="block text-xs text-on-surface-variant">{roleLabels[role]}</span></span>
                <ChevronDown size={15} className="hidden text-on-surface-variant sm:block" />
              </button>
              <button className="hidden text-xs font-semibold text-on-surface-variant hover:text-primary md:block" onClick={handleLogout}>Quitter</button>
            </div>
          </div>
          <div className="px-4 pb-3 sm:hidden">
            <p className="text-xs text-on-surface-variant">{roleLabels[role]}</p>
            <h1 className="font-headline text-lg font-semibold">{title}</h1>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8"><Outlet /></main>
      </div>
    </div>
  );
}
