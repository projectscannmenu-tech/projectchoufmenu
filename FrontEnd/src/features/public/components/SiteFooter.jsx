import { BriefcaseBusiness, Camera, Mail, MapPin, Play, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';

const footerColumns = [
  { title: 'Produit', links: [['Menu interactif', '/fonctionnalites'], ['Générateur de QR codes', '/fonctionnalites'], ['Prise de commande', '/fonctionnalites'], ['Tarifs & abonnements', '/tarifs']] },
  { title: 'Pour vous', links: [['Gérants & restaurateurs', '/inscription'], ['Équipes & serveurs', '/inscription'], ['Clients & gourmets', '/#preview'], ['Multi-établissements', '/fonctionnalites']] },
  { title: 'QRMiam', links: [['À propos', '/#about'], ['FAQ', '/faq'], ['Contact & support', 'mailto:bonjour@choufmenu.tn'], ['Conditions générales', '/#terms']] },
];

export default function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-outline-variant/35 bg-surface-container-low pt-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 sm:px-8 lg:grid-cols-[1.4fr_2fr] lg:px-10">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 font-headline text-2xl font-bold text-on-surface"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white"><QrCode size={19} /></span>ChoufMenu<span className="text-primary">.</span></Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-on-surface-variant">{t('Le menu numérique chaleureux qui simplifie la vie des cafés, restaurants et salons de thé en Tunisie.')}</p>
          <div className="mt-5 flex items-center gap-2 text-xs text-on-surface-variant"><MapPin size={14} className="text-primary" />{t('Fait avec amour en Tunisie')}</div>
          <div className="mt-5 flex gap-2">
            {[Camera, BriefcaseBusiness, Play, Mail].map((Icon, index) => <a key={index} href={index === 3 ? 'mailto:bonjour@choufmenu.tn' : '#social'} aria-label={['Instagram', 'LinkedIn', 'YouTube', 'Email'][index]} className="grid h-9 w-9 place-items-center rounded-full bg-white text-on-surface-variant transition-colors hover:bg-primary hover:text-white"><Icon size={16} /></a>)}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {footerColumns.map((column) => <div key={column.title}><h2 className="mb-4 text-sm font-bold text-on-surface">{t(column.title)}</h2><ul className="space-y-3">{column.links.map(([label, to]) => <li key={label}><Link to={to} className="text-sm text-on-surface-variant transition-colors hover:text-primary">{t(label)}</Link></li>)}</ul></div>)}
        </div>
      </div>
      <div className="border-t border-outline-variant/35 px-5 py-5 text-center text-xs text-on-surface-variant sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 sm:flex-row"><span>{t('© {year} ChoufMenu. Tous droits réservés.', { year: new Date().getFullYear() })}</span><span>{t('Un service pensé pour l’hospitalité tunisienne.')}</span></div>
      </div>
    </footer>
  );
}
