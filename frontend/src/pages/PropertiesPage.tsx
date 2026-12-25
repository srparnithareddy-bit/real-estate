import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchProperties } from '../services/api';
import { Property, FilterParams } from '../types';
import { PropertyCard } from '../components/property/PropertyCard';
import { PropertyFilter } from '../components/property/PropertyFilter';
import { Compass, Sparkles, Building2 } from 'lucide-react';

interface PropertiesPageProps {
  onBookProperty: (property: Property) => void;
  onOpenAISearch: () => void;
}

export const PropertiesPage: React.FC<PropertiesPageProps> = ({ onBookProperty, onOpenAISearch }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Parse filters from URL
  const filters: FilterParams = {
    search: searchParams.get('search') || '',
    propertyType: searchParams.get('propertyType') || 'all',
    priceType: searchParams.get('priceType') || 'all',
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    bedrooms: searchParams.get('bedrooms') || 'all',
    bathrooms: searchParams.get('bathrooms') || 'all',
    sortBy: searchParams.get('sortBy') || 'newest',
  };

  const handleFilterChange = (newFilters: FilterParams) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val !== undefined && val !== '' && val !== 'all') {
        params.set(key, String(val));
      }
    });
    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchProperties(filters);
        setProperties(data);
      } catch (err) {
        console.error('Error fetching properties:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [searchParams]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4 text-brand-600" />
            <span>Market Explorer</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
            Browse All Real Estate Listings
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Filter through our curated inventory of luxury villas, penthouses, modern condominiums, and commercial estates.
          </p>
        </div>

        <button
          onClick={onOpenAISearch}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 shadow-sm transition-all font-semibold text-xs sm:text-sm self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
          <span>Need Help? Search with AI</span>
        </button>
      </div>

      {/* Filter Component */}
      <PropertyFilter filters={filters} onChange={handleFilterChange} onReset={handleResetFilters} />

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 font-medium">
        <span>
          Showing <strong className="text-slate-900">{properties.length}</strong> available residences
        </span>
      </div>

      {/* Grid or Loader */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-3xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="py-20 text-center space-y-4 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No properties matched this filter</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {filters.priceType === 'sale' ? (
              <span>
                You currently have <strong>"Buy"</strong> selected. Your listings were posted under <strong>"Rent"</strong>!
              </span>
            ) : filters.priceType === 'rent' ? (
              <span>
                You currently have <strong>"Rent"</strong> selected. Try switching to <strong>"Buy"</strong> or <strong>"All"</strong>.
              </span>
            ) : (
              <span>Try adjusting your price range, property type, or keyword filters.</span>
            )}
          </p>
          <div className="flex flex-wrap gap-2 justify-center pt-2">
            {filters.priceType === 'sale' && (
              <button
                onClick={() => handleFilterChange({ ...filters, priceType: 'rent' })}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
              >
                Switch to Rent Listings
              </button>
            )}
            {filters.priceType === 'rent' && (
              <button
                onClick={() => handleFilterChange({ ...filters, priceType: 'sale' })}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition-all"
              >
                Switch to Buy Listings
              </button>
            )}
            <button
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
            >
              Show All Properties
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((prop) => (
            <PropertyCard key={prop._id || prop.id} property={prop} onBookClick={onBookProperty} />
          ))}
        </div>
      )}
    </div>
  );
};
