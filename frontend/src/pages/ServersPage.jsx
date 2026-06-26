import { useState } from 'react';
import Topbar from '../components/layout/Topbar.jsx';
import ServerTable from '../components/servers/ServerTable.jsx';
import AddServerModal from '../components/servers/AddServerModal.jsx';
import Loader from '../components/common/Loader.jsx';
import { useFleetOverview } from '../hooks/useFleetOverview.js';
import { serverApi } from '../api/serverApi';

export default function ServersPage() {
  const { overview, loading, reload } = useFleetOverview();
  const [modalOpen, setModalOpen] = useState(false);

  const handleCreateServer = async (payload) => {
    await serverApi.create(payload);
    await reload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Stop monitoring this server? Its historical metrics will be removed from view.')) return;
    await serverApi.remove(id);
    await reload();
  };

  return (
    <>
      <Topbar title="Servers" onAddServer={() => setModalOpen(true)} />
      <main className="flex-1 overflow-y-auto p-6">
        {loading ? <Loader label="Loading servers…" /> : <ServerTable overview={overview} onDelete={handleDelete} />}
      </main>
      <AddServerModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={handleCreateServer} />
    </>
  );
}
