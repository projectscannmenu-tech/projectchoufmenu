import { useState } from 'react';
import { Check, Minus, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card.jsx';
import SectionTitle from './SectionTitle.jsx';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';

const plans = [
  {
    name: 'Essentiel', monthly: 29, yearly: 23, description: 'Idéal pour les salons de thé, bars à cocktails et petits snacks.',
    features: ['Jusqu’à 15 tables actives', 'Menu digital photos illimité', 'Générateur de QR Codes PDF', 'Filtres allergènes & multilingue'],
    unavailable: ['Commandes en direct cuisine (KDS)'],
    cta: 'Démarrer l’essai gratuit',
  },
  {
    name: 'Pro', monthly: 59, yearly: 47, description: 'Pour les brasseries, restaurants traditionnels et pizzerias à fort débit.',
    features: ['Nombre de tables illimité', 'Prise de commande à table en direct', 'Kitchen Display System (KDS écran cuisine)', 'Statistiques avancées & export comptable', 'Support prioritaire 7j/7'],
    cta: 'Commencer mes 14 jours gratuits',
    featured: true,
  },
  {
    name: 'Premium Franchise', monthly: 99, yearly: 79, suffix: '/ site', description: 'Pour les groupes de restauration, franchises et chaînes hôtelières.',
    features: ['Toutes les fonctionnalités Pro incluses', 'Gestion multi-établissements centralisée', 'Intégration caisse enregistreuse POS (API)', 'Accompagnement dédié & formation sur site'],
    cta: 'Parler à un conseiller',
  },
];

export default function PricingSection({ compact = false }) {
  const [billing, setBilling] = useState('monthly');
  const { t } = useLanguage();

  return (
    <section id="pricing" className={`scroll-mt-20 bg-surface ${compact ? 'py-12 sm:py-16' : 'section-space'}`}>
      <div className="container-page">
        <SectionTitle eyebrow={t('Transparence totale')} title={t('Des formules adaptées à chaque établissement')} description={t('Aucun frais d’installation. 0% de commission sur vos commandes. Changez d’offre à tout moment.')} />
        <div className="mx-auto mb-8 flex w-fit items-center gap-1 rounded-xl bg-surface-container-low p-1">
          <button type="button" onClick={() => setBilling('monthly')} aria-pressed={billing === 'monthly'} className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${billing === 'monthly' ? 'bg-white text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>{t('Mensuel')}</button>
          <button type="button" onClick={() => setBilling('yearly')} aria-pressed={billing === 'yearly'} className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${billing === 'yearly' ? 'bg-white text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>{t('Annuel')} <span className="ml-1 text-secondary">−20%</span></button>
        </div>
        <div className="grid items-stretch gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.name} className={`relative flex flex-col p-5 sm:p-6 ${plan.featured ? 'border-primary/35 shadow-warm lg:-translate-y-2' : ''}`}>
              {plan.featured && <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white"><Sparkles size={12} />{t('Le plus populaire')}</span>}
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-on-surface-variant">{t(plan.name)}</p>
              <p className="mt-3 font-headline text-[42px] font-bold leading-none text-on-surface">{billing === 'monthly' ? plan.monthly : plan.yearly}<span className="ml-1 text-base font-semibold">€</span><span className="ml-1 text-xs font-medium text-on-surface-variant">{t('/ mois {suffix}', { suffix: plan.suffix ? t(plan.suffix) : '' })}</span></p>
              <p className="mt-3 min-h-12 text-sm leading-5 text-on-surface-variant">{t(plan.description)}</p>
              <ul className="mt-5 flex-1 space-y-3 border-t border-outline-variant/35 pt-5">
                {plan.features.map((feature) => <li key={feature} className="flex items-start gap-2.5 text-sm"><Check size={16} className="mt-0.5 shrink-0 text-secondary" />{t(feature)}</li>)}
                {plan.unavailable?.map((feature) => <li key={feature} className="flex items-start gap-2.5 text-sm text-on-surface-variant/60"><Minus size={16} className="mt-0.5 shrink-0" />{t(feature)}</li>)}
              </ul>
              <Link to="/inscription" className={`mt-7 inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 ${plan.featured ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-container' : 'bg-surface-container-low text-on-surface hover:bg-surface-container'}`}>{t(plan.cta)}</Link>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-on-surface-variant">{t('Les prix de cette maquette sont ceux de la référence graphique. La devise et les offres définitives restent à confirmer.')}</p>
      </div>
    </section>
  );
}
