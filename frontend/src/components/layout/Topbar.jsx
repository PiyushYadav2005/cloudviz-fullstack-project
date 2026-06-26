import { RefreshCw, Plus } from 'lucide-react';
import Button from '../common/Button.jsx';
import { useSocket } from '../../context/SocketContext.jsx';

export default function Topbar({ title, onRefresh, onAddServer, refreshing }) {
  const { connected } = useSocket();

  return (
    <header className="h-16 shrink-0 border-b border-border bg-surface flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <h1 className="font-display font-semibold text-lg text-text-primary">{title}</h1>
        <span className="flex items-center gap-1.5 text-xs text-text-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-healthy' : 'bg-critical'}`} />
          {connected ? 'Live' : 'Reconnecting…'}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {onRefresh && (
          <Button variant="secondary" size="sm" onClick={onRefresh} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        )}
        {onAddServer && (
          <Button size="sm" onClick={onAddServer}>
            <Plus className="h-3.5 w-3.5" /> Add server
          </Button>
        )}
      </div>
    </header>
  );
}
