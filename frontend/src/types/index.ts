export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: 'buyer' | 'agent' | 'admin';
  phone?: string;
  avatar?: string;
  agency?: string;
  bio?: string;
  favorites: string[];
  favoritesList?: Property[];
}

export interface Property {
  _id: string;
  id?: string;
  title: string;
  description: string;
  price: number;
  priceType: 'sale' | 'rent';
  propertyType: 'apartment' | 'house' | 'villa' | 'condo' | 'townhouse' | 'penthouse' | 'commercial';
  status: 'available' | 'pending' | 'sold' | 'rented';
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  yearBuilt: number;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  location: {
    lat: number;
    lng: number;
  };
  features: string[];
  images: string[];
  virtualTourUrl?: string;
  agent: string | User;
  agentInfo?: {
    name: string;
    email: string;
    phone: string;
    agency: string;
    avatar: string;
  };
  featured: boolean;
  viewsCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Booking {
  _id: string;
  id?: string;
  property: Property | string;
  user: User | string;
  agent: User | string;
  bookingDate: string;
  bookingTime: string;
  type: 'in-person' | 'video';
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  property: string;
  user: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface FilterParams {
  search?: string;
  propertyType?: string;
  priceType?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: string;
  bathrooms?: string;
  sortBy?: string;
}

export interface AIMatchResult {
  property: Property;
  matchScore: number;
  reasons: string[];
}
