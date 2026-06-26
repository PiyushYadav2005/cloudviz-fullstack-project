import { TrendingDown, TrendingUp, CheckCircle2, ArrowRight, X } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';

const TYPE_META = {
  downsize: { tone: 'warning', icon: TrendingDown, label: 'Downsize', iconColor: 'text-warning' },
  terminate_idle: { tone: 'critical', icon: TrendingDown, label: 'Idle', iconColor: 'text-critical' },
  scale_up: { tone: 'info', icon: TrendingUp, label: 'Scale up', iconColor: 'text-info' },
  right_sized: { tone: 'healthy', icon: CheckCircle2, label: 'Right-sized', iconColor: 'text-healthy' },
};

export default function RecommendationCard({ recommendation, onUpdateStatus }) {
  const meta = TYPE_META[recommendation.type] || TYPE_META.right_sized;
  const Icon = meta.icon;

  return (
    <div className="panel p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${meta.iconColor}`} strokeWidth={1.75} />
          <span className="font-display font-medium text-text-primary">{recommendation.server?.name}</span>
        </div>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>

      <p className="text-sm text-text-secondary">{recommendation.reason}</p>

      <div className="grid grid-cols-2 gap-3 text-xs text-text-muted border-t border-border pt-3">
        <div>
          <p className="text-text-secondary mb-0.5">Avg CPU / Mem</p>
          <p className="metric-num text-text-primary">
            {recommendation.avgCpu}% / {recommendation.avgMemory}%
          </p>
        </div>
        {recommendation.suggestedInstanceType && (
          <div>
            <p className="text-text-secondary mb-0.5">Suggested type</p>
            <p className="metric-num text-text-primary flex items-center gap-1">
              {recommendation.server?.instanceType}
              <ArrowRight className="h-3 w-3" />
              {recommendation.suggestedInstanceType}
            </p>
          </div>
        )}
        {recommendation.estimatedMonthlySavings > 0 && (
          <div>
            <p className="text-text-secondary mb-0.5">Est. monthly savings</p>
            <p className="metric-num text-healthy">${recommendation.estimatedMonthlySavings}</p>
          </div>
        )}
      </div>

      {recommendation.type !== 'right_sized' && onUpdateStatus && (
        <div className="flex items-center gap-2 pt-1">
          <Button size="sm" variant="primary" onClick={() => onUpdateStatus(recommendation._id, 'applied')}>
            <CheckCircle2 className="h-3.5 w-3.5" /> Mark applied
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onUpdateStatus(recommendation._id, 'dismissed')}>
            <X className="h-3.5 w-3.5" /> Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
