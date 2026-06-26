const STYLES = {
  healthy: 'bg-healthy/15 text-healthy border-healthy/30',
  warning: 'bg-warning/15 text-warning border-warning/30',
  critical: 'bg-critical/15 text-critical border-critical/30',
  info: 'bg-info/15 text-info border-info/30',
  neutral: 'bg-surface2 text-text-secondary border-border',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
