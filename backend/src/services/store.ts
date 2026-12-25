import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export interface PropertyData {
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
  agent: string;
  agentInfo: {
    name: string;
    email: string;
    phone: string;
    agency: string;
    avatar: string;
  };
  featured: boolean;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserData {
  _id: string;
  id?: string;
  name: string;
  email: string;
  password: string;
  role: 'buyer' | 'agent' | 'admin';
  phone?: string;
  avatar?: string;
  agency?: string;
  bio?: string;
  favorites: string[];
  createdAt: string;
}

export interface BookingData {
  _id: string;
  id?: string;
  property: string | PropertyData;
  user: string | UserData;
  agent: string | UserData;
  bookingDate: string;
  bookingTime: string;
  type: 'in-person' | 'video';
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: string;
}

export interface ReviewData {
  _id: string;
  id?: string;
  property: string;
  user: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

// Real Data Store - No built-in mock data; persists user-created data
class RealDataStore {
  users: UserData[] = [];
  properties: PropertyData[] = [];
  bookings: BookingData[] = [];
  reviews: ReviewData[] = [];

  constructor() {
    this.loadFromDisk();
  }

  private loadFromDisk() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const data = JSON.parse(raw);
        this.users = Array.isArray(data.users) ? data.users : [];
        this.properties = Array.isArray(data.properties) ? data.properties : [];
        this.bookings = Array.isArray(data.bookings) ? data.bookings : [];
        this.reviews = Array.isArray(data.reviews) ? data.reviews : [];
        console.log(`[Store] Loaded ${this.properties.length} user properties, ${this.users.length} users from store.json`);
      } else {
        // Starts with empty properties (no in-built listings)
        this.users = [];
        this.properties = [];
        this.bookings = [];
        this.reviews = [];
        console.log('[Store] Initialized clean store with zero in-built properties.');
      }

      this.ensureDemoUsers();
      this.saveToDisk();
    } catch (err) {
      console.error('[Store] Error reading store.json, starting empty:', err);
      this.users = [];
      this.properties = [];
      this.bookings = [];
      this.reviews = [];
      this.ensureDemoUsers();
      this.saveToDisk();
    }
  }

  private ensureDemoUsers() {
    const hashed = bcrypt.hashSync('Password123!', 10);

    if (!this.findUserByEmail('alex.buyer@example.com')) {
      this.users.push({
        _id: 'usr_demo_buyer',
        id: 'usr_demo_buyer',
        name: 'Alex Johnson',
        email: 'alex.buyer@example.com',
        password: hashed,
        role: 'buyer',
        phone: '+1 (555) 456-7890',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
        agency: '',
        bio: 'Prospective property buyer.',
        favorites: [],
        createdAt: new Date().toISOString(),
      });
    }

    if (!this.findUserByEmail('sarah.agent@realestate.com')) {
      this.users.push({
        _id: 'usr_demo_agent',
        id: 'usr_demo_agent',
        name: 'Sarah Jenkins',
        email: 'sarah.agent@realestate.com',
        password: hashed,
        role: 'agent',
        phone: '+1 (555) 234-5678',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
        agency: 'Apex Luxury Estates',
        bio: 'Licensed Senior Real Estate Advisor.',
        favorites: [],
        createdAt: new Date().toISOString(),
      });
    }
  }

  private saveToDisk() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(
          {
            users: this.users,
            properties: this.properties,
            bookings: this.bookings,
            reviews: this.reviews,
          },
          null,
          2
        )
      );
    } catch (err) {
      console.error('[Store] Error saving to disk:', err);
    }
  }

  // Properties
  findProperties(query: any = {}) {
    let list = [...this.properties];

    if (query.search) {
      const s = query.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s) ||
          p.address.city.toLowerCase().includes(s) ||
          p.address.state.toLowerCase().includes(s) ||
          p.address.street.toLowerCase().includes(s) ||
          p.propertyType.toLowerCase().includes(s)
      );
    }

    if (query.priceType && query.priceType !== 'all') {
      list = list.filter((p) => p.priceType === query.priceType);
    }

    if (query.propertyType && query.propertyType !== 'all') {
      list = list.filter((p) => p.propertyType === query.propertyType);
    }

    if (query.city && query.city !== 'all') {
      list = list.filter((p) => p.address.city.toLowerCase() === query.city.toLowerCase());
    }

    if (query.minPrice) {
      list = list.filter((p) => p.price >= Number(query.minPrice));
    }

    if (query.maxPrice) {
      list = list.filter((p) => p.price <= Number(query.maxPrice));
    }

    if (query.bedrooms && query.bedrooms !== 'all') {
      list = list.filter((p) => p.bedrooms >= Number(query.bedrooms));
    }

    if (query.bathrooms && query.bathrooms !== 'all') {
      list = list.filter((p) => p.bathrooms >= Number(query.bathrooms));
    }

    if (query.agent) {
      list = list.filter((p) => p.agent === query.agent);
    }

    // Sort
    if (query.sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (query.sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (query.sortBy === 'popular') {
      list.sort((a, b) => b.viewsCount - a.viewsCount);
    } else {
      // newest
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return list;
  }

  findPropertyById(id: string) {
    const prop = this.properties.find((p) => p._id === id || p.id === id);
    if (prop) {
      prop.viewsCount = (prop.viewsCount || 0) + 1;
      this.saveToDisk();
    }
    return prop;
  }

  createProperty(data: any) {
    const id = 'prop_' + Date.now();
    const newProp: PropertyData = {
      _id: id,
      id,
      title: data.title,
      description: data.description,
      price: Number(data.price),
      priceType: data.priceType || 'sale',
      propertyType: data.propertyType || 'apartment',
      status: data.status || 'available',
      bedrooms: Number(data.bedrooms || 1),
      bathrooms: Number(data.bathrooms || 1),
      areaSqFt: Number(data.areaSqFt || 500),
      yearBuilt: Number(data.yearBuilt || 2024),
      address: {
        street: data.address?.street || '',
        city: data.address?.city || '',
        state: data.address?.state || '',
        zipCode: data.address?.zipCode || '',
        country: data.address?.country || 'USA',
      },
      location: data.location || { lat: 34.0522, lng: -118.2437 },
      features: data.features || [],
      images: data.images?.length
        ? data.images
        : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
      virtualTourUrl: data.virtualTourUrl || '',
      agent: data.agent,
      agentInfo: data.agentInfo || {
        name: 'Agent',
        email: 'agent@realestate.com',
        phone: '',
        agency: 'Independent',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
      },
      featured: Boolean(data.featured),
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.properties.unshift(newProp);
    this.saveToDisk();
    return newProp;
  }

  updateProperty(id: string, update: Partial<PropertyData>) {
    const index = this.properties.findIndex((p) => p._id === id || p.id === id);
    if (index === -1) return null;
    this.properties[index] = {
      ...this.properties[index],
      ...update,
      updatedAt: new Date().toISOString(),
    };
    this.saveToDisk();
    return this.properties[index];
  }

  deleteProperty(id: string) {
    const index = this.properties.findIndex((p) => p._id === id || p.id === id);
    if (index === -1) return false;
    this.properties.splice(index, 1);
    this.saveToDisk();
    return true;
  }

  // Users
  findUserByEmail(email: string) {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id: string) {
    return this.users.find((u) => u._id === id || u.id === id);
  }

  createUser(data: any) {
    const id = 'usr_' + Date.now();
    const newUser: UserData = {
      _id: id,
      id,
      name: data.name,
      email: data.email.toLowerCase(),
      password: data.password,
      role: data.role || 'buyer',
      phone: data.phone || '',
      avatar:
        data.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      agency: data.agency || '',
      bio: data.bio || '',
      favorites: [],
      createdAt: new Date().toISOString(),
    };
    this.users.push(newUser);
    this.saveToDisk();
    return newUser;
  }

  toggleFavorite(userId: string, propertyId: string) {
    const user = this.findUserById(userId);
    if (!user) return null;
    const exists = user.favorites.includes(propertyId);
    if (exists) {
      user.favorites = user.favorites.filter((id) => id !== propertyId);
    } else {
      user.favorites.push(propertyId);
    }
    this.saveToDisk();
    return user.favorites;
  }

  // Bookings
  findBookings(query: any = {}) {
    let list = [...this.bookings];
    if (query.user) {
      list = list.filter((b) => {
        const uid = typeof b.user === 'object' ? (b.user as any)._id || (b.user as any).id : b.user;
        return String(uid) === String(query.user);
      });
    }
    if (query.agent) {
      list = list.filter((b) => {
        const aid = typeof b.agent === 'object' ? (b.agent as any)._id || (b.agent as any).id : b.agent;
        return String(aid) === String(query.agent);
      });
    }
    if (query.property) {
      list = list.filter((b) => {
        const pid = typeof b.property === 'object' ? (b.property as any)._id || (b.property as any).id : b.property;
        return String(pid) === String(query.property);
      });
    }

    // Always hydrate with full latest property, user, and agent details
    return list.map((b) => {
      const propId = typeof b.property === 'object' ? (b.property as any)._id || (b.property as any).id : b.property;
      const userId = typeof b.user === 'object' ? (b.user as any)._id || (b.user as any).id : b.user;
      const agentId = typeof b.agent === 'object' ? (b.agent as any)._id || (b.agent as any).id : b.agent;

      const propObj = this.findPropertyById(String(propId)) || b.property;
      const userObj = this.findUserById(String(userId)) || b.user;
      const agentObj = this.findUserById(String(agentId)) || (propObj && (propObj as any).agent ? this.findUserById(String((propObj as any).agent)) : b.agent);

      return {
        ...b,
        property: propObj,
        user: userObj,
        agent: agentObj,
      };
    });
  }

  createBooking(data: any) {
    const id = 'book_' + Date.now();
    const propertyObj = this.findPropertyById(data.property);
    const userObj = this.findUserById(data.user);
    const agentObj = this.findUserById(data.agent) || (propertyObj ? this.findUserById(propertyObj.agent) : null);

    const newBooking: BookingData = {
      _id: id,
      id,
      property: propertyObj || data.property,
      user: userObj || data.user,
      agent: agentObj || data.agent,
      bookingDate: data.bookingDate,
      bookingTime: data.bookingTime,
      type: data.type || 'in-person',
      status: 'pending',
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
    };
    this.bookings.unshift(newBooking);
    this.saveToDisk();
    return newBooking;
  }

  updateBookingStatus(id: string, status: 'pending' | 'confirmed' | 'cancelled' | 'completed') {
    const booking = this.bookings.find((b) => b._id === id || b.id === id);
    if (!booking) return null;
    booking.status = status;
    this.saveToDisk();
    return booking;
  }

  // Reviews
  findReviews(propertyId: string) {
    return this.reviews.filter((r) => r.property === propertyId);
  }

  createReview(data: any) {
    const id = 'rev_' + Date.now();
    const newReview: ReviewData = {
      _id: id,
      id,
      property: data.property,
      user: data.user,
      userName: data.userName,
      userAvatar: data.userAvatar,
      rating: Number(data.rating),
      comment: data.comment,
      createdAt: new Date().toISOString(),
    };
    this.reviews.unshift(newReview);
    this.saveToDisk();
    return newReview;
  }
}

export const inMemoryStore = new RealDataStore();
