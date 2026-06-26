import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Topbar from '../components/layout/Topbar.jsx';
import GaugeRing from '../components/dashboard/GaugeRing.jsx';
import MultiMetricChart from '../components/charts/MultiMetricChart.jsx';
import RecommendationPanel from '../components/recommendations/RecommendationPanel.jsx';
import Loader from '../components/common/Loader.jsx';
import Button from '../components/common/Button.jsx';
import { useServerMetrics } from '../hooks/useServerMetrics.js';
import { useRecommendations } from '../hooks/useRecommendations.js';
import { metricsApi } from '../api/metricsApi';

const RANGES = [
  { value: '1h', label: '1H' },
  { value: '24h', label: '24H' },
  { value: '7d', label: '7D' },
];

export default function ServerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [range, setRange] = useState('1h');
  const { history, loading, reload } = useServerMetrics(id, range);
  const { recommendations, updateStatus } = useRecommendations({ serverId: id, status: 'open' });
  const [refreshing, setRefreshing] = useState(false);

  const latest = history[history.length - 1];

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await metricsApi.refreshOne(id);
      await reload();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <>
      <Topbar title="Server Detail" onRefresh={handleRefresh} refreshing={refreshing} />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/servers')}>
          <ArrowLeft className="h-3.5 w-3.5" /> Back to servers
        </Button>

        {loading && history.length === 0 ? (
          <Loader label="Loading server telemetry…" />
        ) : (
          <>
            <div className="panel p-6 flex flex-wrap items-center gap-8">
              <GaugeRing label="CPU" value={latest?.cpu ?? 0} size={100} />
              <GaugeRing label="Memory" value={latest?.memory ?? 0} size={100} />
              <GaugeRing label="Storage" value={latest?.storage ?? 0} size={100} />
              <GaugeRing label="Network" value={latest?.network ?? 0} size={100} />
            </div>

            <div className="panel p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-medium">Usage over time</h3>
                <div className="flex gap-1 bg-surface2 rounded-lg p-1">
                  {RANGES.map((r) => (
                    <button
                      key={r.value}
                      onClick={() => setRange(r.value)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                        range === r.value ? 'bg-accent text-bg' : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
              <MultiMetricChart data={history} />
            </div>

            <div>
              <h3 className="font-display font-medium mb-3">Cost optimization</h3>
              <RecommendationPanel recommendations={recommendations} loading={false} onUpdateStatus={updateStatus} />
            </div>
          </>
        )}
      </main>
    </>
  );
}
