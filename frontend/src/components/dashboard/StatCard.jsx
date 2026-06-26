export default function StatCard({ icon: Icon, label, value, tone = 'default' }) {
  const toneColor = {
    default: 'text-text-primary',
    critical: 'text-critical',
    warning: 'text-warning',
    healthy: 'text-healthy',
  }[tone];

  return (
    <div className="panel p-4 flex items-center gap-3">
      {Icon && (
        <div className="h-9 w-9 rounded-lg bg-surface2 flex items-center justify-center shrink-0">
          <Icon className={`h-4.5 w-4.5 ${toneColor}`} strokeWidth={1.75} />
        </div>
      )}
      <div>
        <p className={`metric-num text-xl font-semibold ${toneColor}`}>{value}</p>
        <p className="text-xs text-text-secondary">{label}</p>
      </div>
    </div>
  );
}
