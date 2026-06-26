import { useCallback, useEffect, useState } from 'react';
import { metricsApi } from '../api/metricsApi';
import { useSocket } from '../context/SocketContext.jsx';

export function useServerMetrics(serverId, range = '1h') {
  const { socket } = useSocket();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!serverId) return;
    try {
      setLoading(true);
      const res = await metricsApi.history(serverId, range);
      setHistory(res.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [serverId, range]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!serverId) return;
    function handleUpdate(payload) {
      if (payload.server.id !== serverId) return;
      setHistory((prev) => [...prev.slice(-199), payload.metric]); // keep a rolling window
    }
    socket.on('metrics:update', handleUpdate);
    return () => socket.off('metrics:update', handleUpdate);
  }, [serverId, socket]);

  return { history, loading, error, reload: load };
}
