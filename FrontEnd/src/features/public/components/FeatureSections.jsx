import { useState } from 'react';
import {
  BarChart3, ChefHat, Check, ClipboardList, CreditCard, Image, Layers3,
  QrCode, Smartphone, Store, UtensilsCrossed, Wallet, Zap,
} from 'lucide-react';
import SectionTitle from './SectionTitle.jsx';
import Card from '../../../components/ui/Card.jsx';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';

const dashboardImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuATT8yDu3Tp01mXGEoGyWEdidMGCpCaduu84V3Naa4DD-dgckO_i11VngrOHg5gt1pTly34q_ktDnkjy90QoHqDZgzRvdzjhTuF7vsMWR2X8QY_PY5kM6Q1ktCIcr-4CeIcOhdGWcaM2Vzg5Z4UzXHzGrAQ_hsaZ2Ecdmmi3ogvraLGOlMqopX0p931ZdoWchb0DJct8LWK6jfpkl1Vjzly-7cgl0A3nqxcmhbB3JI';
const clientImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzSPIfUidElZvulV_sOUA17kL6gzXIDpNBPWK5bdv7Wrwo_xXr_0VMrq56uRpNSPy598EEHE-aRGoBfJN3AoNMFIsAwo4kIc1-BgIYaQdOuscvZCb4g2rkadLqY1Gon9x9Xj5H9p_7-iGuG1s3nvxJ9iQfPAyGfxItqzBxxTmUEdtIjTSvITlqyUy7l-II98T7HOUV99JDSavbRZTABF3givWroL9U7Txv7vokmVE';
const kitchenImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuDmLvsvMvOdQ_UM_tYfKM30i4il3yGuDau9wgmbKD1POpmBF4alf3X9cc5dFxKfxEhw1FzXXV1n_lXJxy_ydBbCGHLAb3JxKPaQNtCRipdnXiAwJnGkjAw9h45UYe-CISZ1LROjpoKdzZUtv68Hft5im0j6L7-IXIx8XjbmnPEPFpO3o37a3Sn97r1xyuXeQxS4Up1ICf-i3jeIrzgbtGzpApn3HAlAvltDb3xFZl4';

const steps = [
  { icon: UtensilsCrossed, number: '01', title: 'Créez votre carte', text: 'Ajoutez vos catégories, plats, photos appétissantes, descriptions et options en quelques clics.' },
  { icon: QrCode, number: '02', title: 'Générez vos QR Codes', text: 'Un code unique par table, prêt à télécharger et à imprimer pour votre établissement.' },
  { icon: Smartphone, number: '03', title: 'Le client commande', text: 'Vos convives scannent le code, parcourent le menu et envoient leur commande sans application.' },
  { icon: ChefHat, number: '04', title: 'Cuisine & service', text: 'Les commandes arrivent en temps réel sur les écrans de votre équipe, claires et complètes.' },
];

const rolePanels = {
  gerant: {
    label: 'Pour le Gérant',
    icon: Store,
    title: 'Gardez le contrôle absolu sur votre établissement',
    text: 'Fini les incertitudes. Administrez votre carte, surveillez vos ventes et analysez chaque service depuis un tableau de bord épuré.',
    points: ['Mise à jour des plats en un clic', 'Suivi des commandes en temps réel', 'Statistiques et tendances de vente'],
    image: dashboardImage,
    alt: 'Tableau de bord restaurant sur tablette',
  },
  client: {
    label: 'Pour le Client',
    icon: Smartphone,
    title: 'Une commande aussi savoureuse que le repas',
    text: 'Un menu visuel, rapide et accessible depuis le téléphone de vos convives. Pas d’application à installer, pas d’attente.',
    points: ['Photos appétissantes et descriptions claires', 'Prix toujours à jour', 'Commande simple depuis la table'],
    image: clientImage,
    alt: 'Client consultant un menu numérique sur son téléphone',
  },
  serveur: {
    label: 'Serveur & Cuisine',
    icon: ChefHat,
    title: 'Un coup de feu parfaitement orchestré',
    text: 'Chaque commande arrive au bon endroit, avec le bon numéro de table et les préférences du client.',
    points: ['File de préparation lisible', 'Suivi des statuts de commande', 'Moins d’allers-retours en salle'],
    image: kitchenImage,
    alt: 'Écran de cuisine affichant les commandes',
  },
  admin: {
    label: 'Multi-sites & Franchise',
    icon: Layers3,
    title: 'Pilotez plusieurs enseignes sous une même interface',
    text: 'Gardez une vue d’ensemble sur les établissements, les menus et les performances de votre réseau.',
    points: ['Vue consolidée par établissement', 'Gestion centralisée des cartes', 'Indicateurs de performance comparables'],
    image: dashboardImage,
    alt: 'Vue analytique de plusieurs établissements',
  },
};

const roleTabs = Object.keys(rolePanels);

