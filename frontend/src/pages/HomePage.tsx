import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Clock,
  Compass,
  Building2,
  ChevronRight,
  Calculator,
  CheckCircle,
  PlusCircle,
} from 'lucide-react';
import { fetchProperties } from '../services/api';
import { Property } from '../types';
import { PropertyCard } from '../components/property/PropertyCard';

interface HomePageProps {
  onOpenAISearch: () => void;
  onOpenAIValuation: () => void;
  onBookProperty: (property: Property) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenAISearch,
  onOpenAIValuation,
  onBookProperty,
}) => {
  const navigate = useNavigate();
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [recentProperties, setRecentProperties] = useState<Property[]>([]);
  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState('all');
  const [priceType, setPriceType] = useState<'sale' | 'rent'>('sale');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProperties = async () => {
      try {
        setLoading(true);
        const data = await fetchProperties();
        const featured = data.filter((p: Property) => p.featured);
        // If specific featured listings exist use them, otherwise show the latest agent-posted properties
        setFeaturedProperties(featured.length > 0 ? featured.slice(0, 3) : data.slice(0, 3));
        setRecentProperties(data.slice(0, 6));
      } catch (err) {
        console.error('Failed to load properties for home page:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProperties();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity.trim()) params.append('search', searchCity.trim());
    if (searchType !== 'all') params.append('propertyType', searchType);
    if (priceType) params.append('priceType', priceType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative min-h-[640px] lg:min-h-[700px] flex items-center justify-center overflow-hidden bg-slate-950 text-white">
        {/* Background Image with Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
            alt="Luxury Architecture"
            className="w-full h-full object-cover opacity-35 scale-105 animate-pulse duration-[10000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-amber-300 shadow-sm animate-in fade-in duration-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>AI-Powered Real Estate Platform</span>
          </div>

          {/* Heading */}
          <div className="space-y-4">
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1]">
              Discover Extraordinary <br />
              <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-amber-200">
                Residences & Estates
              </span>
            </h1>
            <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed font-light">
              Explore curated luxury listings, schedule private in-person or live video tours, and use conversational AI to locate your ideal home.
            </p>
          </div>

          {/* Main Hero Search Box */}
          <div className="max-w-3xl mx-auto bg-white/95 backdrop-blur-xl p-3 sm:p-4 rounded-3xl shadow-2xl border border-white/30 text-slate-800">
            {/* Tabs (Buy / Rent) */}
            <div className="flex items-center justify-start space-x-2 mb-3 px-2">
              <button
                type="button"
                onClick={() => setPriceType('sale')}
                className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  priceType === 'sale'
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-100'
                }`}
              >
                Buy Properties
              </button>
              <button
                type="button"
                onClick={() => setPriceType('rent')}
                className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  priceType === 'rent'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-100'
                }`}
              >
                Rent Residences
              </button>

              <button
                type="button"
                onClick={onOpenAISearch}
                className="ml-auto hidden sm:flex items-center space-x-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-full transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Search with Natural Language</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Enter city, neighborhood or address..."
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 placeholder:text-slate-400"
                />
              </div>

              <div className="w-full sm:w-44">
                <select
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                >
                  <option value="all">All Types</option>
                  <option value="villa">Villas</option>
                  <option value="penthouse">Penthouses</option>
                  <option value="house">Houses</option>
                  <option value="apartment">Apartments</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              <button
                type="submit"
                className="py-3.5 px-7 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md shadow-brand-500/20 transition-all flex items-center justify-center space-x-2"
              >
                <span>Find Homes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-6 border-t border-white/10 text-white">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">$2.8B+</div>
              <div className="text-xs text-slate-400 mt-0.5">Properties Brokered</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">1,400+</div>
              <div className="text-xs text-slate-400 mt-0.5">Verified Listings</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">99.4%</div>
              <div className="text-xs text-slate-400 mt-0.5">Viewing Satisfaction</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">24/7</div>
              <div className="text-xs text-slate-400 mt-0.5">AI Concierge Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold tracking-widest text-brand-600 uppercase">
              Curated Masterpieces
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
              Featured Exclusive Residences
            </h2>
          </div>
          <Link
            to="/properties"
            className="mt-4 md:mt-0 inline-flex items-center space-x-1.5 text-sm font-bold text-brand-600 hover:text-brand-700 transition-colors"
          >
            <span>View All Listings</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 rounded-3xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : featuredProperties.length === 0 ? (
          <div className="py-16 text-center space-y-4 bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Building2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No In-Built Properties Found</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              The platform is completely clean with zero pre-loaded sample data. As soon as you or your users publish properties, they will appear here live.
            </p>
            <Link
              to="/add-property"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List Your First Property</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProperties.map((prop) => (
              <PropertyCard key={prop._id || prop.id} property={prop} onBookClick={onBookProperty} />
            ))}
          </div>
        )}
      </section>

      {/* AI Interactive Feature Callout Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-brand-950 text-white p-8 sm:p-12 shadow-2xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 pointer-events-none">
            <Building2 className="w-full h-full text-white/10 -mr-20 -mb-20" />
          </div>

          <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Intelligent Search & Valuation Suite</span>
            </div>

            <h3 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              Let Artificial Intelligence Locate & Value Your Real Estate
            </h3>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Don't compromise with rigid checkboxes. Type sentences like "Modern 4 bedroom villa in Miami with boat dock under 5 million" and let our model rank listings instantly.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={onOpenAISearch}
                className="py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Try AI Natural Search</span>
              </button>

              <button
                onClick={onOpenAIValuation}
                className="py-3 px-6 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm backdrop-blur-md transition-all flex items-center space-x-2"
              >
                <Calculator className="w-4 h-4 text-brand-300" />
                <span>AI Price Valuation Tool</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Platform Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-bold tracking-widest text-brand-600 uppercase">
            The EstateLuxe Difference
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
            Engineered For The Discerning Homeowner
          </h2>
          <p className="text-slate-600 text-sm">
            Everything you need from initial search to property handover, unified in one platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">100% Verified Real Estate</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every home is vetted by our accredited brokerage team, with verified architectural deeds, square footage, and title inspection reports.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Instant Viewing Booking</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Choose your preferred date and time slot. Request either an in-person private tour or a live, interactive video walkthrough with the agent.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Predictive Market Intelligence</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Access neighborhood appreciation data, historical price comps, walkability scores, and school ratings powered by deep market metrics.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Properties Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold tracking-widest text-brand-600 uppercase">
              Fresh On Market
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
              Explore Available Properties
            </h2>
          </div>
          <Link
            to="/properties"
            className="mt-4 md:mt-0 inline-flex items-center space-x-1.5 text-sm font-bold text-brand-600 hover:text-brand-700 transition-colors"
          >
            <span>Explore All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {recentProperties.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm bg-white rounded-3xl border border-slate-200/80 p-8">
            No properties published yet. Your added listings will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recentProperties.map((prop) => (
              <PropertyCard key={prop._id || prop.id} property={prop} onBookClick={onBookProperty} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
