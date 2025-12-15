import { request } from './request';
import { apiClient } from './axiosClient';

const apiBlog = '/api/blog';

export const requestCreateBlog = async (data) => {
    const res = await apiClient.post(`${apiBlog}/create`, data);
    return res.data;
};

export const requestGetAllBlog = async () => {
    const res = await request.get(`${apiBlog}/admin`);
    return res.data;
};

export const requestUploadImageBlog = async (data) => {
    const res = await apiClient.post(`${apiBlog}/upload-image`, data);
    return res.data;
};

export const requestUpdateBlog = async (id, data) => {
    const res = await apiClient.put(`${apiBlog}/update/${id}`, data);
    return res.data;
};

export const requestDeleteBlog = async (id) => {
    const res = await apiClient.delete(`${apiBlog}/delete/${id}`);
    return res.data;
};

export const requestGetBlogById = async (id) => {
    const res = await request.get(`${apiBlog}/detail/${id}`);
    return res.data;
};
