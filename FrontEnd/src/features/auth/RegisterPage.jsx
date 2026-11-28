import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

function getRegistrationError(error, t) {
  if (error.status === 409) {
    return t('Un compte existe déjà avec cette adresse e-mail.');
  }
  if (error.status >= 500) {
    return t('Le serveur ne peut pas traiter la demande pour le moment.');
  }
  if (error.status === undefined) {
    return t('Impossible de contacter le serveur. Vérifiez que l’API est démarrée.');
  }
  return t('Vérifiez les informations saisies puis réessayez.');
}

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [registrationSubmitted, setRegistrationSubmitted] = useState(false);
  const { language, t } = useLanguage();

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: { fullName: name.trim(), email: email.trim(), password },
      });
      setRegistrationSubmitted(true);
    } catch (error) {
      setFormError(getRegistrationError(error, t));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (registrationSubmitted) {
    return (
      <div className="animate-fade-up" role="status">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary-container text-secondary"><Check size={22} /></span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-secondary">{t('Demande d’inscription envoyée')}</p>
        <h1 className="mt-2 font-headline text-3xl font-semibold">{t('Demande d’inscription envoyée')}</h1>
        <p className="mt-3 text-sm leading-6 text-on-surface-variant">{t('Votre demande a été enregistrée. Un administrateur doit activer votre compte avant que vous puissiez vous connecter.')}</p>
        <Link to="/connexion" className="mt-7 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
          {t('Retour à la connexion')} <ArrowRight size={16} className={language === 'ar' ? 'rotate-180' : ''} />
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <Link to="/" className="mb-9 inline-flex font-headline text-2xl font-bold text-primary lg:hidden">ChoufMenu<span className="text-amber-500">.</span></Link>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{t('14 jours pour tout essayer')}</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">{t('Votre nouvelle carte commence ici')}</h1>
      <p className="mt-2 text-sm leading-6 text-on-surface-variant">{t('Créez votre compte et découvrez votre espace gérant.')}</p>
      <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-secondary">
        <span className="inline-flex items-center gap-1"><Check size={14} />{t('Sans carte bancaire')}</span>
        <span className="inline-flex items-center gap-1"><Check size={14} />{t('Sans engagement')}</span>
      </div>
      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <Field label={t('Votre nom')} type="text" autoComplete="name" placeholder={t('Ex. Amira Ben Salem')} value={name} onChange={(event) => setName(event.target.value)} required maxLength={120} />
        <Field label={t('E-mail professionnel')} type="email" autoComplete="email" placeholder={t('vous@restaurant.tn')} value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} />
        <Field label={t('Mot de passe')} type="password" autoComplete="new-password" placeholder={t('Au moins 8 caractères')} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} maxLength={128} />
        <label className="flex items-start gap-2 text-xs leading-5 text-on-surface-variant">
          <input type="checkbox" required className="mt-1 accent-primary" />
          {t('J’accepte les conditions d’utilisation et la politique de confidentialité.')}
        </label>
        {formError && <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{formError}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t('Inscription…') : t('Créer mon espace')}
          {!isSubmitting && <ArrowRight size={16} className={language === 'ar' ? 'rotate-180' : ''} />}
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-on-surface-variant">
        {t('Déjà inscrit ?')} <Link to="/connexion" className="font-bold text-primary hover:underline">{t('Se connecter')}</Link>
      </p>
    </div>
  );
}
