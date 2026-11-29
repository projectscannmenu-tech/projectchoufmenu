import { useMemo } from 'react';
import Card from '../../components/ui/Card.jsx';

const seriesDefinitions = [
  { key: 'managers', label: 'Gérants', color: 'bg-primary' },
  { key: 'establishments', label: 'Établissements', color: 'bg-secondary' },
  { key: 'subscriptions', label: 'Demandes d’abonnement', color: 'bg-amber-500' },
];

function periodKey(date, period) {
  const year = date.getUTCFullYear();
  return period === 'year'
    ? String(year)
    : `${year}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function periodLabel(date, period) {
  return period === 'year'
    ? String(date.getUTCFullYear())
    : new Intl.DateTimeFormat('fr-FR', {
      month: 'short',
      year: '2-digit',
      timeZone: 'UTC',
    }).format(date);
}

function indexedCounts(entries = []) {
  return new Map(entries.map((entry) => [entry._id, entry.count]));
}

export default function AdminManagerGrowthChart({ data, period }) {
  const points = useMemo(() => {
    const now = new Date();
    const length = period === 'year' ? 5 : 12;
    const first = period === 'year'
      ? new Date(Date.UTC(now.getUTCFullYear() - length + 1, 0, 1))
      : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - length + 1, 1));
    const managers = indexedCounts(data?.managerRegistrations);
    const establishments = indexedCounts(data?.establishmentRegistrations);
    const subscriptions = indexedCounts(data?.subscriptionRequests);

    return Array.from({ length }, (_, index) => {
      const date = period === 'year'
        ? new Date(Date.UTC(first.getUTCFullYear() + index, 0, 1))
        : new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + index, 1));
      const key = periodKey(date, period);
      return {
        key,
        label: periodLabel(date, period),
        managers: managers.get(key) ?? 0,
        establishments: establishments.get(key) ?? 0,
        subscriptions: subscriptions.get(key) ?? 0,
      };
    });
  }, [data, period]);

  const maxValue = Math.max(
    1,
    ...points.flatMap((point) => seriesDefinitions.map(({ key }) => point[key])),
  );
  const total = points.reduce(
    (sum, point) => sum + point.managers + point.establishments + point.subscriptions,
    0,
  );

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-headline text-lg font-semibold">Évolution de la plateforme</h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            {period === 'year' ? 'Par année' : 'Par mois'} · données agrégées par le Backend
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {seriesDefinitions.map((series) => (
            <span key={series.key} className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
              <span className={`h-2.5 w-2.5 rounded-sm ${series.color}`} />
              {series.label}
            </span>
          ))}
        </div>
      </div>
      {total === 0
        ? <p role="status" className="py-12 text-center text-sm text-on-surface-variant">Aucune activité enregistrée pour cette période.</p>
        : (
          <div className="mt-6 grid h-64 grid-cols-6 items-end gap-2 border-b border-l border-outline-variant/50 px-2 sm:grid-cols-12 sm:gap-3">
            {points.map((point) => (
              <div key={point.key} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                <div className="flex h-48 w-full items-end justify-center gap-0.5">
                  {seriesDefinitions.map((series) => (
                    <div
                      key={series.key}
                      title={`${series.label}: ${point[series.key]}`}
                      className={`w-2/5 max-w-4 rounded-t-sm ${series.color}`}
                      style={{
                        height: point[series.key] === 0
                          ? '0%'
                          : `${Math.max(3, (point[series.key] / maxValue) * 100)}%`,
                      }}
                    />
                  ))}
                </div>
                <span className="truncate text-[10px] capitalize text-on-surface-variant">{point.label}</span>
              </div>
            ))}
          </div>
        )}
    </Card>
  );
}
