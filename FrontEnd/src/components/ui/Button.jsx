import { Link } from 'react-router-dom';

const styles = {
  primary: 'bg-primary text-white hover:bg-primary-container shadow-sm shadow-primary/15',
  secondary: 'bg-surface-container text-on-surface hover:bg-surface-container-high',
  outline: 'border border-outline-variant bg-white text-on-surface hover:bg-surface-container-low',
  ghost: 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
  danger: 'bg-error/10 text-error hover:bg-error/15',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  to,
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50 ${styles[variant]} ${size === 'sm' ? 'px-3 py-2 text-sm' : 'px-5 py-3'} ${className}`;
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
  return <button className={classes} {...props}>{children}</button>;
}
