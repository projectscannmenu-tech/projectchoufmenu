import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';

const roleHome = {
  manager: '/gerant/dashboard',
  server: '/serveur/dashboard',
  admin: '/admin/dashboard',
};

export default function RoleRoute({ role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/connexion" replace state={{ from: location }} />;
  }

  if (user.role !== role) {
    return <Navigate to={roleHome[user.role] || '/connexion'} replace />;
  }

  return <Outlet />;
}
