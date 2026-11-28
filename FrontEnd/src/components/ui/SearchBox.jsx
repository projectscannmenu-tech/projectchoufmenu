import { Search } from 'lucide-react';

export default function SearchBox({ value, onChange, placeholder = 'Rechercher…' }) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5 text-on-surface-variant focus-within:border-primary">
      <Search size={17} />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-on-surface-variant/60" />
    </label>
  );
}
