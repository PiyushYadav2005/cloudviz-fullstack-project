import axiosClient from './axiosClient';

export const recommendationApi = {
  list: (params = {}) => axiosClient.get('/recommendations', { params }),
  updateStatus: (id, status) => axiosClient.patch(`/recommendations/${id}`, { status }),
};
