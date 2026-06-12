import axios, { AxiosInstance } from 'axios';
import type {
  Analytics,
  ApiResponse,
  AuthResponse,
  Hostel,
  HostelFilters,
  HostelFormData,
  LoginCredentials,
  PaginatedResponse,
  RegisterData,
  User,
} from '@staynest/shared-types';

export type TokenGetter = () => string | null | Promise<string | null>;
export type LogoutHandler = () => void;

export class StayNestApi {
  private client: AxiosInstance;
  private getToken?: TokenGetter;

  constructor(baseURL: string, getToken?: TokenGetter, onUnauthorized?: LogoutHandler) {
    this.getToken = getToken;
    this.client = axios.create({
      baseURL,
      headers: { 'Content-Type': 'application/json' },
    });

    if (getToken) {
      this.client.interceptors.request.use(async (config) => {
        const token = await getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      });
    }

    if (onUnauthorized) {
      this.client.interceptors.response.use(
        (res) => res,
        (error) => {
          if (error.response?.status === 401) {
            onUnauthorized();
          }
          return Promise.reject(error);
        }
      );
    }
  }

  auth = {
    register: (data: RegisterData) =>
      this.client.post<AuthResponse>('/api/auth/register', data).then((r) => r.data),

    login: (data: LoginCredentials) =>
      this.client.post<AuthResponse>('/api/auth/login', data).then((r) => r.data),

    getMe: () => this.client.get<ApiResponse<User>>('/api/auth/me').then((r) => r.data),
  };

  hostels = {
    list: (filters?: HostelFilters) =>
      this.client
        .get<PaginatedResponse<Hostel>>('/api/hostels', { params: filters })
        .then((r) => r.data),

    get: (id: string, params?: { collegeLat?: number; collegeLng?: number }) =>
      this.client.get<ApiResponse<Hostel>>(`/api/hostels/${id}`, { params }).then((r) => r.data),

    create: (data: HostelFormData) =>
      this.client.post<ApiResponse<Hostel>>('/api/hostels', data).then((r) => r.data),

    update: (id: string, data: Partial<HostelFormData>) =>
      this.client.put<ApiResponse<Hostel>>(`/api/hostels/${id}`, data).then((r) => r.data),

    delete: (id: string) =>
      this.client.delete<ApiResponse<null>>(`/api/hostels/${id}`).then((r) => r.data),

    mine: () => this.client.get<ApiResponse<Hostel[]>>('/api/hostels/mine').then((r) => r.data),
  };

  favorites = {
    list: () => this.client.get<ApiResponse<Hostel[]>>('/api/favorites').then((r) => r.data),

    add: (hostelId: string) =>
      this.client.post<ApiResponse<unknown>>('/api/favorites', { hostelId }).then((r) => r.data),

    remove: (hostelId: string) =>
      this.client.delete<ApiResponse<null>>(`/api/favorites/${hostelId}`).then((r) => r.data),
  };

  admin = {
    getAnalytics: () =>
      this.client.get<ApiResponse<Analytics>>('/api/admin/analytics').then((r) => r.data),

    getUsers: (params?: { page?: number; limit?: number; role?: string; search?: string }) =>
      this.client.get<PaginatedResponse<User>>('/api/admin/users', { params }).then((r) => r.data),

    getPendingHostels: (params?: { page?: number; limit?: number }) =>
      this.client
        .get<PaginatedResponse<Hostel>>('/api/admin/hostels/pending', { params })
        .then((r) => r.data),

    getAllHostels: (params?: { page?: number; limit?: number; status?: string }) =>
      this.client.get<PaginatedResponse<Hostel>>('/api/admin/hostels', { params }).then((r) => r.data),

    approve: (id: string) =>
      this.client.put<ApiResponse<Hostel>>(`/api/admin/approve/${id}`).then((r) => r.data),

    reject: (id: string) =>
      this.client.put<ApiResponse<Hostel>>(`/api/admin/reject/${id}`).then((r) => r.data),

    deleteHostel: (id: string) =>
      this.client.delete<ApiResponse<null>>(`/api/admin/hostels/${id}`).then((r) => r.data),
  };

  upload = {
    image: async (file: File | Blob, filename = 'photo.jpg') => {
      const formData = new FormData();
      formData.append('image', file, filename);
      const token = this.getToken ? await this.getToken() : null;
      const response = await this.client.post<ApiResponse<{ url: string; publicId: string }>>(
        '/api/upload',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      return response.data;
    },
  };
}

export default StayNestApi;
