import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Bed,
  Bath,
  Square,
  Calendar,
  MapPin,
  Heart,
  Share2,
  Phone,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
  CheckCircle2,
  Compass,
  ArrowLeft,
  Building,
} from 'lucide-react';
import { fetchPropertyById, toggleFavoriteProperty, addPropertyReview, fetchNeighborhoodInsights } from '../services/api';
import { Property, Review } from '../types';
import { useAuth } from '../context/AuthContext';

interface PropertyDetailPageProps {
  onBookProperty: (property: Property) => void;
}

export const PropertyDetailPage: React.FC<PropertyDetailPageProps> = ({ onBookProperty }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isFavorite, toggleFavoriteLocal } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [neighborhood, setNeighborhood] = useState<any>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Review submission state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const { property: p, reviews: r } = await fetchPropertyById(id);
        setProperty(p);
        setReviews(r);

        // Fetch neighborhood AI insights for the city
        const nInsights = await fetchNeighborhoodInsights(p.address.city);
        setNeighborhood(nInsights);
      } catch (err) {
        console.error('Error fetching property detail:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-600">Loading property details...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Property Not Found</h2>
        <p className="text-slate-500 text-sm">The listing you are looking for may have been removed or sold.</p>
        <Link to="/properties" className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-sm">
          Browse Other Listings
        </Link>
      </div>
    );
  }

  const propId = property._id || property.id || '';
  const favorited = isFavorite(propId);

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    toggleFavoriteLocal(propId);
    await toggleFavoriteProperty(propId);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!comment.trim()) return;

    try {
      setSubmittingReview(true);
      const newRev = await addPropertyReview(propId, rating, comment);
      setReviews([newRev, ...reviews]);
      setComment('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(property.price);

  const images = property.images?.length
    ? property.images
    : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <Link
          to="/properties"
          className="inline-flex items-center space-x-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Listings</span>
        </Link>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleFavorite}
            className={`p-2.5 rounded-full border transition-all ${
              favorited
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-rose-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Title & Price Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                property.priceType === 'rent'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-brand-100 text-brand-800'
              }`}
            >
              {property.priceType === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 capitalize">
              {property.propertyType}
            </span>
            {property.featured && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                Featured
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            {property.title}
          </h1>
          <p className="flex items-center text-sm text-slate-600 mt-2">
            <MapPin className="w-4 h-4 mr-1 text-brand-600 flex-shrink-0" />
            <span>
              {property.address.street}, {property.address.city}, {property.address.state}{' '}
              {property.address.zipCode}, {property.address.country}
            </span>
          </p>
        </div>

        <div className="lg:text-right">
          <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            {formattedPrice}
            {property.priceType === 'rent' && (
              <span className="text-sm font-normal text-slate-500"> / month</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Est. ${(property.price / (property.areaSqFt || 1000)).toFixed(0)} / sq ft
          </p>
        </div>
      </div>

      {/* Gallery Section */}
      <div className="space-y-4">
        {/* Main large image */}
        <div className="relative aspect-[16/9] lg:aspect-[21/9] rounded-3xl overflow-hidden bg-slate-900 shadow-xl">
          <img
            src={images[activeImageIndex]}
            alt={property.title}
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-medium">
            Photo {activeImageIndex + 1} of {images.length}
          </div>
        </div>

        {/* Thumbnails Row */}
        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
            {images.map((img: string, idx: number) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-28 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                  activeImageIndex === idx
                    ? 'border-brand-600 scale-95 shadow-md'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Grid: Details Left, Agent & Tour Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column (Specs, Description, Amenities, Neighborhood, Reviews) */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Key Specs Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm text-center">
            <div className="p-3 rounded-2xl bg-slate-50 space-y-1">
              <Bed className="w-5 h-5 text-brand-600 mx-auto" />
              <div className="text-xl font-bold text-slate-900">{property.bedrooms}</div>
              <div className="text-xs text-slate-500">Bedrooms</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 space-y-1">
              <Bath className="w-5 h-5 text-brand-600 mx-auto" />
              <div className="text-xl font-bold text-slate-900">{property.bathrooms}</div>
              <div className="text-xs text-slate-500">Bathrooms</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 space-y-1">
              <Square className="w-5 h-5 text-brand-600 mx-auto" />
              <div className="text-xl font-bold text-slate-900">{property.areaSqFt.toLocaleString()}</div>
              <div className="text-xs text-slate-500">Square Feet</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 space-y-1">
              <Calendar className="w-5 h-5 text-brand-600 mx-auto" />
              <div className="text-xl font-bold text-slate-900">{property.yearBuilt || 2023}</div>
              <div className="text-xs text-slate-500">Year Built</div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold text-slate-900">About This Residence</h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Features Checklist */}
          {property.features && property.features.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-serif text-2xl font-bold text-slate-900">Luxury Amenities & Inclusions</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.features.map((feat: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center space-x-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="font-medium">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Neighborhood Intelligence Card */}
          {neighborhood && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white space-y-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                    AI Neighborhood Intelligence: {property.address.city}
                  </h3>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300">
                  Live Index
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                "{neighborhood.vibe}"
              </p>

              {/* Score Metric Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                  <div className="text-2xl font-black text-amber-400">{neighborhood.walkScore}/100</div>
                  <div className="text-[11px] text-slate-400">Walkability</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                  <div className="text-2xl font-black text-brand-400">{neighborhood.transitScore}/100</div>
                  <div className="text-[11px] text-slate-400">Transit Access</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                  <div className="text-2xl font-black text-emerald-400">{neighborhood.schoolsRating}/10</div>
                  <div className="text-[11px] text-slate-400">School Rating</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                  <div className="text-2xl font-black text-indigo-400">{neighborhood.safetyRating}</div>
                  <div className="text-[11px] text-slate-400">Safety Index</div>
                </div>
              </div>

              {/* Highlights */}
              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-300">
                <span className="font-semibold text-slate-400 uppercase tracking-wider text-[11px]">
                  Local Corridor Highlights:
                </span>
                {neighborhood.highlights?.map((h: string, i: number) => (
                  <div key={i} className="flex items-start space-x-2">
                    <Compass className="w-3.5 h-3.5 text-brand-400 flex-shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews & Ratings Section */}
          <div className="space-y-6 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl font-bold text-slate-900">
                  Resident & Visitor Reviews ({reviews.length})
                </h3>
                <p className="text-xs text-slate-500">Verified feedback from community tours</p>
              </div>
            </div>

            {/* Submit Review Box */}
            <form onSubmit={handleReviewSubmit} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Leave a Review or Tour Feedback</span>
                {/* Rating Stars */}
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1 focus:outline-none"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          rating >= star ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                placeholder="Share details about the property condition, views, natural light, neighborhood noise..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
              />

              {reviewSuccess && (
                <p className="text-xs text-emerald-600 font-semibold">Thank you! Review published.</p>
              )}

              <button
                type="submit"
                disabled={submittingReview}
                className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
              >
                {submittingReview ? 'Posting...' : 'Post Review'}
              </button>
            </form>

            {/* Reviews List */}
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev._id} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={rev.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                        alt={rev.userName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{rev.userName}</div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center text-amber-400 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                      <span>{rev.rating}.0</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Action & Agent Contact Card */}
        <div className="space-y-6">
          <div className="sticky top-28 space-y-6">
            
            {/* Schedule Tour Card */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-5">
              <div className="space-y-1">
                <h4 className="text-lg font-bold text-slate-900">Interested in this property?</h4>
                <p className="text-xs text-slate-500">
                  Book an in-person site walkthrough or interactive virtual video viewing with the listing broker.
                </p>
              </div>

              <button
                onClick={() => onBookProperty(property)}
                className="w-full py-4 px-6 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center space-x-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule Private Tour</span>
              </button>

              <div className="text-center">
                <span className="text-[11px] text-slate-400 flex items-center justify-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Free booking • No obligation • Instant confirmation</span>
                </span>
              </div>
            </div>

            {/* Agent Info Card */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Exclusive Listing Agent
              </span>

              <div className="flex items-center space-x-3">
                <img
                  src={
                    property.agentInfo?.avatar ||
                    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={property.agentInfo?.name || 'Agent'}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-100"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{property.agentInfo?.name || 'Sarah Jenkins'}</h4>
                  <p className="text-xs font-semibold text-brand-600">{property.agentInfo?.agency || 'Apex Luxury Estates'}</p>
                  <p className="text-[11px] text-slate-400">Senior Real Estate Advisor</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{property.agentInfo?.phone || '+1 (555) 234-5678'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{property.agentInfo?.email || 'sarah.agent@realestate.com'}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
