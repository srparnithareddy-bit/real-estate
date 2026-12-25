import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Upload,
  Plus,
  Trash2,
  Building2,
  DollarSign,
  ArrowLeft,
  CheckCircle,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Navigation,
} from 'lucide-react';
import {
  createProperty,
  updateProperty,
  fetchPropertyById,
  uploadPropertyImages,
  validateLocationAPI,
} from '../services/api';
import { Property } from '../types';
import { useAuth } from '../context/AuthContext';

const PROPERTY_TYPES = ['villa', 'penthouse', 'house', 'apartment', 'condo', 'townhouse', 'commercial'];
const COMMON_FEATURES = [
  'Infinity Pool',
  'Swimming Pool',
  'Panoramic Views',
  'Rooftop Terrace',
  'Private Dock',
  'Waterfront',
  'Smart Home',
  'Wine Cellar',
  'Home Theater',
  'Tesla Powerwall',
  'Solar Panels',
  'Private Garden',
  'EV Charger',
  'Gym',
  'Concierge',
  'Valet Parking',
  'Fireplace',
];

export const AddEditPropertyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [priceType, setPriceType] = useState<'sale' | 'rent'>('sale');
  const [propertyType, setPropertyType] = useState('villa');
  const [status, setStatus] = useState<'available' | 'pending' | 'sold' | 'rented'>('available');
  const [bedrooms, setBedrooms] = useState<number | ''>(4);
  const [bathrooms, setBathrooms] = useState<number | ''>(4);
  const [areaSqFt, setAreaSqFt] = useState<number | ''>(3500);
  const [yearBuilt, setYearBuilt] = useState<number | ''>(2024);

  // Address
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('USA');

  // Images & Features
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [featured, setFeatured] = useState(false);

  // Real Location Verification State
  const [locationStatus, setLocationStatus] = useState<'idle' | 'verifying' | 'valid' | 'invalid'>('idle');
  const [locationDetails, setLocationDetails] = useState<{ formatted?: string; lat?: number; lng?: number; error?: string }>({});

  const handleVerifyLocation = async (customCity?: string, customStreet?: string) => {
    const targetCity = customCity !== undefined ? customCity : city;
    const targetStreet = customStreet !== undefined ? customStreet : street;

    if (!targetCity || targetCity.trim().length < 2) {
      setLocationStatus('invalid');
      setLocationDetails({ error: 'Please enter a valid real city name.' });
      return false;
    }

    try {
      setLocationStatus('verifying');
      const res = await validateLocationAPI({
        street: targetStreet,
        city: targetCity,
        state,
        zipCode,
        country,
      });

      if (res.success) {
        setLocationStatus('valid');
        setLocationDetails({
          formatted: res.formattedAddress,
          lat: res.lat,
          lng: res.lng,
        });
        return true;
      } else {
        setLocationStatus('invalid');
        setLocationDetails({
          error: res.errorMessage || `"${targetCity}" was not recognized as a real world city on global geographical maps.`,
        });
        return false;
      }
    } catch {
      setLocationStatus('invalid');
      setLocationDetails({ error: 'Location verification failed. Please enter a genuine real-world city.' });
      return false;
    }
  };

  const [loading, setLoading] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (isEditing && id) {
      const load = async () => {
        try {
          const { property } = await fetchPropertyById(id);
          setTitle(property.title);
          setDescription(property.description);
          setPrice(property.price);
          setPriceType(property.priceType);
          setPropertyType(property.propertyType);
          setStatus(property.status);
          setBedrooms(property.bedrooms);
          setBathrooms(property.bathrooms);
          setAreaSqFt(property.areaSqFt);
          setYearBuilt(property.yearBuilt);
          setStreet(property.address.street);
          setCity(property.address.city);
          setState(property.address.state);
          setZipCode(property.address.zipCode);
          setCountry(property.address.country || 'USA');
          setImages(property.images || []);
          setSelectedFeatures(property.features || []);
          setFeatured(property.featured);
        } catch (err) {
          console.error('Failed to load property for editing:', err);
        }
      };
      load();
    }
  }, [id, user]);

  const handleAddImageUrl = () => {
    if (imageUrlInput.trim()) {
      setImages([...images, imageUrlInput.trim()]);
      setImageUrlInput('');
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploadingFiles(true);
      const urls = await uploadPropertyImages(Array.from(files));
      setImages([...images, ...urls]);
    } catch (err) {
      console.error('Failed to upload file:', err);
      alert('Failed to upload images.');
    } finally {
      setUploadingFiles(false);
    }
  };

  const toggleFeature = (feat: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !street || !city) {
      setError('Please fill in listing title, price, street address, and city.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Enforce Real Location Verification Before Submission
      let isRealLocation = locationStatus === 'valid';
      if (!isRealLocation) {
        isRealLocation = await handleVerifyLocation();
      }

      if (!isRealLocation) {
        setError(
          locationDetails.error ||
            'Submission Blocked: Location must be verified as a genuine real-world city and address before publishing.'
        );
        setLoading(false);
        return;
      }

      const payload: Partial<Property> = {
        title,
        description,
        price: Number(price),
        priceType,
        propertyType: propertyType as any,
        status,
        bedrooms: Number(bedrooms || 1),
        bathrooms: Number(bathrooms || 1),
        areaSqFt: Number(areaSqFt || 1000),
        yearBuilt: Number(yearBuilt || 2024),
        address: {
          street,
          city,
          state,
          zipCode,
          country,
        },
        location: {
          lat: locationDetails.lat || 34.0522,
          lng: locationDetails.lng || -118.2437,
        },
        images: images.length ? images : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
        features: selectedFeatures,
        featured,
      };

      if (isEditing && id) {
        await updateProperty(id, payload);
        navigate(`/properties/${id}`);
      } else {
        const created = await createProperty(payload);
        navigate(`/properties/${created._id || created.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save property listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/dashboard?tab=listings"
          className="inline-flex items-center space-x-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">
            {isEditing ? 'Edit Real Estate Listing' : 'Publish New Luxury Listing'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Provide comprehensive architectural specs, high-resolution imagery, and verified details to attract qualified buyers.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* General Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Basic Information
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Listing Title *
              </label>
              <input
                type="text"
                placeholder="e.g. The Glass Horizon Villa with Panoramic Skyline Views"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Property Description *
              </label>
              <textarea
                rows={4}
                placeholder="Describe architectural style, views, lighting, custom interior millwork, smart systems, and recent renovations..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Price ($ USD) *
                </label>
                <input
                  type="number"
                  placeholder="3450000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Transaction Type
                </label>
                <select
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value as any)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                >
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent (Monthly)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Property Classification
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm capitalize focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t} className="capitalize">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Property Specifications
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min="0"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min="1"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Interior Sq. Ft.
                </label>
                <input
                  type="number"
                  min="100"
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Year Built
                </label>
                <input
                  type="number"
                  min="1800"
                  max="2030"
                  value={yearBuilt}
                  onChange={(e) => setYearBuilt(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Location Address */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                  <MapPin className="w-4 h-4 text-brand-600" />
                  <span>Real Geographical Location *</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Every property must have a verified, genuine geographical location before publishing.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleVerifyLocation()}
                disabled={locationStatus === 'verifying'}
                className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{locationStatus === 'verifying' ? 'Verifying...' : 'Verify Real Address'}</span>
              </button>
            </div>

            {/* Quick real city presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Quick Select Verified Real Cities:</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { city: 'Los Angeles', state: 'CA', country: 'USA' },
                  { city: 'New York', state: 'NY', country: 'USA' },
                  { city: 'Miami', state: 'FL', country: 'USA' },
                  { city: 'Austin', state: 'TX', country: 'USA' },
                  { city: 'San Francisco', state: 'CA', country: 'USA' },
                  { city: 'Chicago', state: 'IL', country: 'USA' },
                  { city: 'Seattle', state: 'WA', country: 'USA' },
                  { city: 'Boston', state: 'MA', country: 'USA' },
                  { city: 'London', state: 'Greater London', country: 'United Kingdom' },
                  { city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates' },
                  { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
                ].map((item) => (
                  <button
                    key={item.city}
                    type="button"
                    onClick={() => {
                      setCity(item.city);
                      setState(item.state);
                      setCountry(item.country);
                      handleVerifyLocation(item.city, street);
                    }}
                    className="px-2.5 py-1 text-xs rounded-full bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-700 border border-slate-200 transition-colors"
                  >
                    + {item.city}
                  </button>
                ))}
              </div>
            </div>

            {/* Verification Status Card */}
            {locationStatus === 'valid' && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1 animate-in fade-in">
                <div className="flex items-center space-x-2 font-bold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Real Geographical Location Verified!</span>
                </div>
                <div className="text-emerald-700 text-[11px] pl-6 truncate">
                  {locationDetails.formatted || `${city}, ${state} ${country}`}
                </div>
                {locationDetails.lat && (
                  <div className="text-emerald-600 text-[10px] pl-6 font-mono">
                    Coordinates: Lat {locationDetails.lat.toFixed(4)}, Lng {locationDetails.lng?.toFixed(4)}
                  </div>
                )}
              </div>
            )}

            {locationStatus === 'invalid' && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1 animate-in fade-in">
                <div className="flex items-center space-x-2 font-bold text-rose-900">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>Unverified / Fake Location Detected</span>
                </div>
                <div className="text-rose-700 text-[11px] pl-6">
                  {locationDetails.error || 'The entered location was not found on global geographical maps. Please enter a genuine real-world city and address.'}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1842 Panorama Crest Way"
                  value={street}
                  onChange={(e) => {
                    setStreet(e.target.value);
                    if (locationStatus !== 'idle') setLocationStatus('idle');
                  }}
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  City (Real City Name) *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Los Angeles, New York, Mumbai"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    if (locationStatus !== 'idle') setLocationStatus('idle');
                  }}
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  State / Region
                </label>
                <input
                  type="text"
                  placeholder="e.g. CA, NY, Maharashtra"
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    if (locationStatus !== 'idle') setLocationStatus('idle');
                  }}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Postal / Zip Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. 90069"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    if (locationStatus !== 'idle') setLocationStatus('idle');
                  }}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Photo Gallery & Upload */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Imagery & Uploads
            </h3>

            {/* URL input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Paste high-res image URL (e.g. Unsplash or CDN URL)..."
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="py-2.5 px-4 rounded-xl bg-slate-900 text-white font-semibold text-xs flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add URL</span>
              </button>
            </div>

            {/* File Upload drag area */}
            <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 text-center hover:bg-slate-50 transition-colors">
              <label className="cursor-pointer space-y-2 block">
                <Upload className="w-8 h-8 text-brand-600 mx-auto" />
                <span className="text-xs font-semibold text-slate-700 block">
                  {uploadingFiles ? 'Uploading images to server...' : 'Click to upload property photos from device'}
                </span>
                <span className="text-[11px] text-slate-400 block">JPEG, PNG, WebP up to 10MB</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Thumbnails list */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {images.map((img, idx) => (
                  <div key={idx} className="relative aspect-video rounded-xl overflow-hidden group border border-slate-200">
                    <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Amenities & Badges */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Amenities & Inclusions
            </h3>

            <div className="flex flex-wrap gap-2">
              {COMMON_FEATURES.map((feat) => {
                const active = selectedFeatures.includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleFeature(feat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? 'bg-brand-50 border-brand-500 text-brand-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {feat}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex items-center space-x-2">
              <input
                type="checkbox"
                id="featuredCheck"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 text-brand-600 rounded"
              />
              <label htmlFor="featuredCheck" className="text-xs font-semibold text-slate-700">
                Mark as "Featured Listing" (promoted on homepage carousel)
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <Link
              to="/dashboard"
              className="py-3 px-5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="py-3 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition-all disabled:opacity-50"
            >
              {loading
                ? 'Saving Listing...'
                : isEditing
                ? 'Save Listing Changes'
                : 'Publish Luxury Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
