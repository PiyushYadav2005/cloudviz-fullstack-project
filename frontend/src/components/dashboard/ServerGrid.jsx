import { Server as ServerIcon } from 'lucide-react';
import ServerCard from './ServerCard.jsx';
import Loader from '../common/Loader.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function ServerGrid({ overview, loading }) {
  if (loading) return <Loader label="Pulling fleet telemetry…" />;

  if (!overview || overview.length === 0) {
    return (
      <EmptyState
        icon={ServerIcon}
        title="No servers registered yet"
        description="Add a cloud instance to start collecting CPU, memory, storage, and network metrics."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {overview.map(({ server, latest }) => (
        <ServerCard key={server._id} server={server} latest={latest} />
      ))}
    </div>
  );
}
