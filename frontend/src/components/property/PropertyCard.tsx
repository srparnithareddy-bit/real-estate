import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bed, Bath, Square, MapPin, Heart, Calendar } from 'lucide-react';
import { Property } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { toggleFavoriteProperty } from '../../services/api';

interface PropertyCardProps {
  property: Property;
  onBookClick?: (property: Property) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onBookClick }) => {
  const { user, isFavorite, toggleFavoriteLocal } = useAuth();
  const navigate = useNavigate();
  const propId = property._id || property.id || '';
  const favorited = isFavorite(propId);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }

    try {
      toggleFavoriteLocal(propId);
      await toggleFavoriteProperty(propId);
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleBook = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onBookClick) {
      onBookClick(property);
    } else {
      navigate(`/properties/${propId}`);
    }
  };

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(property.price);

  const primaryImage =
    property.images && property.images.length > 0
      ? property.images[0]
      : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-card hover:shadow-xl transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={primaryImage}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

        {/* Badges Top Left */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 items-center">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm backdrop-blur-md ${
              property.priceType === 'rent'
                ? 'bg-emerald-500/90 text-white'
                : 'bg-brand-600/90 text-white'
            }`}
          >
            {property.priceType === 'rent' ? 'For Rent' : 'For Sale'}
          </span>

          {property.featured && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-400 text-amber-950 shadow-sm">
              Featured
            </span>
          )}

          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-black/40 text-white backdrop-blur-md capitalize">
            {property.propertyType}
          </span>
        </div>

        {/* Favorite Heart Button */}
        <button
          onClick={handleToggleFavorite}
          aria-label="Add to favorites"
          className={`absolute top-3.5 right-3.5 p-2.5 rounded-full backdrop-blur-md transition-transform duration-200 active:scale-90 shadow-md ${
            favorited
              ? 'bg-rose-500 text-white'
              : 'bg-white/80 hover:bg-white text-slate-700 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${favorited ? 'fill-white' : ''}`} />
        </button>

        {/* Price on Image Bottom Left */}
        <div className="absolute bottom-3.5 left-3.5 text-white">
          <div className="text-xl sm:text-2xl font-extrabold tracking-tight drop-shadow-md">
            {formattedPrice}
            {property.priceType === 'rent' && (
              <span className="text-xs font-normal text-slate-200"> / month</span>
            )}
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location */}
          <div className="flex items-center text-xs font-medium text-slate-600 mb-1.5">
            <MapPin className="w-3.5 h-3.5 mr-1 text-brand-600 flex-shrink-0" />
            <span className="truncate">
              {property.address.street}, {property.address.city}, {property.address.state}
            </span>
          </div>

          {/* Title */}
          <Link to={`/properties/${propId}`} className="block">
            <h3 className="font-bold text-slate-900 text-lg leading-snug group-hover:text-brand-600 transition-colors line-clamp-1">
              {property.title}
            </h3>
          </Link>

          {/* Key Specs */}
          <div className="grid grid-cols-3 gap-2 py-3.5 my-3 border-y border-slate-100 text-slate-600 text-xs">
            <div className="flex items-center space-x-1.5">
              <Bed className="w-4 h-4 text-slate-600 flex-shrink-0" />
              <span>
                <strong className="text-slate-800">{property.bedrooms}</strong> Beds
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Bath className="w-4 h-4 text-slate-600 flex-shrink-0" />
              <span>
                <strong className="text-slate-800">{property.bathrooms}</strong> Baths
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Square className="w-4 h-4 text-slate-600 flex-shrink-0" />
              <span className="truncate">
                <strong className="text-slate-800">{property.areaSqFt.toLocaleString()}</strong> sqft
              </span>
            </div>
          </div>
        </div>

        {/* Action Bottom */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2">
            <img
              src={
                property.agentInfo?.avatar ||
                'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=100&q=80'
              }
              alt={property.agentInfo?.name || 'Agent'}
              className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
            />
            <span className="text-xs font-medium text-slate-600 max-w-[100px] truncate">
              {property.agentInfo?.name?.split(' ')[0] || 'Agent'}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleBook}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-brand-600 text-white transition-colors flex items-center space-x-1"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Tour</span>
            </button>
            <Link
              to={`/properties/${propId}`}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 bg-white hover:bg-slate-50 transition-colors"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
