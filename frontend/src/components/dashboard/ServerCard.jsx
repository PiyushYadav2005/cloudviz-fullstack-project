import { Link } from 'react-router-dom';
import GaugeRing from './GaugeRing.jsx';
import Badge from '../common/Badge.jsx';
import { severityFromValue } from '../../utils/severity.js';

const STATUS_TONE = { running: 'healthy', degraded: 'warning', stopped: 'neutral' };

export default function ServerCard({ server, latest }) {
  const cpu = latest?.cpu ?? 0;
  const memory = latest?.memory ?? 0;
  const storage = latest?.storage ?? 0;
  const network = latest?.network ?? 0;

  const overallSeverity = [cpu, memory].some((v) => severityFromValue(v) === 'critical')
    ? 'critical'
    : [cpu, memory].some((v) => severityFromValue(v) === 'warning')
    ? 'warning'
    : 'healthy';

  const pulseColor = { healthy: 'bg-healthy', warning: 'bg-warning', critical: 'bg-critical' }[
    overallSeverity
  ];

  return (
    <Link
      to={`/servers/${server._id}`}
      className="panel p-5 flex flex-col gap-4 hover:border-accent/40 transition-colors group"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className={`relative flex h-2 w-2 rounded-full ${pulseColor}`}>
              {overallSeverity !== 'healthy' && (
                <span className={`absolute inline-flex h-full w-full rounded-full ${pulseColor} opacity-60 animate-pulse_slow`} />
              )}
            </span>
            <h3 className="font-display font-medium text-text-primary group-hover:text-accent transition-colors">
              {server.name}
            </h3>
          </div>
          <p className="text-xs text-text-muted mt-1 font-mono">{server.instanceId}</p>
        </div>
        <Badge tone={STATUS_TONE[server.status] || 'neutral'}>{server.status}</Badge>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <GaugeRing label="CPU" value={cpu} size={68} strokeWidth={6} />
        <GaugeRing label="Mem" value={memory} size={68} strokeWidth={6} />
        <GaugeRing label="Disk" value={storage} size={68} strokeWidth={6} />
        <GaugeRing label="Net" value={network} size={68} strokeWidth={6} />
      </div>

      <div className="flex items-center justify-between text-xs text-text-muted pt-2 border-t border-border">
        <span>{server.region}</span>
        <span className="font-mono">{server.instanceType}</span>
      </div>
    </Link>
  );
}
