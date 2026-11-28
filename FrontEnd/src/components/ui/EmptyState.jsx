import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Aucun résultat', description = 'Essayez de modifier votre recherche.' }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-surface-container text-primary"><Inbox size={22} /></span>
      <p className="font-semibold text-on-surface">{title}</p>
      <p className="mt-1 text-sm text-on-surface-variant">{description}</p>
    </div>
  );
}
