import axiosClient from './axiosClient';

export const alertApi = {
  list: (params = {}) => axiosClient.get('/alerts', { params }),
  resolve: (id) => axiosClient.patch(`/alerts/${id}/resolve`),
};
