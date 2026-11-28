import { ArrowRight, Check, Clock3, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';

const burgerImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBNq44aJm1mvsXUzbsMtCrJWo9fgRFLtvP8hBQppPu-o5ZrlJpLo5hz66h13_T65LbiVhYgSV6g_r86X4ENb6th9q5CDqKOXIKqDN-dYEYV7zbt1w-G7lGDDseV6P0N6NLKiTavsa9jOPHfWbJipoaWVytBSJgG_OFpnt5W-TGxJULysADkrbfznii4d6VKHUGilD-pOCIvwjTrVFDlsAIFViJs801eGDWjUuSLE78';
const teaImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGj365C1Cc2e4pEG0WBvD0ZUUEl6ka_yj9RYDdkEtQj1N0G304Y_Ou8_YWR79-I13M1LzeBhe4OOMHdjt0BN54-mQSSq5GQjuJOFJk6xwpaKv2A-fCJ2s2jY8sJ8D2LzwbmIB0uPukWLJ0B9kAZL-2XglGgr2M1XRX6g6KaMuF3ouONM4aZPqKUP__taPBwT1Mj_AiEsjNFwgjmmf8ZKEnoFUcVYixkQpyU4GOKnw';

export default function HeroSection() {
  const { language, t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-surface via-surface-container-low to-surface">
      <div className="absolute -left-36 top-8 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute -right-36 bottom-0 h-96 w-96 rounded-full bg-secondary/5 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-10 sm:px-8 sm:pb-20 lg:grid-cols-[1fr_0.95fr] lg:px-10 lg:pb-24 lg:pt-14">
        <div className="animate-fade-up">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-secondary/15 bg-white/80 px-3 py-1.5 text-xs font-semibold text-secondary shadow-sm"><Sparkles size={14} />{t('La nouvelle expérience à table')}</div>
          <h1 className="max-w-2xl font-headline text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-on-surface sm:text-5xl lg:text-[56px]">{t('Digitalisez votre menu en quelques minutes, sans aucune application pour vos clients.')}</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-on-surface-variant sm:text-lg">{t('Chaque table reçoit son QR Code unique. Vos convives découvrent un menu visuel toujours à jour et commandent en quelques clics. Votre équipe reçoit les bons en temps réel.')}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/inscription" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-headline text-base font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary-container">{t('Créer mon menu gratuitement')} <ArrowRight size={17} className={language === 'ar' ? 'rotate-180' : ''} /></Link>
            <a href="#preview" className="inline-flex items-center justify-center gap-2 rounded-xl bg-surface-container px-5 py-3.5 font-semibold text-on-surface transition-colors hover:bg-surface-container-high"><span className="grid h-6 w-6 place-items-center rounded-full bg-white text-primary">▶</span>{t('Voir la démo interactive')}</a>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-secondary" />{t('14 jours d’essai gratuit')}</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-secondary" />{t('Sans carte bancaire')}</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 size={14} className="text-secondary" />{t('Prêt en quelques minutes')}</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:120ms]">
          <div className="absolute -left-5 top-6 z-10 hidden rounded-2xl border border-outline-variant/30 bg-white p-3 shadow-warm sm:block">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-secondary-container text-secondary"><Check size={17} /></span><span><span className="block text-xs font-bold">{t('Menu mis à jour')}</span><span className="text-[10px] text-on-surface-variant">{t('Disponible instantanément')}</span></span></div>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-3 shadow-[0_24px_70px_-20px_rgba(74,70,63,0.25)] sm:p-4">
            <div className="grid grid-cols-[1fr_0.72fr] gap-3">
              <div className="overflow-hidden rounded-[1.5rem] bg-surface-container-low">
                <div className="relative h-52 overflow-hidden sm:h-72">
                  <img src={burgerImage} alt="Burger gourmand présenté sur une table de restaurant" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-on-surface/65 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white"><p className="text-[10px] font-semibold uppercase tracking-widest text-white/80">{t('La carte de la maison')}</p><p className="mt-1 font-headline text-xl font-bold">{t('Des saveurs à partager')}</p></div>
                </div>
                <div className="p-3 sm:p-4">
                  <div className="mb-3 flex items-center justify-between"><span className="font-headline font-semibold">{t('Nos favoris')}</span><span className="text-[10px] font-bold text-primary">{t('Tout voir →')}</span></div>
                  <div className="flex items-center gap-3 rounded-xl bg-white p-2">
                    <img src={teaImage} alt="Thé glacé maison au citron et à la menthe" className="h-12 w-12 rounded-lg object-cover sm:h-14 sm:w-14" />
                    <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{t('Thé glacé maison')}</p><p className="mt-1 text-[10px] text-on-surface-variant">{t('Menthe fraîche · citron')}</p></div>
                    <span className="text-xs font-bold text-primary">6 DT</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex flex-1 flex-col items-center justify-center rounded-[1.5rem] bg-surface-container-low p-3 text-center">
                  <span className="mb-2 rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-secondary">Table 08</span>
                  <QRCodeSVG value="https://choufmenu.tn/menu/cafe-jasmin/table-08" size={92} bgColor="#f9f2ed" fgColor="#1d1b18" level="M" className="h-auto max-w-full rounded-xl" />
                  <p className="mt-2 text-[10px] font-semibold text-on-surface-variant">{t('Scannez pour découvrir')}</p>
                </div>
                <div className="rounded-[1.5rem] bg-secondary p-4 text-white">
                  <div className="mb-4 flex items-center justify-between"><span className="text-xs font-semibold">{t('Commande reçue')}</span><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-200" /></div>
                  <p className="font-headline text-2xl font-bold">#1048</p><p className="mt-1 text-[10px] text-white/75">{t('Table 08 · à l’instant')}</p>
                  <div className="mt-4 rounded-lg bg-white/15 px-2.5 py-2 text-[10px] font-semibold">{t('2 × Thé à la menthe')}</div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-4 right-3 z-10 flex items-center gap-2 rounded-2xl border border-outline-variant/30 bg-white px-3 py-2.5 shadow-warm sm:-right-4 sm:px-4">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-secondary-container text-secondary"><QrCode size={17} /></span><span><span className="block text-xs font-bold">{t('100% unique')}</span><span className="text-[10px] text-on-surface-variant">{t('Un QR par table')}</span></span>
          </div>
        </div>
      </div>
    </section>
  );
}
