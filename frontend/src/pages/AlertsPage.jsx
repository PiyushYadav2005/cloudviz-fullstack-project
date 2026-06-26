import { useState } from 'react';
import Topbar from '../components/layout/Topbar.jsx';
import AlertFeed from '../components/alerts/AlertFeed.jsx';
import Button from '../components/common/Button.jsx';
import { useAlerts } from '../hooks/useAlerts.js';

const FILTERS = [
  { value: 'active', label: 'Active' },
  { value: 'resolved', label: 'Resolved' },
  { value: '', label: 'All' },
];

export default function AlertsPage() {
  const [status, setStatus] = useState('active');
  const { alerts, loading, resolve } = useAlerts({ status, limit: 100 });

  return (
    <>
      <Topbar title="Alerts" />
      <main className="flex-1 overflow-y-auto p-6 space-y-4">
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={status === f.value ? 'primary' : 'secondary'}
              onClick={() => setStatus(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
        <AlertFeed alerts={alerts} loading={loading} onResolve={resolve} title="Threshold alerts" />
      </main>
    </>
  );
}
