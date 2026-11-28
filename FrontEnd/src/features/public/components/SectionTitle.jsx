export default function SectionTitle({ eyebrow, title, description, light = false }) {
  return (
    <div className="mx-auto mb-10 max-w-3xl text-center">
      {eyebrow && <p className={`mb-3 text-xs font-bold uppercase tracking-[0.2em] ${light ? 'text-amber-100' : 'text-primary'}`}>{eyebrow}</p>}
      <h2 className={`font-headline text-3xl font-semibold leading-tight tracking-tight sm:text-4xl ${light ? 'text-white' : 'text-on-surface'}`}>{title}</h2>
      {description && <p className={`mx-auto mt-3 max-w-2xl text-sm leading-6 sm:text-base ${light ? 'text-white/75' : 'text-on-surface-variant'}`}>{description}</p>}
    </div>
  );
}
