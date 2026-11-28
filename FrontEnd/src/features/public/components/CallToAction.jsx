import { ArrowRight, CalendarDays, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';

export default function CallToAction() {
  const { language, t } = useLanguage();

  return (
    <section className="bg-surface px-5 py-10 sm:px-8 sm:py-16">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary-container to-amber-800 px-6 py-12 text-center text-white shadow-[0_20px_55px_-20px_rgba(167,52,0,0.55)] sm:px-12 sm:py-16">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/15" /><div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/15" />
        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]">{t('Rejoignez le mouvement')}</span>
          <h2 className="mt-5 font-headline text-3xl font-bold leading-tight sm:text-4xl">{t('Prêt à moderniser votre établissement et booster votre service ?')}</h2>
          <p className="mt-4 text-sm leading-6 text-white/80">{t('Rejoignez plus de 1 200 cafés et restaurants qui ont déjà abandonné le papier. 14 jours d’essai sans engagement et sans carte bancaire.')}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/inscription" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 font-semibold text-primary shadow-lg transition-all hover:scale-[1.02]"><QrCode size={17} />{t('Créer mon premier menu QR Code')} <ArrowRight size={16} className={language === 'ar' ? 'rotate-180' : ''} /></Link>
            <a href="mailto:bonjour@choufmenu.tn" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"><CalendarDays size={17} />{t('Planifier une démonstration')}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
