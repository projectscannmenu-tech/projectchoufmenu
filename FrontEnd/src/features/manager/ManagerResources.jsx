import ManagerCatalogPage from './ManagerCatalogPage.jsx';
import ManagerOrdersPage from './ManagerOrdersPage.jsx';
import ManagerQrCodesPage from './ManagerQrCodesPage.jsx';
import ManagerRestaurantPage from './ManagerRestaurantPage.jsx';
import ManagerTablesPage from './ManagerTablesPage.jsx';
import ManagerTeamPage from './ManagerTeamPage.jsx';

export default function ManagerResources({ type }) {
  if (type === 'restaurant') return <ManagerRestaurantPage />;
  if (type === 'categories' || type === 'products') {
    return <ManagerCatalogPage resource={type} />;
  }
  if (type === 'tables') return <ManagerTablesPage />;
  if (type === 'qr') return <ManagerQrCodesPage />;
  if (type === 'orders') return <ManagerOrdersPage />;
  if (type === 'team') return <ManagerTeamPage />;
  return null;
}
