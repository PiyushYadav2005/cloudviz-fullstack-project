import { useState } from 'react';
import Topbar from '../components/layout/Topbar.jsx';
import OverviewSummary from '../components/dashboard/OverviewSummary.jsx';
import ServerGrid from '../components/dashboard/ServerGrid.jsx';
import AlertFeed from '../components/alerts/AlertFeed.jsx';
import AddServerModal from '../components/servers/AddServerModal.jsx';
import { useFleetOverview } from '../hooks/useFleetOverview.js';
import { useAlerts } from '../hooks/useAlerts.js';
import { useRecommendations } from '../hooks/useRecommendations.js';
import { serverApi } from '../api/serverApi';
import { metricsApi } from '../api/metricsApi';

export default function DashboardPage() {
  const { overview, loading, reload } = useFleetOverview();
  const { alerts, loading: alertsLoading, resolve } = useAlerts({ status: 'active', limit: 8 });
  const { recommendations } = useRecommendations({ status: 'open' });
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await metricsApi.refreshAll();
      await reload();
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateServer = async (payload) => {
    await serverApi.create(payload);
    await reload();
  };

  return (
    <>
      <Topbar
        title="Fleet Overview"
        onRefresh={handleRefresh}
        refreshing={refreshing}
        onAddServer={() => setModalOpen(true)}
      />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <OverviewSummary
          overview={overview}
          openAlertCount={alerts.filter((a) => a.status === 'active').length}
          openRecommendationCount={recommendations.length}
        />

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
          <ServerGrid overview={overview} loading={loading} />
          <AlertFeed alerts={alerts} loading={alertsLoading} onResolve={resolve} title="Live alerts" />
        </div>
      </main>

      <AddServerModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={handleCreateServer} />
    </>
  );
}
