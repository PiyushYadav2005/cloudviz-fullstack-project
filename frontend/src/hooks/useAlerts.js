import { useCallback, useEffect, useState } from 'react';
import { alertApi } from '../api/alertApi';
import { useSocket } from '../context/SocketContext.jsx';

export function useAlerts(params = {}) {
  const { socket } = useSocket();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await alertApi.list(params);
      setAlerts(res.data);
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

  useEffect(() => {
    function handleNewAlert(alert) {
      setAlerts((prev) => [alert, ...prev]);
    }
    socket.on('alert:new', handleNewAlert);
    return () => socket.off('alert:new', handleNewAlert);
  }, [socket]);

  const resolve = async (id) => {
    await alertApi.resolve(id);
    setAlerts((prev) => prev.map((a) => (a._id === id ? { ...a, status: 'resolved' } : a)));
  };

  return { alerts, loading, error, reload: load, resolve };
}
