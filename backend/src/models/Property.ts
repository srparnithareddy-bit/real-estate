import mongoose, { Document, Schema } from 'mongoose';

export interface IProperty extends Document {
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
  agent: mongoose.Types.ObjectId;
  agentInfo?: {
    name: string;
    email: string;
    phone: string;
    agency: string;
    avatar: string;
  };
  featured: boolean;
  viewsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    priceType: { type: String, enum: ['sale', 'rent'], default: 'sale' },
    propertyType: {
      type: String,
      enum: ['apartment', 'house', 'villa', 'condo', 'townhouse', 'penthouse', 'commercial'],
      default: 'apartment',
    },
    status: {
      type: String,
      enum: ['available', 'pending', 'sold', 'rented'],
      default: 'available',
    },
    bedrooms: { type: Number, required: true, min: 0 },
    bathrooms: { type: Number, required: true, min: 0 },
    areaSqFt: { type: Number, required: true, min: 0 },
    yearBuilt: { type: Number, default: 2022 },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      country: { type: String, default: 'USA' },
    },
    location: {
      lat: { type: Number, default: 34.0522 },
      lng: { type: Number, default: -118.2437 },
    },
    features: [{ type: String }],
    images: [{ type: String }],
    virtualTourUrl: { type: String, default: '' },
    agent: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    agentInfo: {
      name: String,
      email: String,
      phone: String,
      agency: String,
      avatar: String,
    },
    featured: { type: Boolean, default: false },
    viewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

PropertySchema.index({ 'address.city': 'text', title: 'text', description: 'text' });
PropertySchema.index({ price: 1, propertyType: 1, bedrooms: 1 });

export const Property = mongoose.model<IProperty>('Property', PropertySchema);
