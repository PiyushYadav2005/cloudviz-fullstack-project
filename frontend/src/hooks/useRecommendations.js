import { useCallback, useEffect, useState } from 'react';
import { recommendationApi } from '../api/recommendationApi';

export function useRecommendations(params = { status: 'open' }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await recommendationApi.list(params);
      setRecommendations(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, status) => {
    await recommendationApi.updateStatus(id, status);
    setRecommendations((prev) => prev.filter((r) => r._id !== id));
  };

  return { recommendations, loading, error, reload: load, updateStatus };
}
