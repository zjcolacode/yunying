import axios, { type AxiosInstance } from 'axios';
import { message } from 'antd';

// Base axios instance — proxied through Vite to the FastAPI backend.
const request: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Strip the envelope and surface payload-level errors to the user.
request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const detail =
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      error?.message ||
      '请求失败';
    message.error(typeof detail === 'string' ? detail : '请求失败');
    return Promise.reject(error);
  },
);

export default request;
