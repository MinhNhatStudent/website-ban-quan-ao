import { request } from './request';
import { apiClient } from './axiosClient';

const apiUser = '/api/users';

export const requestLogin = async (data) => {
    const res = await request.post(`${apiUser}/login`, data);
    return res.data;
};

export const requestRegister = async (data) => {
    const res = await request.post(`${apiUser}/register`, data);
    return res.data;
};

export const requestAuth = async () => {
    const res = await apiClient.get(`${apiUser}/auth`);
    return res.data;
};

export const requestRefreshToken = async () => {
    const res = await request.get(`${apiUser}/refresh_token`);
    return res.data;
};

export const requestLogout = async () => {
    const res = await apiClient.get(`${apiUser}/logout`);
    return res.data;
};

export const requestUpdateUser = async (data) => {
    const res = await apiClient.post(`${apiUser}/update-user`, data);
    return res.data;
};

export const requestUploadAvatar = async (data) => {
    const res = await apiClient.post(`${apiUser}/upload-avatar`, data);
    return res.data;
};

export const requestGetAllUser = async () => {
    const res = await apiClient.get(`${apiUser}/admin`);
    return res.data;
};

export const requestUpdateUserAdmin = async (id, data) => {
    const res = await apiClient.put(`${apiUser}/admin/${id}`, data);
    return res.data;
};

export const requestGetStatistic = async () => {
    const res = await apiClient.get(`${apiUser}/admin/statistic`);
    return res.data;
};

export const requestGetMessage = async () => {
    const res = await apiClient.get(`/api/users/message`);
    return res.data;
};

export const requestDeletePreviewMovie = async (id) => {
    const res = await apiClient.post(`${apiPreviewMovie}/delete`, { id });
    return res.data;
};

export const requestChatbot = async (data) => {
    const res = await apiClient.post(`/api/chatbot`, data);
    return res.data;
};

export const requestGetWatchProducts = async () => {
    const res = await apiClient.get(`${apiUser}/watch-products`);
    return res.data;
};

export const requestVerifyAccount = async (data) => {
    const res = await apiClient.post(`${apiUser}/verify-account`, data);
    return res.data;
};

export const requestForgotPassword = async (data) => {
    const res = await request.post(`${apiUser}/forgot-password`, data);
    return res.data;
};

export const requestResetPassword = async (data) => {
    const res = await request.post(`${apiUser}/reset-password`, data);
    return res.data;
};

export const requestLoginGoogle = async (data) => {
    const res = await apiClient.post(`${apiUser}/login-google`, data);
    return res.data;
};
