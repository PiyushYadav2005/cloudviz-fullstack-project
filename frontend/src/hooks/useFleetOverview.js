import { useCallback, useEffect, useState } from 'react';
import { serverApi } from '../api/serverApi';
import { useSocket } from '../context/SocketContext.jsx';

/**
 * Loads the initial fleet overview (server + latest metric pairs) via
 * REST, then keeps it fresh in-place as 'metrics:update' events arrive
 * over the socket - no polling needed once mounted.
 */
export function useFleetOverview() {
  const { socket } = useSocket();
  const [overview, setOverview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await serverApi.overview();
      setOverview(res.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    function handleUpdate(payload) {
      setOverview((prev) =>
        prev.map((entry) =>
          entry.server._id === payload.server.id ? { ...entry, latest: payload.metric } : entry
        )
      );
    }
    socket.on('metrics:update', handleUpdate);
    return () => socket.off('metrics:update', handleUpdate);
  }, [socket]);

  return { overview, loading, error, reload: load };
}
