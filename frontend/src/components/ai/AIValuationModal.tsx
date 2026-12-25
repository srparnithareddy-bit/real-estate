import React, { useState } from 'react';
import { X, Calculator, TrendingUp, CheckCircle2, DollarSign, Building } from 'lucide-react';
import { calculateAIValuation } from '../../services/api';

interface AIValuationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CITIES = ['Los Angeles', 'New York', 'Miami', 'Austin', 'Boston', 'Seattle'];
const PROPERTY_TYPES = ['villa', 'penthouse', 'house', 'apartment', 'condo', 'townhouse'];
const AVAILABLE_FEATURES = [
  'Swimming Pool',
  'Panoramic Views',
  'Rooftop Terrace',
  'Private Dock',
  'Smart Home',
  'Wine Cellar',
  'Tesla Powerwall',
  'Private Garden',
];

export const AIValuationModal: React.FC<AIValuationModalProps> = ({ isOpen, onClose }) => {
  const [city, setCity] = useState(CITIES[0]);
  const [propertyType, setPropertyType] = useState(PROPERTY_TYPES[0]);
  const [areaSqFt, setAreaSqFt] = useState(3500);
  const [bedrooms, setBedrooms] = useState(4);
  const [bathrooms, setBathrooms] = useState(4);
  const [yearBuilt, setYearBuilt] = useState(2023);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'Swimming Pool',
    'Panoramic Views',
  ]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!isOpen) return null;

  const toggleFeature = (feat: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const val = await calculateAIValuation({
        city,
        propertyType,
        areaSqFt,
        bedrooms,
        bathrooms,
        yearBuilt,
        features: selectedFeatures,
      });
      setResult(val);
    } catch (err) {
      console.error('Valuation error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-950 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2 text-brand-300 font-semibold text-xs uppercase tracking-wider mb-2">
            <Calculator className="w-4 h-4 text-brand-300" />
            <span>AI Valuation Engine</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
            Instant Real Estate Property Estimator
          </h2>
          <p className="text-brand-100 text-xs sm:text-sm max-w-xl leading-relaxed">
            Machine learning algorithm trained on metropolitan comparative sales, local replacement costs, and luxury amenity pricing.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
          <form onSubmit={handleCalculate} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* City */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Metropolitan Area
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Property Type */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm capitalize focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t} className="capitalize">
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Area SqFt */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Interior Area (Sq Ft)
                </label>
                <input
                  type="number"
                  min="300"
                  max="20000"
                  step="50"
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none"
                />
              </div>

              {/* Bedrooms */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none"
                />
              </div>

              {/* Bathrooms */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none"
                />
              </div>

              {/* Year Built */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Year Built
                </label>
                <input
                  type="number"
                  min="1900"
                  max="2026"
                  value={yearBuilt}
                  onChange={(e) => setYearBuilt(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Features check */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                Premium Amenities & Value Drivers
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_FEATURES.map((feat) => {
                  const active = selectedFeatures.includes(feat);
                  return (
                    <button
                      type="button"
                      key={feat}
                      onClick={() => toggleFeature(feat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        active
                          ? 'bg-brand-50 border-brand-500 text-brand-700 shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {feat}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Computing Valuation...' : 'Calculate AI Valuation'}</span>
              <TrendingUp className="w-4 h-4" />
            </button>
          </form>

          {/* Results card */}
          {result && (
            <div className="p-6 rounded-3xl bg-slate-900 text-white space-y-6 shadow-xl animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-xs font-semibold text-brand-400 uppercase tracking-widest">
                    AI Fair Market Value
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                    ${result.estimatedValue.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Estimated Range: ${result.rangeMin.toLocaleString()} - ${result.rangeMax.toLocaleString()}
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {result.confidenceScore}% Confidence
                  </span>
                  <div className="text-xs text-slate-400 mt-2">
                    ${result.pricePerSqFt} / sq. ft.
                  </div>
                </div>
              </div>

              {/* Metrics grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    <span>Estimated Monthly Rental Yield</span>
                  </div>
                  <div className="text-xl font-bold text-white">
                    ${result.estimatedMonthlyRent.toLocaleString()} / mo
                  </div>
                  <div className="text-[11px] text-emerald-400">
                    Appx. {( (result.estimatedMonthlyRent * 12) / result.estimatedValue * 100 ).toFixed(1)}% Gross Yield
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <TrendingUp className="w-4 h-4 text-brand-400" />
                    <span>Metropolitan Forecast</span>
                  </div>
                  <div className="text-xl font-bold text-white">
                    {result.marketTrend}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Calculated for {city} metro sector
                  </div>
                </div>
              </div>

              {/* Factors */}
              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-300">
                <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[11px]">
                  Algorithm Valuation Factors:
                </span>
                {result.factors?.map((f: string, i: number) => (
                  <div key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 flex-shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
