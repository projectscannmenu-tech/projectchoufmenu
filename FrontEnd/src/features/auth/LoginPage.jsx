import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { useAuth } from './AuthContext.jsx';

const roleDestinations = {
  manager: { base: '/gerant/', home: '/gerant/dashboard' },
  server: { base: '/serveur/', home: '/serveur/dashboard' },
  admin: { base: '/admin/', home: '/admin/dashboard' },
};

function getLoginError(error, t) {
  if (error.status === 401) {
    return t('Adresse e-mail ou mot de passe invalide, ou compte non activé.');
  }
  if (error.status >= 500) {
    return t('Le serveur ne peut pas traiter la demande pour le moment.');
  }
  if (error.status === undefined) {
    return t('Impossible de contacter le serveur. Vérifiez que l’API est démarrée.');
  }
  return t('Vérifiez les informations saisies puis réessayez.');
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const { login, sessionError } = useAuth();
  const { language, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const user = await login(email.trim(), password, rememberMe);
      const destination = roleDestinations[user.role];
      const requestedPath = location.state?.from?.pathname;
      navigate(
        requestedPath?.startsWith(destination.base) ? requestedPath : destination.home,
        { replace: true },
      );
    } catch (error) {
      setFormError(getLoginError(error, t));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="animate-fade-up">
      <Link to="/" className="mb-9 inline-flex font-headline text-2xl font-bold text-primary lg:hidden">ChoufMenu<span className="text-amber-500">.</span></Link>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{t('Bon retour parmi nous')}</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">{t('Connectez-vous')}</h1>
      <p className="mt-2 text-sm leading-6 text-on-surface-variant">{t('Retrouvez votre équipe, votre carte et vos commandes.')}</p>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <Field label={t('Adresse e-mail')} type="email" autoComplete="email" placeholder={t('vous@restaurant.tn')} value={email} onChange={(event) => setEmail(event.target.value)} required />
        <Field label={t('Mot de passe')} type="password" autoComplete="current-password" placeholder={t('Votre mot de passe')} value={password} onChange={(event) => setPassword(event.target.value)} required />
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-on-surface-variant">
            <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="accent-primary" />
            {t('Se souvenir de moi')}
          </label>
          <a href="mailto:bonjour@choufmenu.tn" className="font-semibold text-primary">{t('Mot de passe oublié ?')}</a>
        </div>
        {(formError || (sessionError && !formError)) && (
          <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">
            {formError || t('Impossible de contacter le serveur. Vérifiez que l’API est démarrée.')}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t('Connexion…') : t('Se connecter')}
          {!isSubmitting && <ArrowRight size={16} className={language === 'ar' ? 'rotate-180' : ''} />}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-on-surface-variant">
        {t('Vous n’avez pas de compte ?')} <Link to="/inscription" className="font-bold text-primary hover:underline">{t('Créer un compte')}</Link>
      </p>
    </div>
  );
}
