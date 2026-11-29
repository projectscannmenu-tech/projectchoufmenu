import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import ManagerLayout from './layouts/ManagerLayout.jsx';
import ServerLayout from './layouts/ServerLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import CustomerMenuLayout from './layouts/CustomerMenuLayout.jsx';
import LandingPage from './features/public/pages/LandingPage.jsx';
import FeaturesPage from './features/public/pages/FeaturesPage.jsx';
import PricingPage from './features/public/pages/PricingPage.jsx';
import FaqPage from './features/public/pages/FaqPage.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import RegisterPage from './features/auth/RegisterPage.jsx';
import AcceptInvitationPage from './features/auth/AcceptInvitationPage.jsx';
import CustomerMenuPage from './features/customer-menu/CustomerMenuPage.jsx';
import ManagerDashboard from './features/manager/ManagerDashboard.jsx';
import ManagerSubscriptionPage from './features/manager/ManagerSubscriptionPage.jsx';
import ManagerResources from './features/manager/ManagerResources.jsx';
import ServerPages from './features/server/ServerPages.jsx';
import AdminPages from './features/admin/AdminPages.jsx';
import RoleRoute from './routes/RoleRoute.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="fonctionnalites" element={<FeaturesPage />} />
        <Route path="tarifs" element={<PricingPage />} />
        <Route path="faq" element={<FaqPage />} />
      </Route>
      <Route element={<CustomerMenuLayout />}>
        <Route path="menu/:slug/:tableId" element={<CustomerMenuPage />} />
      </Route>
      <Route element={<AuthLayout />}>
        <Route path="connexion" element={<LoginPage />} />
        <Route path="inscription" element={<RegisterPage />} />
        <Route path="/creer-compte-serveur" element={<AcceptInvitationPage />} />
      </Route>
      <Route element={<RoleRoute role="manager" />}>
        <Route path="gerant" element={<ManagerLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="restaurant" element={<ManagerResources type="restaurant" />} />
          <Route path="categories" element={<ManagerResources type="categories" />} />
          <Route path="produits" element={<ManagerResources type="products" />} />
          <Route path="tables" element={<ManagerResources type="tables" />} />
          <Route path="qr-codes" element={<ManagerResources type="qr" />} />
          <Route path="commandes" element={<ManagerResources type="orders" />} />
          <Route path="equipe" element={<ManagerResources type="team" />} />
          <Route path="abonnement" element={<ManagerSubscriptionPage />} />
        </Route>
      </Route>
      <Route element={<RoleRoute role="server" />}>
        <Route path="serveur" element={<ServerLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ServerPages page="dashboard" />} />
          <Route path="commandes" element={<ServerPages key="orders" page="orders" />} />
          <Route path="commandes/:orderId" element={<ServerPages key="detail" page="detail" />} />
        </Route>
      </Route>
      <Route element={<RoleRoute role="admin" />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminPages page="dashboard" />} />
          <Route path="utilisateurs" element={<AdminPages key="users" page="users" />} />
          <Route path="etablissements" element={<AdminPages key="establishments" page="establishments" />} />
          <Route path="offres" element={<AdminPages key="offers" page="offers" />} />
          <Route path="abonnements" element={<AdminPages key="subscriptions" page="subscriptions" />} />
          <Route path="statistiques" element={<AdminPages key="analytics" page="analytics" />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