export function BenefitStrip() {
  const { t } = useLanguage();
  const items = [
    { icon: Smartphone, stat: '0', label: 'Téléchargement', note: 'Une expérience web instantanée' },
    { icon: Zap, stat: '1 seconde', label: 'Pour scanner', note: 'Un accès direct au menu' },
    { icon: Wallet, stat: '75%', label: 'De coûts', note: 'Économisés sur les menus papier' },
    { icon: Check, stat: '100%', label: 'Unique', note: 'Un QR Code par table' },
  ];
  return (
    <section className="bg-surface-container-low py-8 sm:py-10">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 sm:gap-4 sm:px-8 lg:grid-cols-4 lg:px-10">
        {items.map(({ icon: Icon, stat, label, note }, index) => <Card key={label} className="p-4 sm:p-5"><span className={`mb-3 grid h-9 w-9 place-items-center rounded-xl ${index === 1 ? 'bg-secondary-container text-secondary' : index === 2 ? 'bg-amber-100 text-amber-700' : 'bg-primary/10 text-primary'}`}><Icon size={18} /></span><p className="font-headline text-xl font-bold sm:text-2xl">{stat}</p><p className="text-sm font-semibold">{t(label)}</p><p className="mt-1 text-xs leading-5 text-on-surface-variant">{t(note)}</p></Card>)}
      </div>
    </section>
  );
}

export function ProblemComparison() {
  const { t } = useLanguage();
  const oldWay = ['Une première impression dégradée et des menus à nettoyer sans cesse', 'Coûts de réimpression à chaque changement de carte', 'Erreurs de commande et temps d’attente plus longs', 'Difficile de suivre les plats les plus appréciés'];
  const newWay = ['Une carte toujours propre, claire et disponible', 'Un prix ou une rupture mis à jour en quelques secondes', 'Des commandes lisibles envoyées au bon endroit', 'Les tendances de vente réunies dans un tableau de bord'];
  return (
    <section className="section-space bg-surface">
      <div className="container-page">
        <SectionTitle eyebrow={t('Un nouveau chapitre')} title={t('Pourquoi le menu papier appartient au passé')} description={t('Passez d’une gestion statique, rigide et coûteuse à une expérience gastronomique interactive et simple à faire évoluer.')} />
        <div className="grid gap-4 md:grid-cols-2">
          {[{ title: 'L’ancien monde du papier', items: oldWay, tone: 'old' }, { title: 'L’expérience ChoufMenu', items: newWay, tone: 'new' }].map((column) => (
            <Card key={column.title} className={`p-6 sm:p-8 ${column.tone === 'new' ? 'border-secondary/15 bg-white' : 'bg-surface-container-low'}`}>
              <div className="mb-5 flex items-center gap-3"><span className={`grid h-10 w-10 place-items-center rounded-xl ${column.tone === 'new' ? 'bg-secondary-container text-secondary' : 'bg-primary/10 text-primary'}`}>{column.tone === 'new' ? <Check size={19} /> : <ClipboardList size={19} />}</span><h3 className="font-headline text-xl font-semibold">{t(column.title)}</h3></div>
              <ul className="space-y-4">{column.items.map((item) => <li key={item} className="flex items-start gap-3 text-sm leading-6 text-on-surface-variant"><span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${column.tone === 'new' ? 'bg-secondary' : 'bg-primary/50'}`} />{t(item)}</li>)}</ul>
              {column.tone === 'new' && <div className="mt-6 rounded-xl bg-secondary/5 px-4 py-3 text-xs font-semibold text-secondary">{t('Une expérience pensée pour vos clients et votre équipe.')}</div>}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const { t } = useLanguage();
  return (
    <section id="how-it-works" className="section-space scroll-mt-20 bg-surface-container-low">
      <div className="container-page">
        <SectionTitle eyebrow={t('Simple comme bonjour')} title={t('Opérationnel en 4 étapes simples')} description={t('Aucun matériel propriétaire coûteux. Utilisez vos appareils habituels : smartphone, tablette ou ordinateur.')} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, number, title, text }, index) => <Card key={number} className="relative overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6"><span className={`mb-5 grid h-11 w-11 place-items-center rounded-xl ${index === 3 ? 'bg-secondary text-white' : 'bg-primary text-white'}`}><Icon size={20} /></span><span className="absolute right-5 top-5 font-headline text-3xl font-bold text-primary/10">{number}</span><h3 className="font-headline text-lg font-semibold">{t(title)}</h3><p className="mt-2 text-sm leading-6 text-on-surface-variant">{t(text)}</p></Card>)}
        </div>
      </div>
    </section>
  );
}

export function FeatureShowcase() {
  const [activeRole, setActiveRole] = useState('gerant');
  const { t } = useLanguage();
  const panel = rolePanels[activeRole];
  const Icon = panel.icon;

  return (
    <section id="features" className="section-space scroll-mt-20 bg-surface">
      <div className="container-page">
        <SectionTitle eyebrow={t('Pensé pour l’hospitalité')} title={t('Pensé pour chaque membre de votre écosystème')} description={t('Des fonctionnalités qui répondent aux besoins du gérant, de l’équipe et des convives.')} />
        <div role="tablist" aria-label={t('Choisir une interface')} className="mb-7 flex flex-wrap justify-center gap-2">
          {roleTabs.map((role) => { const RoleIcon = rolePanels[role].icon; return <button key={role} type="button" role="tab" aria-selected={activeRole === role} onClick={() => setActiveRole(role)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${activeRole === role ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-surface-container text-on-surface hover:bg-surface-container-high'}`}><RoleIcon size={16} />{t(rolePanels[role].label)}</button>; })}
        </div>
        <Card role="tabpanel" className="grid overflow-hidden lg:grid-cols-[1fr_0.95fr]">
          <div className="p-6 sm:p-9 lg:p-10">
            <span className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={21} /></span>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.17em] text-primary">{t(panel.label)}</p>
            <h3 className="max-w-xl font-headline text-2xl font-semibold leading-tight sm:text-3xl">{t(panel.title)}</h3>
            <p className="mt-4 max-w-lg text-sm leading-6 text-on-surface-variant">{t(panel.text)}</p>
            <ul className="mt-6 grid gap-3">{panel.points.map((point) => <li key={point} className="flex items-center gap-2.5 text-sm font-medium"><span className="grid h-5 w-5 place-items-center rounded-full bg-secondary-container text-secondary"><Check size={12} /></span>{t(point)}</li>)}</ul>
            <LinkFeature />
          </div>
          <div className="relative min-h-[260px] overflow-hidden bg-surface-container-low lg:min-h-[380px]">
            <img key={panel.image} src={panel.image} alt={t(panel.alt)} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300" />
            <div className="absolute inset-0 bg-gradient-to-t from-on-surface/45 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/40 bg-white/90 p-4 shadow-warm backdrop-blur-md"><p className="text-xs font-semibold text-on-surface-variant">{t('Votre activité en un coup d’œil')}</p><div className="mt-3 flex items-end gap-2"><span className="font-headline text-2xl font-bold text-on-surface">+18%</span><span className="mb-1 text-xs font-semibold text-secondary">{t('de ticket moyen')}</span><BarChart3 size={21} className="ml-auto text-secondary" /></div></div>
          </div>
        </Card>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {[['Carte vivante', 'Modifiez vos menus, photos et tarifs sans réimpression.', Image], ['Zéro commission', 'Gardez le contrôle de vos ventes et de vos revenus.', CreditCard], ['Multi-établissements', 'Gérez vos enseignes depuis une seule interface.', Layers3]].map(([title, text, FeatureIcon]) => <Card key={title} className="flex gap-3 p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-container-low text-primary"><FeatureIcon size={19} /></span><span><span className="block text-sm font-bold">{t(title)}</span><span className="mt-1 block text-xs leading-5 text-on-surface-variant">{t(text)}</span></span></Card>)}
        </div>
      </div>
    </section>
  );
}

