import { AlertTriangle, AlertOctagon, CheckCircle2 } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';
import { formatTime } from '../../utils/severity.js';

export default function AlertItem({ alert, onResolve }) {
  const isCritical = alert.severity === 'critical';
  const isActive = alert.status === 'active';
  const Icon = isCritical ? AlertOctagon : AlertTriangle;

  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <Icon
        className={`h-4.5 w-4.5 mt-0.5 shrink-0 ${isCritical ? 'text-critical' : 'text-warning'}`}
        strokeWidth={1.75}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-text-primary">{alert.server?.name}</span>
          <Badge tone={isCritical ? 'critical' : 'warning'}>{alert.metricType.toUpperCase()}</Badge>
          {!isActive && <Badge tone="healthy">resolved</Badge>}
        </div>
        <p className="text-sm text-text-secondary mt-0.5">{alert.message}</p>
        <p className="text-xs text-text-muted mt-1">{formatTime(alert.createdAt)}</p>
      </div>
      {isActive && onResolve && (
        <Button variant="ghost" size="sm" onClick={() => onResolve(alert._id)}>
          <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
        </Button>
      )}
    </div>
  );
}
