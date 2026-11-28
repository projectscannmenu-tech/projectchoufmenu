const tones = {
  green: 'bg-secondary-container text-secondary',
  orange: 'bg-primary/10 text-primary',
  yellow: 'bg-amber-100 text-amber-800',
  gray: 'bg-surface-container text-on-surface-variant',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-blue-100 text-blue-700',
};

export default function Badge({ children, tone = 'gray', className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