function LinkFeature() {
  const { language, t } = useLanguage();
  return <Link to="/inscription" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-primary transition-all hover:gap-3">{t('Découvrir toutes les fonctionnalités')} <Check size={16} className={language === 'ar' ? 'rotate-180' : ''} /></Link>;
}

export function InterfacePreview() {
  const { t } = useLanguage();
  const cards = [
    { label: 'Côté client', title: 'Menu Gourmand & panier', image: clientImage, icon: Smartphone, tone: 'orange', detail: 'Base crème · fior di latte · roquette', action: 'Ajouter au panier' },
    { label: 'Côté service', title: 'Tableau de bord du service', image: dashboardImage, icon: Store, tone: 'green', detail: 'Commandes reçues · tables actives', action: 'Voir les commandes' },
    { label: 'Côté cuisine', title: 'File de préparation active', image: kitchenImage, icon: ChefHat, tone: 'yellow', detail: 'Table 08 · 2 articles · à préparer', action: 'Marquer comme prête' },
  ];
  return (
    <section id="preview" className="section-space scroll-mt-20 bg-surface-container-low">
      <div className="container-page">
        <SectionTitle eyebrow={t('Un aperçu du quotidien')} title={t('Découvrez la fluidité de nos trois interfaces')} description={t('Des interfaces pensées pour être simples dès le premier regard, au comptoir comme en salle.')} />
        <div className="grid gap-4 lg:grid-cols-3">
          {cards.map(({ label, title, image, icon: Icon, detail, action, tone }) => <Card key={title} className="overflow-hidden p-3 transition-transform duration-300 hover:-translate-y-1"><div className="relative h-44 overflow-hidden rounded-xl sm:h-52"><img src={image} alt="" className="h-full w-full object-cover" /><span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-on-surface shadow-sm"><Icon size={12} />{t(label)}</span></div><div className="p-3"><h3 className="font-headline text-lg font-semibold">{t(title)}</h3><p className="mt-1 text-xs text-on-surface-variant">{t(detail)}</p><div className="mt-4 flex items-center justify-between rounded-xl bg-surface-container-low px-3 py-2.5 text-xs"><span className="font-semibold">{t(action)}</span><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${tone === 'green' ? 'bg-secondary-container text-secondary' : tone === 'yellow' ? 'bg-amber-100 text-amber-800' : 'bg-primary/10 text-primary'}`}><Check size={12} className="inline" /> {t('En direct')}</span></div></div></Card>)}
        </div>
      </div>
    </section>
  );
}
