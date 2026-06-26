import { BellOff } from 'lucide-react';
import AlertItem from './AlertItem.jsx';
import Loader from '../common/Loader.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function AlertFeed({ alerts, loading, onResolve, title = 'Recent alerts' }) {
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display font-medium text-text-primary">{title}</h3>
        {alerts?.length > 0 && (
          <span className="text-xs text-text-muted">
            {alerts.filter((a) => a.status === 'active').length} active
          </span>
        )}
      </div>
      {loading ? (
        <Loader label="Checking thresholds…" />
      ) : alerts.length === 0 ? (
        <EmptyState icon={BellOff} title="No alerts" description="Every monitored server is within its configured thresholds." />
      ) : (
        <div className="max-h-[420px] overflow-y-auto -mr-2 pr-2">
          {alerts.map((alert) => (
            <AlertItem key={alert._id} alert={alert} onResolve={onResolve} />
          ))}
        </div>
      )}
    </div>
  );
}
