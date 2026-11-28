import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import { useAuth } from './AuthContext.jsx';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    login('manager', name.trim() || email.split('@')[0] || 'Nouveau gérant');
    navigate('/gerant/dashboard', { replace: true });
  }

  return (
    <div className="animate-fade-up">
      <Link to="/" className="mb-9 inline-flex font-headline text-2xl font-bold text-primary lg:hidden">ChoufMenu<span className="text-amber-500">.</span></Link>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">14 jours pour tout essayer</p>
      <h1 className="mt-2 font-headline text-3xl font-semibold">Votre nouvelle carte commence ici</h1>
      <p className="mt-2 text-sm leading-6 text-on-surface-variant">Créez votre accès démo et découvrez votre espace gérant.</p>
      <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-secondary"><span className="inline-flex items-center gap-1"><Check size={14} />Sans carte bancaire</span><span className="inline-flex items-center gap-1"><Check size={14} />Sans engagement</span></div>
      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <Field label="Votre nom" type="text" autoComplete="name" placeholder="Ex. Amira Ben Salem" value={name} onChange={(event) => setName(event.target.value)} required />
        <Field label="E-mail professionnel" type="email" autoComplete="email" placeholder="vous@restaurant.tn" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <Field label="Mot de passe" type="password" autoComplete="new-password" placeholder="Au moins 8 caractères" required minLength={8} />
        <label className="flex items-start gap-2 text-xs leading-5 text-on-surface-variant"><input type="checkbox" required className="mt-1 accent-primary" />J’accepte les conditions d’utilisation et la politique de confidentialité.</label>
        <Button type="submit" className="w-full">Créer mon espace <ArrowRight size={16} /></Button>
      </form>
      <p className="mt-7 text-center text-sm text-on-surface-variant">Déjà inscrit ? <Link to="/connexion" className="font-bold text-primary hover:underline">Se connecter</Link></p>
    </div>
  );
}
