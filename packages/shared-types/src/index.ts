export type UserRole = 'student' | 'owner' | 'admin';

export type HostelStatus = 'pending' | 'approved' | 'rejected';

export type Facility =
  | 'WiFi'
  | 'AC'
  | 'Food'
  | 'Laundry'
  | 'Parking'
  | 'Gym'
  | 'Study Room'
  | 'Hot Water';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface Hostel {
  _id: string;
  ownerId: string | User;
  name: string;
  description: string;
  city: string;
  area: string;
  collegeNearby: string;
  rent: number;
  photos: string[];
  facilities: Facility[];
  location: Location;
  rating: number;
  contactNumber: string;
  status: HostelStatus;
  distance?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Favorite {
  _id: string;
  userId: string;
  hostelId: string | Hostel;
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface HostelFilters {
  city?: string;
  area?: string;
  college?: string;
  minRent?: number;
  maxRent?: number;
  minRating?: number;
  maxDistance?: number;
  collegeLat?: number;
  collegeLng?: number;
  page?: number;
  limit?: number;
}

export interface HostelFormData {
  name: string;
  description: string;
  city: string;
  area: string;
  collegeNearby: string;
  rent: number;
  photos: string[];
  facilities: Facility[];
  location: Location;
  contactNumber: string;
}

export interface Analytics {
  totalUsers: number;
  totalHostels: number;
  usersByRole: Record<string, number>;
  hostelsByStatus: Record<string, number>;
  topCities: { city: string; count: number }[];
  registrationsOverTime: { date: string; count: number }[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: 'student' | 'owner';
}

export const FACILITIES: Facility[] = [
  'WiFi',
  'AC',
  'Food',
  'Laundry',
  'Parking',
  'Gym',
  'Study Room',
  'Hot Water',
];
