import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Heart,
  Building2,
  User as UserIcon,
  CheckCircle,
  Clock,
  XCircle,
  PlusCircle,
  Trash2,
  Edit3,
  Video,
  MapPin,
  ExternalLink,
  Compass,
  Search,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchMyBookings,
  fetchAgentBookings,
  updateBookingStatus,
  fetchProperties,
  deleteProperty,
} from '../services/api';
import { Booking, Property } from '../types';
import { PropertyCard } from '../components/property/PropertyCard';

interface DashboardPageProps {
  onBookProperty: (property: Property) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onBookProperty }) => {
  const { user, loading: authLoading, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const defaultTab = user?.role === 'agent' || user?.role === 'admin' ? 'listings' : 'browse';
  const activeTab = searchParams.get('tab') || defaultTab;

  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [agentBookings, setAgentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Browse tab inline filters
  const [browseSearch, setBrowseSearch] = useState('');
  const [browsePriceType, setBrowsePriceType] = useState<'all' | 'sale' | 'rent'>('all');

  // Profile form state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileAgency, setProfileAgency] = useState(user?.agency || '');
  const [profileBio, setProfileBio] = useState(user?.bio || '');
  const [profileSaved, setProfileSaved] = useState(false);

  const userId = user?._id || user?.id;

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileAgency(user.agency || '');
      setProfileBio(user.bio || '');
    }
  }, [userId]);

  const loadData = async (isManualRefresh = false) => {
    if (!user || !userId) return;
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const [bookingsData, allProps] = await Promise.all([
        fetchMyBookings(),
        fetchProperties(),
      ]);

      setMyBookings(bookingsData);
      setAllProperties(allProps);

      // If agent or admin, fetch agent bookings
      if (user.role === 'agent' || user.role === 'admin') {
        const agentB = await fetchAgentBookings();
        setAgentBookings(agentB);
      } else {
        setAgentBookings([]);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    loadData();
  }, [authLoading, userId]);

  const favoriteProperties = useMemo(() => {
    if (!user?.favorites) return [];
    return allProperties.filter((p: Property) => user.favorites.includes(p._id || p.id || ''));
  }, [allProperties, user?.favorites]);

  const myListings = useMemo(() => {
    if (!userId) return [];
    return allProperties.filter((p: Property) => {
      const agentId = typeof p.agent === 'object' ? (p.agent as any)._id || (p.agent as any).id : p.agent;
      return String(agentId) === String(userId);
    });
  }, [allProperties, userId]);

  const filteredBrowseProperties = useMemo(() => {
    return allProperties.filter((p: Property) => {
      if (browsePriceType !== 'all' && p.priceType !== browsePriceType) {
        return false;
      }
      if (browseSearch.trim()) {
        const s = browseSearch.toLowerCase();
        const matches =
          p.title.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s) ||
          p.address?.city?.toLowerCase().includes(s) ||
          p.address?.state?.toLowerCase().includes(s) ||
          p.address?.street?.toLowerCase().includes(s) ||
          p.propertyType.toLowerCase().includes(s) ||
          (p.agentInfo?.name || '').toLowerCase().includes(s);
        if (!matches) return false;
      }
      return true;
    });
  }, [allProperties, browsePriceType, browseSearch]);

  const handleStatusChange = async (bookingId: string, status: string) => {
    try {
      const updated = await updateBookingStatus(bookingId, status);
      setAgentBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: updated.status } : b))
      );
      setMyBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: updated.status } : b))
      );
    } catch (err) {
      console.error('Failed to update booking status:', err);
    }
  };

  const handleDeleteListing = async (propId: string) => {
    if (!window.confirm('Are you sure you want to remove this property listing?')) return;
    try {
      await deleteProperty(propId);
      setAllProperties((prev) => prev.filter((p) => (p._id || p.id) !== propId));
    } catch (err) {
      console.error('Failed to delete property:', err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateUserProfile({
        name: profileName,
        phone: profilePhone,
        agency: profileAgency,
        bio: profileBio,
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-slate-500 text-sm">
        Loading your dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* User Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
            alt={user?.name}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-brand-500/20"
          />
          <div>
            <div className="flex items-center justify-center sm:justify-start space-x-2">
              <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-brand-500/20 text-brand-300 capitalize border border-brand-500/30">
                {user?.role}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
            {user?.agency && <p className="text-xs text-amber-400 font-medium">{user.agency}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-all flex items-center space-x-1.5 border border-white/10"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/add-property"
            className="py-3 px-5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List New Property</span>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto scrollbar-none gap-2">
        <button
          onClick={() => setSearchParams({ tab: 'browse' })}
          className={`pb-4 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'browse'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Available Properties ({allProperties.length})</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'bookings' })}
          className={`pb-4 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'bookings'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>My Tour Bookings ({myBookings.length})</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'favorites' })}
          className={`pb-4 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'favorites'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Saved Properties ({favoriteProperties.length})</span>
        </button>

        {(user?.role === 'agent' || user?.role === 'admin' || myListings.length > 0) && (
          <button
            onClick={() => setSearchParams({ tab: 'listings' })}
            className={`pb-4 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'listings'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>My Property Listings ({myListings.length})</span>
          </button>
        )}

        {(user?.role === 'agent' || user?.role === 'admin' || agentBookings.length > 0) && (
          <button
            onClick={() => setSearchParams({ tab: 'requests' })}
            className={`pb-4 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'requests'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Client Tour Requests ({agentBookings.length})</span>
          </button>
        )}

        <button
          onClick={() => setSearchParams({ tab: 'profile' })}
          className={`pb-4 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* Tab 0: Available Properties (All Agent Listings) */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900">
                Properties Listed by Agents ({filteredBrowseProperties.length})
              </h3>
              <p className="text-xs text-slate-500">
                Browse the latest residences published by agents, save favorites, or schedule a viewing tour.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search city, title, agent..."
                  value={browseSearch}
                  onChange={(e) => setBrowseSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 w-full sm:w-56"
                />
              </div>

              <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  onClick={() => setBrowsePriceType('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    browsePriceType === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setBrowsePriceType('sale')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    browsePriceType === 'sale' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Buy
                </button>
                <button
                  onClick={() => setBrowsePriceType('rent')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    browsePriceType === 'rent' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Rent
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-3xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : allProperties.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-slate-200 p-8">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-base font-bold text-slate-800">No properties posted yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                As soon as an agent publishes a property listing, it will appear right here on your dashboard.
              </p>
            </div>
          ) : filteredBrowseProperties.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-slate-200 p-8">
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-base font-bold text-slate-800">No properties matched your search</p>
              <button
                onClick={() => {
                  setBrowseSearch('');
                  setBrowsePriceType('all');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
              >
                Show All Properties ({allProperties.length})
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredBrowseProperties.map((prop) => (
                <PropertyCard key={prop._id || prop.id} property={prop} onBookClick={onBookProperty} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 1: Bookings */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-slate-900">Your Scheduled Property Tours</h3>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500 text-sm">Loading your bookings...</div>
          ) : myBookings.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-slate-200 p-8">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-base font-bold text-slate-800">No scheduled property viewings yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Browse agent-posted properties and click "Tour" to request a guided walkthrough.
              </p>
              <button
                onClick={() => setSearchParams({ tab: 'browse' })}
                className="inline-block px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
              >
                Browse Available Properties
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myBookings.map((b) => {
                const prop = typeof b.property === 'object' ? (b.property as any) : null;
                const agent = typeof b.agent === 'object' ? (b.agent as any) : null;

                return (
                  <div key={b._id} className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            b.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {b.status}
                        </span>

                        <span className="flex items-center space-x-1 text-xs text-slate-500">
                          {b.type === 'video' ? (
                            <>
                              <Video className="w-3.5 h-3.5 text-brand-600" />
                              <span>Live Video Tour</span>
                            </>
                          ) : (
                            <>
                              <MapPin className="w-3.5 h-3.5 text-brand-600" />
                              <span>In-Person Site Visit</span>
                            </>
                          )}
                        </span>
                      </div>

                      <h4 className="font-bold text-base text-slate-900 line-clamp-1">
                        {prop?.title || 'Luxury Residence'}
                      </h4>

                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Date & Slot:</span>
                          <span className="font-semibold text-slate-800">{b.bookingDate} at {b.bookingTime}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Host Agent:</span>
                          <span className="font-semibold text-slate-800">{agent?.name || 'Listing Agent'}</span>
                        </div>
                        {b.notes && (
                          <div className="pt-1 text-slate-500 italic">
                            "{b.notes}"
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      {prop && (
                        <Link
                          to={`/properties/${prop._id || prop.id}`}
                          className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
                        >
                          <span>View Property</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}

                      {b.status !== 'cancelled' && (
                        <button
                          onClick={() => handleStatusChange(b._id, 'cancelled')}
                          className="text-xs text-rose-600 hover:text-rose-700 font-semibold"
                        >
                          Cancel Appointment
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Favorites */}
      {activeTab === 'favorites' && (
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-slate-900">Your Saved Properties ({favoriteProperties.length})</h3>
          {favoriteProperties.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-slate-200 p-8">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-base font-bold text-slate-800">No saved properties yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click the heart icon on any residence to save it to your wishlist for quick access.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {favoriteProperties.map((prop) => (
                <PropertyCard key={prop._id || prop.id} property={prop} onBookClick={onBookProperty} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: My Listings (Agent/Admin) */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-slate-900">Managed Real Estate Listings</h3>
            <Link
              to="/add-property"
              className="py-2 px-4 rounded-xl bg-slate-900 text-white font-semibold text-xs flex items-center space-x-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Listing</span>
            </Link>
          </div>

          {myListings.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-slate-200 p-8">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-base font-bold text-slate-800">You haven't published any listings yet</p>
              <Link to="/add-property" className="inline-block px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold">
                Publish First Listing
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {myListings.map((prop) => {
                const propId = prop._id || prop.id || '';
                return (
                  <div key={propId} className="relative group">
                    <PropertyCard property={prop} onBookClick={onBookProperty} />
                    <div className="mt-2 flex items-center justify-end space-x-2">
                      <Link
                        to={`/edit-property/${propId}`}
                        className="py-1.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center space-x-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Link>
                      <button
                        onClick={() => handleDeleteListing(propId)}
                        className="py-1.5 px-3 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold flex items-center space-x-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Agent Client Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-slate-900">Inbound Client Tour Requests ({agentBookings.length})</h3>

          {agentBookings.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              No tour requests received yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agentBookings.map((b) => {
                const buyer = typeof b.user === 'object' ? (b.user as any) : null;
                const prop = typeof b.property === 'object' ? (b.property as any) : null;

                return (
                  <div key={b._id} className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.status}
                      </span>
                      <span className="text-xs text-slate-500 capitalize">{b.type} Tour</span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-900 text-base">{prop?.title || 'Listing'}</h4>
                      <p className="text-xs text-slate-500">
                        Date: <strong>{b.bookingDate} at {b.bookingTime}</strong>
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <div className="font-bold text-slate-800">Prospective Buyer:</div>
                      <div>Name: {buyer?.name || 'Client'}</div>
                      <div>Email: {buyer?.email || 'N/A'}</div>
                      {buyer?.phone && <div>Phone: {buyer.phone}</div>}
                      {b.notes && <div className="text-slate-500 italic pt-1">Notes: "{b.notes}"</div>}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
                      {b.status !== 'confirmed' && (
                        <button
                          onClick={() => handleStatusChange(b._id, 'confirmed')}
                          className="py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Confirm Tour</span>
                        </button>
                      )}
                      {b.status !== 'cancelled' && (
                        <button
                          onClick={() => handleStatusChange(b._id, 'cancelled')}
                          className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 font-semibold text-xs flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Profile Settings */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <div>
            <h3 className="font-serif text-2xl font-bold text-slate-900">Profile & Agent Settings</h3>
            <p className="text-xs text-slate-500">Keep your contact details up to date for tour requests and notifications.</p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone Number</label>
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Real Estate Agency / Brokerage</label>
              <input
                type="text"
                placeholder="e.g. Apex Luxury Estates"
                value={profileAgency}
                onChange={(e) => setProfileAgency(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Professional Bio</label>
              <textarea
                rows={3}
                placeholder="Describe your advisory background and primary property markets..."
                value={profileBio}
                onChange={(e) => setProfileBio(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            {profileSaved && (
              <p className="text-xs text-emerald-600 font-bold">Profile successfully updated!</p>
            )}

            <button
              type="submit"
              className="py-3 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md transition-colors"
            >
              Save Profile Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
