import { request } from './request';
import { apiClient } from './axiosClient';

const apiCounpon = '/api/counpon';

export const requestCreateCoupon = async (data) => {
    const res = await apiClient.post(`${apiCounpon}/create`, data);
    return res.data;
};

export const requestGetAllCoupon = async () => {
    const res = await request.get(`${apiCounpon}/getAll`);
    return res.data;
};

export const requestUpdateCoupon = async (id, data) => {
    const res = await apiClient.put(`${apiCounpon}/update/${id}`, data);
    return res.data;
};

export const requestDeleteCoupon = async (id) => {
    const res = await apiClient.delete(`${apiCounpon}/delete/${id}`);
    return res.data;
};
