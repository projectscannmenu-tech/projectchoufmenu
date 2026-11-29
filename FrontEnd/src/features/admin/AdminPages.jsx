import AdminUsersPage from './AdminUsersPage.jsx';
import AdminOffersPage from './AdminOffersPage.jsx';
import AdminSubscriptionsPage from './AdminSubscriptionsPage.jsx';
import AdminEstablishmentsPage from './AdminEstablishmentsPage.jsx';
import AdminDashboardPage from './AdminDashboardPage.jsx';
import AdminStatisticsPage from './AdminStatisticsPage.jsx';

export default function AdminPages({ page }) {
  if (page === 'dashboard') return <AdminDashboardPage />;
  if (page === 'analytics') return <AdminStatisticsPage />;
  if (page === 'users') return <AdminUsersPage />;
  if (page === 'offers') return <AdminOffersPage />;
  if (page === 'subscriptions') return <AdminSubscriptionsPage />;
  if (page === 'establishments') return <AdminEstablishmentsPage />;
  return <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">Page d’administration inconnue.</p>;
}
