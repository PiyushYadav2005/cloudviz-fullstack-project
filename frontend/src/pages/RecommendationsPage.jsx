import { useState } from 'react';
import Topbar from '../components/layout/Topbar.jsx';
import RecommendationPanel from '../components/recommendations/RecommendationPanel.jsx';
import Button from '../components/common/Button.jsx';
import { useRecommendations } from '../hooks/useRecommendations.js';

const FILTERS = [
  { value: 'open', label: 'Open' },
  { value: 'applied', label: 'Applied' },
  { value: 'dismissed', label: 'Dismissed' },
];

export default function RecommendationsPage() {
  const [status, setStatus] = useState('open');
  const { recommendations, loading, updateStatus } = useRecommendations({ status });

  return (
    <>
      <Topbar title="Cost Optimization" />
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
        <RecommendationPanel
          recommendations={recommendations}
          loading={loading}
          onUpdateStatus={status === 'open' ? updateStatus : undefined}
        />
      </main>
    </>
  );
}
