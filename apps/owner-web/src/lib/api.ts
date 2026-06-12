import StayNestApi from '@staynest/api-client';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('staynest_token');
};

export const setToken = (token: string) => localStorage.setItem('staynest_token', token);
export const removeToken = () => localStorage.removeItem('staynest_token');

export const getStoredUser = () => {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('staynest_user');
  return raw ? JSON.parse(raw) : null;
};

export const setStoredUser = (user: object) =>
  localStorage.setItem('staynest_user', JSON.stringify(user));

export const clearAuth = () => {
  removeToken();
  localStorage.removeItem('staynest_user');
};

export const createApi = (onUnauthorized?: () => void) =>
  new StayNestApi(API_URL, getToken, onUnauthorized);
