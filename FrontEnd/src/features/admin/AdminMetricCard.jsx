import Card from '../../components/ui/Card.jsx';

export default function AdminMetricCard({
  icon: Icon,
  label,
  value,
  isLoading = false,
  unavailable = false,
  unavailableReason,
}) {
  return (
    <Card className={`p-5 ${unavailable ? 'border-dashed' : ''}`}>
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${unavailable ? 'bg-surface-container text-on-surface-variant' : 'bg-primary/10 text-primary'}`}>
        <Icon size={20} />
      </span>
      <p className="mt-5 text-sm text-on-surface-variant">{label}</p>
      <p className="mt-1 font-headline text-2xl font-semibold text-on-surface">
        {isLoading ? '…' : unavailable ? 'Indisponible' : value ?? '—'}
      </p>
      {unavailable && unavailableReason && (
        <p className="mt-1 text-xs text-on-surface-variant">{unavailableReason}</p>
      )}
    </Card>
  );
}
