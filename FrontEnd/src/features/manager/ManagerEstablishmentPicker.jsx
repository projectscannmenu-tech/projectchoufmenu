export default function ManagerEstablishmentPicker({
  establishments,
  selectedId,
  onChange,
  isLoading,
}) {
  if (!isLoading && establishments.length <= 1) {
    return establishments[0]
      ? (
        <p className="text-sm text-on-surface-variant">
          Établissement : <span className="font-semibold text-on-surface">{establishments[0].name}</span>
        </p>
      )
      : null;
  }

  return (
    <label className="grid max-w-xl gap-2 text-sm font-semibold text-on-surface">
      Établissement
      <select
        value={selectedId}
        onChange={(event) => onChange(event.target.value)}
        disabled={isLoading || establishments.length === 0}
        className="w-full rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
      >
        {isLoading && <option value="">Chargement…</option>}
        {!isLoading && establishments.length === 0 && (
          <option value="">Aucun établissement disponible</option>
        )}
        {establishments.map((establishment) => (
          <option key={establishment.id} value={establishment.id}>
            {establishment.name || establishment.id}
          </option>
        ))}
      </select>
    </label>
  );
}
