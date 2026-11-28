import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import PublicHeader from '../features/public/components/PublicHeader.jsx';
import SiteFooter from '../features/public/components/SiteFooter.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function PublicLayout() {
  const location = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    if (location.hash) {
      window.setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }), 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} className="min-h-screen bg-surface text-on-surface">
      <PublicHeader />
      <main className="pt-20"><Outlet /></main>
      <SiteFooter />
    </div>
  );
}
