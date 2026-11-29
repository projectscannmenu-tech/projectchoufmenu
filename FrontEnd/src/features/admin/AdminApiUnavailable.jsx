import { AlertTriangle } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';

export default function AdminApiUnavailable({ title, description, endpoints }) {
  return (
    <Card className="p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-700">
          <AlertTriangle size={21} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
            Fonctionnalité temporairement indisponible
          </p>
          <h2 className="mt-1 font-headline text-lg font-semibold text-on-surface">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">{description}</p>
          {endpoints?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {endpoints.map((endpoint) => (
                <code
                  key={endpoint}
                  className="rounded-lg bg-surface-container-low px-2.5 py-1.5 text-xs text-on-surface-variant"
                >
                  {endpoint}
                </code>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
