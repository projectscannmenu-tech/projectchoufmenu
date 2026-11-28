import { Outlet } from 'react-router-dom';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function AuthLayout() {
  const { language, t } = useLanguage();

  return (
    <main dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} className="grid min-h-screen bg-surface lg:grid-cols-[1fr_0.9fr]">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary-container to-amber-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 top-20 h-80 w-80 rounded-full border border-white/15" />
        <div className="absolute -bottom-28 -left-20 h-96 w-96 rounded-full border border-white/15" />
        <a href="/" className="relative z-10 font-headline text-3xl font-bold">ChoufMenu<span className="text-amber-200">.</span></a>
        <div className="relative z-10 max-w-xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-amber-100">{t('Le goût du digital')}</p>
          <h1 className="font-headline text-5xl font-semibold leading-tight">{t('La table est prête. À vous de jouer.')}</h1>
          <p className="mt-5 max-w-md text-white/80">{t('Gérez votre carte, vos tables et vos commandes depuis une seule interface chaleureuse et simple.')}</p>
        </div>
        <p className="relative z-10 text-sm text-white/70">{t('Pensé pour les cafés et restaurants de Tunisie.')}</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-end"><LanguageSwitcher /></div>
          <Outlet />
        </div>
      </section>
    </main>
  );
}
