import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import PublicHeader from '../features/public/components/PublicHeader.jsx';
import SiteFooter from '../features/public/components/SiteFooter.jsx';

export default function PublicLayout() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      window.setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }), 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <PublicHeader />
      <main className="pt-20"><Outlet /></main>
      <SiteFooter />
    </div>
  );
}
