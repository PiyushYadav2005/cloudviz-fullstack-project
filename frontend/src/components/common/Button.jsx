export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-5 py-2.5 text-sm' };
  const variants = {
    primary: 'bg-accent text-bg hover:bg-accent/90',
    secondary: 'bg-surface2 text-text-primary border border-border hover:bg-border',
    ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface2',
    danger: 'bg-critical/15 text-critical border border-critical/30 hover:bg-critical/25',
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
