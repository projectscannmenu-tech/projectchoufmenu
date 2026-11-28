import { useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';
import SectionTitle from './SectionTitle.jsx';
import { useLanguage } from '../../../i18n/LanguageContext.jsx';

const testimonials = [
  {
    quote: 'Depuis l’installation des QR codes sur nos 28 tables, le ticket moyen a grimpé de +18%. Les photos grand format des desserts font des merveilles !',
    name: 'Adel R.', role: 'Gérant de restaurant',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDj_M5KO550B-9uLcyzPcQeMc5UYKBqj8Qgo74zGxdQlibRezSuDBb2jIog8L_4UwigVzn-u_a2HylFAikCCqCr_KRfaBFCY5zoXmKho1LX3zMMSuAfZtQjWbNk_ZLPMLrhuUcHbJBrmORs61rUiqlfMQ-M2YDaWZwXJ85rLSNQHoarngVXom7Npx81fL8RPvRvmELnzc1UnZ63armckIArIE7kHJ4_kk7JIyLNMwg',
  },
  {
    quote: 'Un gain de temps inouï en terrasse l’été. Mes serveurs ne passent plus leur temps à porter des menus lourds : ils conseillent et servent avec le sourire.',
    name: 'Rania S.', role: 'Restauratrice',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAN5Aqqh7wx1amb8sVbiKcCrYd9IB2Uh5wX16aPM8GY4-jMh9RU53H7EcMwPVDo6ekd7VstIMl7Uz7Jjnwu8hj_uMtRvSuJyTbfwA1raDo8bra50yZLrp_iw-7Q7ewgbirXtV52gc1TmqFw0ZoR5crBkNF8p257iBxjTwQ_tDGUDJMUh70oXJP9BnzTlqE3P96OilSFNNTSrsdxLZ3RTqvt3D8mdZ_sZ0wV7AjH1VA',
  },
  {
    quote: 'La modification de la carte en direct est une bénédiction. Quand nous sommes à court de lait végétal, un clic depuis mon téléphone suffit !',
    name: 'Mouna B.', role: 'Gérante de café',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCcZLFV3LITWFU4Y2CUVFS8KnHvbsUW3cZW3SWaj4psbwt868C-RApGlFxo6WL60akkey-nFS466899-IV4UfrD89_sHrr481rj53ros9Y8Avofwbu_BiarR3VWWj0AZeu1k0iCxEJTjNTbep-AbYIrpCFK-uL_1UThcRV3ZQiH3WBTkOsAkzr35HvDkz0vwsPSSsVh-oTjAwSkZE7OZskIpNhFt7o7NgpMNadxKSE',
  },
];

const questions = [
  ['Le client doit-il télécharger une application mobile ?', 'Non. Le menu s’ouvre directement dans le navigateur du téléphone après le scan du QR Code.'],
  ['Faut-il créer un compte pour commander à table ?', 'Non. Vos convives parcourent le menu et passent commande sans inscription.'],
  ['Comment modifier un prix ou masquer un plat en rupture ?', 'Depuis votre espace gérant, modifiez le produit ou sa disponibilité. La carte reflète aussitôt votre mise à jour.'],
  ['Comment sont générés et imprimés les QR Codes ?', 'Chaque table possède son propre QR Code. Téléchargez le visuel puis imprimez-le ou placez-le sur un support de table.'],
  ['Quels types d’établissements peuvent utiliser ChoufMenu ?', 'Cafés, restaurants, salons de thé, bars, snacks et établissements multi-sites peuvent adapter la carte à leur activité.'],
];

export function TestimonialsSection() {
  const { t } = useLanguage();

  return (
    <section className="bg-surface-container-low py-14 sm:py-20">
      <div className="container-page">
        <SectionTitle eyebrow={t('Retours d’expérience')} title={t('Ils régalent leurs convives avec ChoufMenu')} />
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => <Card key={item.name} className="p-5"><div className="mb-4 flex gap-1 text-amber-500">{Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} fill="currentColor" />)}</div><p className="min-h-28 text-sm leading-6 text-on-surface-variant">« {t(item.quote)} »</p><div className="mt-5 flex items-center gap-3 border-t border-outline-variant/35 pt-4"><img src={item.image} alt="" className="h-10 w-10 rounded-full object-cover" /><span><span className="block text-sm font-bold">{item.name}</span><span className="text-xs text-on-surface-variant">{t(item.role)}</span></span></div></Card>)}
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ compact = false }) {
  const [openIndex, setOpenIndex] = useState(null);
  const { t } = useLanguage();

  return (
    <section id="faq" className={`scroll-mt-20 bg-surface-container-low ${compact ? 'py-12 sm:py-16' : 'py-14 sm:py-20'}`}>
      <div className="container-page max-w-4xl">
        <SectionTitle eyebrow={t('Foire aux questions')} title={t('Questions fréquentes')} description={t('Tout ce qu’il faut savoir avant de passer au menu numérique.')} />
        <div className="space-y-2.5">
          {questions.map(([question, answer], index) => <Card key={question} className="overflow-hidden"><button type="button" aria-expanded={openIndex === index} onClick={() => setOpenIndex(openIndex === index ? null : index)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start font-headline text-base font-semibold sm:px-6"><span>{t(question)}</span><ChevronDown size={18} className={`shrink-0 text-primary transition-transform duration-200 ${openIndex === index ? 'rotate-180' : ''}`} /></button><div className={`grid transition-[grid-template-rows] duration-300 ${openIndex === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}><div className="overflow-hidden"><p className="px-5 pb-5 text-sm leading-6 text-on-surface-variant sm:px-6">{t(answer)}</p></div></div></Card>)}
        </div>
      </div>
    </section>
  );
}
