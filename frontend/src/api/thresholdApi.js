import axiosClient from './axiosClient';

export const thresholdApi = {
  get: (serverId = 'global') => axiosClient.get(`/thresholds/${serverId}`),
  update: (serverId = 'global', payload) => axiosClient.put(`/thresholds/${serverId}`, payload),
};
