import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button.jsx';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5 text-center">
      <div><p className="font-headline text-7xl font-bold text-primary">404</p><h1 className="mt-3 font-headline text-2xl font-semibold">Cette page n’existe pas</h1><p className="mt-2 text-on-surface-variant">Revenons à une table connue.</p><Button to="/" className="mt-6"><ArrowLeft size={17} />Retour à l’accueil</Button></div>
    </main>
  );
}
