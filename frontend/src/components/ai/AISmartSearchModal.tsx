import React, { useState } from 'react';
import { X, Sparkles, ArrowRight, CheckCircle, Percent, Compass } from 'lucide-react';
import { searchWithAI } from '../../services/api';
import { AIMatchResult, Property } from '../../types';
import { PropertyCard } from '../property/PropertyCard';

interface AISmartSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProperty?: (property: Property) => void;
  onBookProperty?: (property: Property) => void;
}

const SAMPLE_PROMPTS = [
  'Modern villa in Los Angeles with pool under $4M',
  'Luxury penthouse in New York with rooftop terrace',
  'Rental apartment near Sunset Blvd under 6000',
  'Waterfront house in Miami with private dock',
  'Historic brick townhouse in Boston with garden',
];

export const AISmartSearchModal: React.FC<AISmartSearchModalProps> = ({
  isOpen,
  onClose,
  onBookProperty,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AIMatchResult[]>([]);
  const [parsedIntent, setParsedIntent] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (textToSearch?: string) => {
    const q = textToSearch || query;
    if (!q.trim()) return;

    try {
      setLoading(true);
      setHasSearched(true);
      const res = await searchWithAI(q);
      setResults(res.data || []);
      setParsedIntent(res.parsedIntent);
    } catch (err) {
      console.error('AI Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSampleClick = (sample: string) => {
    setQuery(sample);
    handleSearch(sample);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4 animate-spin text-amber-400" />
            <span>AI Real Estate Matchmaker</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
            Describe your dream home in your own words
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
            Our AI natural language engine understands budgets, architectural styles, locations, and premium amenities to find matching luxury residences.
          </p>

          {/* Search Input Box */}
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="e.g. 4 bedroom modern villa in Los Angeles with pool and panoramic view under $4M"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-4 pr-4 py-3.5 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 backdrop-blur-sm"
              />
            </div>
            <button
              onClick={() => handleSearch()}
              disabled={loading || !query.trim()}
              className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Analyzing...' : 'Search with AI'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Prompt Chips */}
          <div className="mt-4 flex flex-wrap gap-2 items-center text-xs">
            <span className="text-slate-400 font-medium">Try asking:</span>
            {SAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSampleClick(prompt)}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 transition-colors text-[11px]"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Parsed Intent breakdown if searched */}
          {parsedIntent && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 space-y-2">
              <div className="flex items-center space-x-2 font-bold text-amber-900">
                <Compass className="w-4 h-4 text-amber-600" />
                <span>AI Parsed Understanding:</span>
                <span className="font-normal text-amber-800">{parsedIntent.intentSummary}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {parsedIntent.city && (
                  <span className="px-2.5 py-1 rounded-lg bg-white font-medium border border-amber-200">
                    City: <strong>{parsedIntent.city}</strong>
                  </span>
                )}
                {parsedIntent.propertyType && (
                  <span className="px-2.5 py-1 rounded-lg bg-white font-medium border border-amber-200 capitalize">
                    Type: <strong>{parsedIntent.propertyType}</strong>
                  </span>
                )}
                {parsedIntent.maxPrice && (
                  <span className="px-2.5 py-1 rounded-lg bg-white font-medium border border-amber-200">
                    Max: <strong>${parsedIntent.maxPrice.toLocaleString()}</strong>
                  </span>
                )}
                {parsedIntent.features?.length > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-white font-medium border border-amber-200">
                    Desired: <strong>{parsedIntent.features.join(', ')}</strong>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Results Grid */}
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-sm font-semibold text-slate-700">Evaluating listings against your preferences...</p>
            </div>
          ) : hasSearched && results.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-base font-bold text-slate-800">No properties closely matched this specific prompt.</p>
              <p className="text-xs text-slate-500">Try broadening your criteria or selecting one of the suggested prompts above.</p>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Found <strong>{results.length}</strong> AI matched residences</span>
                <span>Sorted by recommendation score</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.map(({ property, matchScore, reasons }) => (
                  <div key={property._id || property.id} className="relative flex flex-col">
                    {/* Match Score Badge */}
                    <div className="absolute top-2 right-2 z-20 flex items-center space-x-1 px-3 py-1 rounded-full bg-slate-900/90 text-amber-400 font-extrabold text-xs shadow-md backdrop-blur-md border border-amber-400/30">
                      <Percent className="w-3 h-3 text-amber-400" />
                      <span>{matchScore}% Match</span>
                    </div>

                    <div className="flex-1">
                      <PropertyCard property={property} onBookClick={onBookProperty} />
                    </div>

                    {/* AI Reasoning pill */}
                    {reasons?.length > 0 && (
                      <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                        <span className="font-bold text-[11px] text-slate-900 uppercase tracking-wider block">
                          AI Match Highlights:
                        </span>
                        {reasons.map((r, i) => (
                          <div key={i} className="flex items-start space-x-1.5 text-slate-600">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-sm">
              Enter a search description above to begin AI matching.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
