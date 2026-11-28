import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const roleHome = {
  manager: '/gerant/dashboard',
  server: '/serveur/dashboard',
  admin: '/admin/dashboard',
};

export default function RoleRoute({ role }) {
  const { user, isLoading, sessionError } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (isLoading) {
    return <p role="status" className="p-8 text-center text-sm text-on-surface-variant">{t('Vérification de la session…')}</p>;
  }

  if (sessionError) {
    return <Navigate to="/connexion" replace state={{ from: location, sessionError: true }} />;
  }

  if (!user) {
    return <Navigate to="/connexion" replace state={{ from: location }} />;
  }

  if (user.role !== role) {
    return <Navigate to={roleHome[user.role] || '/connexion'} replace />;
  }

  return <Outlet />;
}
