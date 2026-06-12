import * as SecureStore from 'expo-secure-store';
import StayNestApi from '@staynest/api-client';
import { API_URL } from './constants';

const TOKEN_KEY = 'staynest_token';
const USER_KEY = 'staynest_user';

let logoutHandler: (() => void) | null = null;

export const setLogoutHandler = (handler: () => void) => {
  logoutHandler = handler;
};

export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);
export const setToken = (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token);
export const removeToken = () => SecureStore.deleteItemAsync(TOKEN_KEY);

export const getStoredUser = async () => {
  const raw = await SecureStore.getItemAsync(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};

export const setStoredUser = (user: object) =>
  SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));

export const removeStoredUser = () => SecureStore.deleteItemAsync(USER_KEY);

export const api = new StayNestApi(
  API_URL,
  getToken,
  () => logoutHandler?.()
);

export const clearAuth = async () => {
  await removeToken();
  await removeStoredUser();
};
