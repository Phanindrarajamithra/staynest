import Constants from 'expo-constants';

export const API_URL =
  Constants.expoConfig?.extra?.apiUrl ||
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:5000';

export const COLORS = {
  primary: '#FF385C',
  primaryDark: '#E31C5F',
  light: { bg: '#FFFFFF', text: '#222222', muted: '#717171', card: '#F7F7F7', border: '#EBEBEB' },
  dark: { bg: '#121212', text: '#FFFFFF', muted: '#B0B0B0', card: '#1E1E1E', border: '#333333' },
};
