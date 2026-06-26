import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import { severityFromValue } from '../../utils/severity.js';

const STATUS_TONE = { running: 'healthy', degraded: 'warning', stopped: 'neutral' };

export default function ServerTable({ overview, onDelete }) {
  return (
    <div className="panel overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-text-muted border-b border-border">
            <th className="px-4 py-3 font-medium">Server</th>
            <th className="px-4 py-3 font-medium">Region</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">CPU</th>
            <th className="px-4 py-3 font-medium">Memory</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium" />
          </tr>
        </thead>
        <tbody>
          {overview.map(({ server, latest }) => (
            <tr key={server._id} className="border-b border-border last:border-0 hover:bg-surface2/50">
              <td className="px-4 py-3">
                <Link to={`/servers/${server._id}`} className="text-text-primary font-medium hover:text-accent">
                  {server.name}
                </Link>
                <p className="text-xs text-text-muted font-mono">{server.instanceId}</p>
              </td>
              <td className="px-4 py-3 text-text-secondary">{server.region}</td>
              <td className="px-4 py-3 font-mono text-text-secondary">{server.instanceType}</td>
              <td className="px-4 py-3">
                <Badge tone={severityFromValue(latest?.cpu ?? 0)}>{Math.round(latest?.cpu ?? 0)}%</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge tone={severityFromValue(latest?.memory ?? 0)}>{Math.round(latest?.memory ?? 0)}%</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge tone={STATUS_TONE[server.status] || 'neutral'}>{server.status}</Badge>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onDelete?.(server._id)}
                  className="text-text-muted hover:text-critical"
                  aria-label={`Remove ${server.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
