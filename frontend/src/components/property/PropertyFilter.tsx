import React from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { FilterParams } from '../../types';

interface PropertyFilterProps {
  filters: FilterParams;
  onChange: (filters: FilterParams) => void;
  onReset: () => void;
}

const PROPERTY_TYPES = [
  { label: 'All Types', value: 'all' },
  { label: 'Villas', value: 'villa' },
  { label: 'Penthouses', value: 'penthouse' },
  { label: 'Houses', value: 'house' },
  { label: 'Apartments', value: 'apartment' },
  { label: 'Condos', value: 'condo' },
  { label: 'Townhouses', value: 'townhouse' },
  { label: 'Commercial', value: 'commercial' },
];

export const PropertyFilter: React.FC<PropertyFilterProps> = ({ filters, onChange, onReset }) => {
  const handleChange = (key: keyof FilterParams, value: any) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/80 mb-8 space-y-5">
      {/* Search Input & Transaction Type */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by city (e.g. Los Angeles, New York), address or keyword..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Buy / Rent Switch */}
        <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200 flex-shrink-0">
          <button
            onClick={() => handleChange('priceType', 'all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              !filters.priceType || filters.priceType === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          <button
            onClick={() => handleChange('priceType', 'sale')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              filters.priceType === 'sale'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => handleChange('priceType', 'rent')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              filters.priceType === 'rent'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rent
          </button>
        </div>
      </div>

      {/* Property Type Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
        {PROPERTY_TYPES.map((type) => {
          const isSelected = (!filters.propertyType && type.value === 'all') || filters.propertyType === type.value;
          return (
            <button
              key={type.value}
              onClick={() => handleChange('propertyType', type.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {type.label}
            </button>
          );
        })}
      </div>

      {/* Advanced Filter Row (Price, Beds, Baths, Sort) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100 items-center">
        {/* Min Price */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Min Price</label>
          <input
            type="number"
            placeholder="$ Min"
            value={filters.minPrice || ''}
            onChange={(e) => handleChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Max Price */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Max Price</label>
          <input
            type="number"
            placeholder="$ Max"
            value={filters.maxPrice || ''}
            onChange={(e) => handleChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Bedrooms */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Bedrooms</label>
          <select
            value={filters.bedrooms || 'all'}
            onChange={(e) => handleChange('bedrooms', e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
          >
            <option value="all">Any Beds</option>
            <option value="1">1+ Bed</option>
            <option value="2">2+ Beds</option>
            <option value="3">3+ Beds</option>
            <option value="4">4+ Beds</option>
            <option value="5">5+ Beds</option>
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Sort By</label>
          <select
            value={filters.sortBy || 'newest'}
            onChange={(e) => handleChange('sortBy', e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
          >
            <option value="newest">Newest Listed</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>

        {/* Reset Button */}
        <div className="col-span-2 sm:col-span-4 lg:col-span-1 flex items-end">
          <button
            onClick={onReset}
            className="w-full py-2 px-3 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
