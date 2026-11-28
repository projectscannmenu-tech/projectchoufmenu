import { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import { useAuth } from './AuthContext.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const demoRoles = [
  { id: 'manager', label: 'Gérant', destination: '/gerant/dashboard' },
  { id: 'server', label: 'Serveur', destination: '/serveur/dashboard' },
  { id: 'admin', label: 'Admin', destination: '/admin/dashboard' },
];

export default function LoginPage() {
  const [role, setRole] = useState('manager');
  const [email, setEmail] = useState('');
  const { login } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    login(role, email.trim() ? email.split('@')[0] : 'Compte démo');
    navigate(demoRoles.find((item) => item.id === role).destination, { replace: true });
  }

  return (
    <div className="animate-fade-up">
      <Link to="/" className="mb-9 inline-flex font-headline text-2xl font-bold text-primary lg:hidden">ChoufMenu<span className="text-amber-500">.</span></Link>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{t('Bon retour parmi nous')}</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">{t('Connectez-vous')}</h1>
      <p className="mt-2 text-sm leading-6 text-on-surface-variant">{t('Retrouvez votre équipe, votre carte et vos commandes.')}</p>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <Field label={t('Adresse e-mail')} type="email" autoComplete="email" placeholder={t('vous@restaurant.tn')} value={email} onChange={(event) => setEmail(event.target.value)} required />
        <Field label={t('Mot de passe')} type="password" autoComplete="current-password" placeholder={t('Votre mot de passe')} required minLength={4} />
        <div className="flex items-center justify-between text-xs"><label className="flex items-center gap-2 text-on-surface-variant"><input type="checkbox" className="accent-primary" />{t('Se souvenir de moi')}</label><a href="mailto:bonjour@choufmenu.tn" className="font-semibold text-primary">{t('Mot de passe oublié ?')}</a></div>
        <Button type="submit" className="w-full">{t('Se connecter')} <ArrowRight size={16} className={language === 'ar' ? 'rotate-180' : ''} /></Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-on-surface-variant"><span className="h-px flex-1 bg-outline-variant/50" />{t('Mode démonstration')}<span className="h-px flex-1 bg-outline-variant/50" /></div>
      <div className="grid grid-cols-3 gap-2">
        {demoRoles.map((item) => <button key={item.id} type="button" onClick={() => setRole(item.id)} className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${role === item.id ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low'}`}>{t(item.label)}</button>)}
      </div>
      <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-on-surface-variant"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-secondary" />{t('Connexion fictive uniquement : aucune donnée n’est envoyée à un serveur.')}</p>
      <p className="mt-7 text-center text-sm text-on-surface-variant">{t('Vous n’avez pas de compte ?')} <Link to="/inscription" className="font-bold text-primary hover:underline">{t('Créer un compte')}</Link></p>
    </div>
  );
}
