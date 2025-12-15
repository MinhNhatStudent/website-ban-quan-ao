import { request } from './request';
import { apiClient } from './axiosClient';

const apiProduct = '/api/product';

export const requestUploadImage = async (data) => {
    const res = await apiClient.post(`${apiProduct}/upload-image`, data);
    return res.data;
};

export const requestCreateProduct = async (data) => {
    const res = await apiClient.post(`${apiProduct}/create`, data);
    return res.data;
};

export const requestGetAllProducts = async () => {
    const res = await request.get(`${apiProduct}/all`);
    return res.data;
};

export const requestDeleteProduct = async (id) => {
    const res = await apiClient.delete(`${apiProduct}/delete`, { data: { id } });
    return res.data;
};

export const requestUpdateProduct = async (id, data) => {
    const res = await apiClient.put(`${apiProduct}/update/${id}`, data);
    return res.data;
};

export const requestGetProductById = async (id) => {
    const res = await request.get(`${apiProduct}/detail/${id}`);
    return res.data;
};

export const requestFilterProducts = async (category, price, discount, sort) => {
    const res = await request.get(`${apiProduct}/filter`, { params: { category, price, discount, sort } });
    return res.data;
};

export const requestSearchProduct = async (q) => {
    const res = await request.get(`${apiProduct}/search`, { params: { q } });
    return res.data;
};
