import { request } from './request';
import { apiClient } from './axiosClient';

const apiCart = '/api/cart';

export const requestCreateCart = async (data) => {
    const res = await apiClient.post(`${apiCart}/create`, data);
    return res.data;
};

export const requestGetCartByUserId = async () => {
    const res = await apiClient.get(`${apiCart}/user`);
    return res.data;
};

export const requestRemoveCartItem = async (id) => {
    const res = await apiClient.delete(`${apiCart}/remove/${id}`);
    return res.data;
};

export const requestUpdateQuantityCart = async (id, quantity) => {
    const res = await apiClient.put(`${apiCart}/update/${id}`, { quantity });
    return res.data;
};

export const requestGetInfoCart = async () => {
    const res = await apiClient.get(`${apiCart}/info`);
    return res.data;
};

export const requestApplyCoupon = async (couponId) => {
    const res = await apiClient.post(`${apiCart}/apply-coupon`, { couponId });
    return res.data;
};

export const requestUpdateInfoCart = async (data) => {
    const res = await apiClient.put(`${apiCart}/update-info`, data);
    return res.data;
};
