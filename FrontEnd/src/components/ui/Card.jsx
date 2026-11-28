export default function Card({ children, className = '', ...props }) {
  return (
    <section className={`rounded-2xl border border-outline-variant/45 bg-white shadow-card ${className}`} {...props}>
      {children}
    </section>
  );
}
