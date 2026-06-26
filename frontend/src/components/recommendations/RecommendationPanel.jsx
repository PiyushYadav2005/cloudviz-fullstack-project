import { Sparkles } from 'lucide-react';
import RecommendationCard from './RecommendationCard.jsx';
import Loader from '../common/Loader.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function RecommendationPanel({ recommendations, loading, onUpdateStatus }) {
  if (loading) return <Loader label="Analyzing usage patterns…" />;

  if (!recommendations || recommendations.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="No recommendations right now"
        description="Every server is tracking within a healthy utilization range, or there isn't enough history yet to analyze."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {recommendations.map((rec) => (
        <RecommendationCard key={rec._id} recommendation={rec} onUpdateStatus={onUpdateStatus} />
      ))}
    </div>
  );
}
