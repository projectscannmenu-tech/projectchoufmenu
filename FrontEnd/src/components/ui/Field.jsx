export default function Field({ label, className = '', ...props }) {
  return (
    <label className={`grid gap-2 text-sm font-semibold text-on-surface ${className}`}>
      {label}
      <input className="w-full rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" {...props} />
    </label>
  );
}
