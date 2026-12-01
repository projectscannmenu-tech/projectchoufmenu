import { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card.jsx';
import SectionTitle from './SectionTitle.jsx';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';
import { publicPlansService } from '../../../services/publicPlansService.js';

function toNumber(value) {
  const raw = typeof value === 'string'
    ? value
    : value?.$numberDecimal ?? value?.toString?.() ?? '';
  const number = Number(raw);
  return Number.isFinite(number) ? number : null;
}

function formatAmount(number) {
  return new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 3 }).format(number);
}

function periodLabel(months) {
  if (months === 1) return '/ mois';
  if (months === 12) return '/ an';
  return `/ ${months} mois`;
}

export default function PricingSection({ compact = false }) {
  const { t } = useLanguage();
  const [plans, setPlans] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  useEffect(() => {
    let cancelled = false;
    publicPlansService.list()
      .then(({ data }) => {
        if (cancelled) return;
        setPlans(Array.isArray(data) ? data : []);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => { cancelled = true; };
  }, []);

  // Pas de champ "populaire" en base : on met en avant l'offre du milieu s'il y en a 3 ou plus.
  const featuredIndex = plans.length >= 3 ? Math.floor(plans.length / 2) : -1;

  return (
    <section id="pricing" className={`scroll-mt-20 bg-surface ${compact ? 'py-12 sm:py-16' : 'section-space'}`}>
      <div className="container-page">
        <SectionTitle
          eyebrow={t('Transparence totale')}
          title={t('Des formules adaptées à chaque établissement')}
          description={t('Aucun frais d’installation. 0% de commission sur vos commandes. Changez d’offre à tout moment.')}
        />

        {status === 'loading' && (
          <p role="status" className="py-10 text-center text-sm text-on-surface-variant">{t('Chargement des offres…')}</p>
        )}
        {status === 'error' && (
          <p role="alert" className="py-10 text-center text-sm text-on-surface-variant">{t('Les offres ne sont pas disponibles pour le moment. Réessayez plus tard.')}</p>
        )}
        {status === 'ready' && plans.length === 0 && (
          <p className="py-10 text-center text-sm text-on-surface-variant">{t('Aucune offre n’est disponible pour le moment.')}</p>
        )}

        {status === 'ready' && plans.length > 0 && (
          <div className="mx-auto grid max-w-6xl items-stretch justify-center gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
            {plans.map((plan, index) => {
              const id = plan.id ?? plan._id;
              const price = toNumber(plan.price);
              const months = Number(plan.durationInMonths) || 1;
              const featured = index === featuredIndex;
              return (
                <Card key={id} className={`relative flex flex-col p-5 sm:p-6 ${featured ? 'border-primary/35 shadow-warm lg:-translate-y-2' : ''}`}>
                  {featured && (
                    <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      <Sparkles size={12} />{t('Le plus populaire')}
                    </span>
                  )}
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-on-surface-variant">{plan.name}</p>
                  <p className="mt-3 font-headline text-[42px] font-bold leading-none text-on-surface">
                    {price == null ? '—' : formatAmount(price)}
                    <span className="ml-1 text-base font-semibold">DT</span>
                    <span className="ml-1 text-xs font-medium text-on-surface-variant">{periodLabel(months)}</span>
                  </p>
                  {price != null && months > 1 && (
                    <p className="mt-1 text-xs text-on-surface-variant">≈ {formatAmount(price / months)} DT / mois</p>
                  )}
                  <p className="mt-3 min-h-12 text-sm leading-5 text-on-surface-variant">{plan.description}</p>
                  <ul className="mt-5 flex-1 space-y-3 border-t border-outline-variant/35 pt-5">
                    {(plan.features || []).map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <Check size={16} className="mt-0.5 shrink-0 text-secondary" />{feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/inscription"
                    className={`mt-7 inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 ${featured ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-container' : 'bg-surface-container-low text-on-surface hover:bg-surface-container'}`}
                  >
                    {t('Démarrer l’essai gratuit')}
                  </Link>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}