import { Server as ServerIcon, AlertTriangle, Gauge, TrendingDown } from 'lucide-react';
import StatCard from './StatCard.jsx';
import { severityFromValue } from '../../utils/severity.js';

export default function OverviewSummary({ overview, openAlertCount, openRecommendationCount }) {
  const total = overview.length;
  const avgCpu = total
    ? Math.round(overview.reduce((sum, o) => sum + (o.latest?.cpu ?? 0), 0) / total)
    : 0;
  const breaching = overview.filter(
    (o) => severityFromValue(o.latest?.cpu ?? 0) !== 'healthy' || severityFromValue(o.latest?.memory ?? 0) !== 'healthy'
  ).length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <StatCard icon={ServerIcon} label="Servers monitored" value={total} />
      <StatCard icon={Gauge} label="Fleet avg CPU" value={`${avgCpu}%`} tone={severityFromValue(avgCpu)} />
      <StatCard
        icon={AlertTriangle}
        label="Active alerts"
        value={openAlertCount}
        tone={openAlertCount > 0 ? 'critical' : 'healthy'}
      />
      <StatCard
        icon={TrendingDown}
        label="Open recommendations"
        value={openRecommendationCount}
        tone={openRecommendationCount > 0 ? 'warning' : 'default'}
      />
    </div>
  );
}
