import { useState } from 'react';
import { ArrowRight, Menu, QrCode, UserRound, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import LanguageSwitcher from '../../../components/LanguageSwitcher.jsx';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';

const links = [
  { label: 'Fonctionnalités', to: '/fonctionnalites' },
  { label: 'Comment ça marche', to: '/#how-it-works' },
  { label: 'Aperçu', to: '/#preview' },
  { label: 'Tarifs', to: '/tarifs' },
  { label: 'FAQ', to: '/faq' },
];

export default function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { language, t } = useLanguage();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-outline-variant/25 bg-surface/90 shadow-[0_1px_8px_rgba(74,70,63,0.06)] backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-white shadow-sm transition-transform group-hover:-rotate-6"><QrCode size={22} /></span>
          <span className="font-headline text-2xl font-bold tracking-tight text-on-surface group-hover:text-primary">ChoufMenu<span className="text-primary">.</span></span>
        </Link>

        <nav className="hidden items-center gap-5 xl:flex">
          {links.map((link) => (
            <NavLink key={link.label} to={link.to} className={({ isActive }) => `text-sm transition-colors hover:text-primary ${isActive && link.to !== '/#how-it-works' && link.to !== '/#preview' ? 'font-semibold text-primary' : 'font-medium text-on-surface-variant'}`}>
              {t(link.label)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <Link to="/connexion" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container sm:inline-flex">{t('Se connecter')}</Link>
          <Link to="/inscription" className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(167,52,0,0.2)] transition-all hover:-translate-y-0.5 hover:bg-primary-container sm:px-4">
            <span className="hidden sm:inline">{t('Commencer gratuitement')}</span><span className="sm:hidden">{t('Essayer')}</span><ArrowRight size={16} className={language === 'ar' ? 'rotate-180' : ''} />
          </Link>
          <Link to="/connexion" aria-label={t('Se connecter')} className="hidden h-9 w-9 items-center justify-center rounded-full bg-primary text-white sm:flex"><UserRound size={17} /></Link>
          <button type="button" aria-label={t(menuOpen ? 'Fermer le menu' : 'Ouvrir le menu')} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container lg:hidden">
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-outline-variant/30 bg-surface px-5 py-4 shadow-warm lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-1">
            {links.map((link) => <Link key={link.label} to={link.to} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-low hover:text-primary">{t(link.label)}</Link>)}
            <Link to="/connexion" onClick={() => setMenuOpen(false)} className="mt-1 rounded-xl px-3 py-3 text-sm font-semibold text-primary hover:bg-primary/5">{t('Se connecter')}</Link>
            <LanguageSwitcher className="mt-2 justify-self-start sm:hidden" />
          </div>
        </nav>
      )}
    </header>
  );
}
