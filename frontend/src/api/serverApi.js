import axiosClient from './axiosClient';

export const serverApi = {
  list: () => axiosClient.get('/servers'),
  overview: () => axiosClient.get('/servers/overview'),
  get: (id) => axiosClient.get(`/servers/${id}`),
  create: (payload) => axiosClient.post('/servers', payload),
  remove: (id) => axiosClient.delete(`/servers/${id}`),
};
