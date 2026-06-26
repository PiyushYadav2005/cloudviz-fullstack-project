import axiosClient from './axiosClient';

export const metricsApi = {
  history: (serverId, range = '1h') => axiosClient.get(`/metrics/${serverId}/history`, { params: { range } }),
  latest: (serverId) => axiosClient.get(`/metrics/${serverId}/latest`),
  refreshOne: (serverId) => axiosClient.post(`/metrics/${serverId}/refresh`),
  refreshAll: () => axiosClient.post('/metrics/refresh'),
};
