import axios from 'axios';
import { Property, Booking, Review, FilterParams, AIMatchResult } from '../types';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to requests if present in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Property APIs
export const fetchProperties = async (params?: FilterParams): Promise<Property[]> => {
  const res = await api.get('/properties', { params });
  return res.data.data;
};

export const validateLocationAPI = async (payload: {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}): Promise<{ success: boolean; formattedAddress?: string; lat?: number; lng?: number; errorMessage?: string }> => {
  const res = await api.post('/properties/validate-location', payload);
  return res.data;
};

export const fetchPropertyById = async (id: string): Promise<{ property: Property; reviews: Review[] }> => {
  const res = await api.get(`/properties/${id}`);
  return { property: res.data.data, reviews: res.data.reviews || [] };
};

export const createProperty = async (data: Partial<Property>): Promise<Property> => {
  const res = await api.post('/properties', data);
  return res.data.data;
};

export const updateProperty = async (id: string, data: Partial<Property>): Promise<Property> => {
  const res = await api.put(`/properties/${id}`, data);
  return res.data.data;
};

export const deleteProperty = async (id: string): Promise<boolean> => {
  const res = await api.delete(`/properties/${id}`);
  return res.data.success;
};

export const toggleFavoriteProperty = async (id: string): Promise<{ isFavorite: boolean; favorites: string[] }> => {
  const res = await api.post(`/properties/${id}/favorite`);
  return res.data;
};

export const uploadPropertyImages = async (files: File[]): Promise<string[]> => {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));
  const res = await api.post('/properties/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.urls;
};

export const addPropertyReview = async (id: string, rating: number, comment: string): Promise<Review> => {
  const res = await api.post(`/properties/${id}/reviews`, { rating, comment });
  return res.data.data;
};

// Booking APIs
export const bookViewing = async (payload: {
  propertyId: string;
  bookingDate: string;
  bookingTime: string;
  type: 'in-person' | 'video';
  notes?: string;
}): Promise<Booking> => {
  const res = await api.post('/bookings', payload);
  return res.data.data;
};

export const fetchMyBookings = async (): Promise<Booking[]> => {
  const res = await api.get('/bookings/my');
  return res.data.data;
};

export const fetchAgentBookings = async (): Promise<Booking[]> => {
  const res = await api.get('/bookings/agent');
  return res.data.data;
};

export const updateBookingStatus = async (id: string, status: string): Promise<Booking> => {
  const res = await api.put(`/bookings/${id}/status`, { status });
  return res.data.data;
};

// AI APIs
export const searchWithAI = async (
  query: string
): Promise<{ originalQuery: string; parsedIntent: any; count: number; data: AIMatchResult[] }> => {
  const res = await api.post('/ai/smart-search', { query });
  return res.data;
};

export const calculateAIValuation = async (payload: any): Promise<any> => {
  const res = await api.post('/ai/valuation', payload);
  return res.data.valuation;
};

export const fetchNeighborhoodInsights = async (city: string): Promise<any> => {
  const res = await api.get(`/ai/neighborhood`, { params: { city } });
  return res.data.insights;
};

export default api;
