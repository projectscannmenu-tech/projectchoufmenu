import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import Card from './Card.jsx';

export default function StatCard({ icon: Icon, label, value, change, tone = 'orange' }) {
  const iconTones = {
    orange: 'bg-primary/10 text-primary',
    green: 'bg-secondary-container text-secondary',
    yellow: 'bg-amber-100 text-amber-800',
    blue: 'bg-blue-100 text-blue-700',
  };
  const positive = !String(change).startsWith('-');

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${iconTones[tone]}`}>
          <Icon size={20} />
        </span>
        {change && (
          <span className={`inline-flex items-center gap-1 text-xs font-semibold ${positive ? 'text-secondary' : 'text-error'}`}>
            {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {change}
          </span>
        )}
      </div>
      <p className="mt-5 text-sm text-on-surface-variant">{label}</p>
      <p className="mt-1 font-headline text-2xl font-semibold text-on-surface">{value}</p>
    </Card>
  );
}
