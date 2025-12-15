import { request } from './request';
import { apiClient } from './axiosClient';

const apiPayment = '/api/payment';

export const requestCreatePayment = async (data) => {
    const res = await apiClient.post(`${apiPayment}/create`, data);
    return res.data;
};

export const requestGetPaymentById = async (id) => {
    const res = await apiClient.get(`${apiPayment}/success/${id}`);
    return res.data;
};

export const requestCancelPayment = async (id) => {
    const res = await apiClient.put(`${apiPayment}/cancel/${id}`);
    return res.data;
};

export const requestGetPaymentsUser = async () => {
    const res = await apiClient.get(`${apiPayment}/user`);
    return res.data;
};

export const requestGetPaymentsAdmin = async () => {
    const res = await apiClient.get(`${apiPayment}/admin`);
    return res.data;
};

export const requestUpdateStatusPayment = async (id, status) => {
    const res = await apiClient.put(`${apiPayment}/admin/${id}`, { status });
    return res.data;
};

const apiPreviewProduct = '/api/previewProduct';

export const requestCreatePreviewProduct = async (data) => {
    const res = await apiClient.post(`${apiPreviewProduct}/create`, data);
    return res.data;
};
