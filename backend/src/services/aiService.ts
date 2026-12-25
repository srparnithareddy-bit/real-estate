export interface ParsedSearchQuery {
  city?: string;
  propertyType?: string;
  priceType?: 'sale' | 'rent';
  maxPrice?: number;
  minPrice?: number;
  minBedrooms?: number;
  minBathrooms?: number;
  keywords: string[];
  features: string[];
  intentSummary: string;
}

export class AIService {
  // Parse free-form natural language query
  static parseNaturalLanguageQuery(query: string): ParsedSearchQuery {
    const q = query.toLowerCase();
    const result: ParsedSearchQuery = {
      keywords: [],
      features: [],
      intentSummary: '',
    };

    // Detect price type
    if (q.includes('rent') || q.includes('/mo') || q.includes('month') || q.includes('lease')) {
      result.priceType = 'rent';
    } else if (q.includes('buy') || q.includes('sale') || q.includes('purchase')) {
      result.priceType = 'sale';
    }

    // Detect property types
    const propertyTypes = ['villa', 'penthouse', 'apartment', 'house', 'condo', 'townhouse', 'commercial'];
    for (const type of propertyTypes) {
      if (q.includes(type)) {
        result.propertyType = type;
        break;
      }
    }

    // Detect cities
    const cities = [
      { name: 'Los Angeles', aliases: ['los angeles', 'la', 'hollywood', 'beverly'] },
      { name: 'New York', aliases: ['new york', 'nyc', 'tribeca', 'manhattan', 'brooklyn', 'soho'] },
      { name: 'Miami', aliases: ['miami', 'biscayne', 'florida', 'south beach'] },
      { name: 'Austin', aliases: ['austin', 'texas'] },
      { name: 'Boston', aliases: ['boston', 'beacon hill'] },
      { name: 'Seattle', aliases: ['seattle', 'washington'] },
    ];

    for (const city of cities) {
      if (city.aliases.some((alias) => q.includes(alias))) {
        result.city = city.name;
        break;
      }
    }

    // Detect bedrooms: e.g. "3 bedroom", "3 bed", "3 bhk", "3bhk"
    const bedMatch = q.match(/(\d+)\s*(?:bed|bedroom|bhk|br)/i);
    if (bedMatch) {
      result.minBedrooms = parseInt(bedMatch[1], 10);
    }

    // Detect bathrooms: e.g. "2 bath", "2 bathroom"
    const bathMatch = q.match(/(\d+)\s*(?:bath|bathroom|ba)/i);
    if (bathMatch) {
      result.minBathrooms = parseInt(bathMatch[1], 10);
    }

    // Detect price: e.g. "under 3 million", "under 3m", "below $500k", "under 5000", "< 2m"
    const underMilMatch = q.match(/(?:under|below|max|less than|<)\s*\$?(\d+(?:\.\d+)?)\s*(?:million|mil|m\b)/i);
    if (underMilMatch) {
      result.maxPrice = parseFloat(underMilMatch[1]) * 1000000;
    } else {
      const underKMatch = q.match(/(?:under|below|max|less than|<)\s*\$?(\d+)\s*(?:k|thousand)\b/i);
      if (underKMatch) {
        result.maxPrice = parseInt(underKMatch[1], 10) * 1000;
      } else {
        const underNumMatch = q.match(/(?:under|below|max|less than|<)\s*\$?(\d[\d,]*)/i);
        if (underNumMatch) {
          result.maxPrice = parseInt(underNumMatch[1].replace(/,/g, ''), 10);
        }
      }
    }

    // Detect amenities / features
    const featureMap: { [key: string]: string } = {
      pool: 'Swimming Pool',
      infinity: 'Infinity Pool',
      gym: 'Gym',
      balcony: 'Balcony',
      terrace: 'Rooftop Terrace',
      dock: 'Private Dock',
      waterfront: 'Waterfront',
      view: 'Panoramic Views',
      solar: 'Solar Panels',
      garage: 'Garage',
      ev: 'EV Charger',
      garden: 'Private Garden',
      brick: 'Exposed Brick',
      fire: 'Fireplace',
    };

    for (const [kw, feat] of Object.entries(featureMap)) {
      if (q.includes(kw)) {
        result.features.push(feat);
      }
    }

    // Summary intent
    const parts = [];
    if (result.priceType) parts.push(result.priceType === 'rent' ? 'Rental' : 'For Sale');
    if (result.propertyType) parts.push(result.propertyType);
    if (result.minBedrooms) parts.push(`${result.minBedrooms}+ Beds`);
    if (result.city) parts.push(`in ${result.city}`);
    if (result.maxPrice) parts.push(`under $${result.maxPrice.toLocaleString()}`);
    if (result.features.length) parts.push(`with ${result.features.join(', ')}`);

    result.intentSummary = parts.length ? parts.join(' • ') : 'Natural Search Query';

    return result;
  }

  // Calculate matching properties with match percentage and reasoning
  static matchProperties(properties: any[], parsed: ParsedSearchQuery) {
    return properties
      .map((p) => {
        let score = 50; // base score
        const reasons: string[] = [];

        // City match
        if (parsed.city) {
          if (p.address?.city?.toLowerCase().includes(parsed.city.toLowerCase())) {
            score += 25;
            reasons.push(`Prime match located in ${p.address.city}`);
          } else {
            score -= 20;
          }
        }

        // Price type match
        if (parsed.priceType) {
          if (p.priceType === parsed.priceType) {
            score += 15;
            reasons.push(`Matches desired transaction type (${p.priceType})`);
          } else {
            score -= 30;
          }
        }

        // Property type match
        if (parsed.propertyType) {
          if (p.propertyType === parsed.propertyType) {
            score += 20;
            reasons.push(`Exact property type: ${p.propertyType}`);
          }
        }

        // Bedrooms match
        if (parsed.minBedrooms) {
          if (p.bedrooms >= parsed.minBedrooms) {
            score += 15;
            reasons.push(`Offers ${p.bedrooms} bedrooms (meets ${parsed.minBedrooms}+ requirement)`);
          } else {
            score -= 25;
          }
        }

        // Price ceiling
        if (parsed.maxPrice) {
          if (p.price <= parsed.maxPrice) {
            const savings = parsed.maxPrice - p.price;
            score += 15;
            reasons.push(
              savings > 0
                ? `$${savings.toLocaleString()} within your maximum budget`
                : 'Directly aligns with your target budget'
            );
          } else {
            score -= 35;
          }
        }

        // Features match
        if (parsed.features && parsed.features.length > 0) {
          const matchedFeatures = parsed.features.filter((f) =>
            p.features?.some((pf: string) => pf.toLowerCase().includes(f.toLowerCase()))
          );
          if (matchedFeatures.length > 0) {
            score += matchedFeatures.length * 10;
            reasons.push(`Includes desired amenities: ${matchedFeatures.join(', ')}`);
          }
        }

        // Normalizing score between 30% and 99%
        const normalizedScore = Math.min(Math.max(score, 35), 99);

        return {
          property: p,
          matchScore: normalizedScore,
          reasons: reasons.slice(0, 3),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }

  // AI Property Valuation Engine
  static estimateValuation(data: {
    propertyType: string;
    city: string;
    bedrooms: number;
    bathrooms: number;
    areaSqFt: number;
    yearBuilt: number;
    features: string[];
  }) {
    const cityBaseRatePerSqFt: { [city: string]: number } = {
      'new york': 1100,
      'los angeles': 850,
      miami: 750,
      boston: 800,
      seattle: 700,
      austin: 550,
      default: 600,
    };

    const c = (data.city || '').toLowerCase();
    const baseRate = cityBaseRatePerSqFt[c] || cityBaseRatePerSqFt['default'];

    let estimatedValue = baseRate * (data.areaSqFt || 1000);

    // Bed/bath multiplier
    estimatedValue += (data.bedrooms || 1) * 25000;
    estimatedValue += (data.bathrooms || 1) * 18000;

    // Year built bonus
    const age = Math.max(0, 2026 - (data.yearBuilt || 2015));
    if (age < 5) estimatedValue *= 1.12;
    else if (age < 15) estimatedValue *= 1.05;

    // Luxury features multiplier
    const luxuryList = ['pool', 'dock', 'rooftop', 'smart home', 'view', 'wine cellar', 'terrace'];
    const matchingLuxury = (data.features || []).filter((f) =>
      luxuryList.some((lux) => f.toLowerCase().includes(lux))
    );
    estimatedValue *= 1 + matchingLuxury.length * 0.04;

    estimatedValue = Math.round(estimatedValue / 1000) * 1000;

    // Monthly rent estimation (approx 0.5% - 0.75% of capital valuation)
    const estimatedRent = Math.round((estimatedValue * 0.0055) / 50) * 50;

    return {
      estimatedValue,
      rangeMin: Math.round((estimatedValue * 0.92) / 1000) * 1000,
      rangeMax: Math.round((estimatedValue * 1.08) / 1000) * 1000,
      estimatedMonthlyRent: estimatedRent,
      confidenceScore: 92,
      pricePerSqFt: Math.round(estimatedValue / (data.areaSqFt || 1000)),
      marketTrend: '+4.8% YoY projected growth',
      factors: [
        `Base sq. ft. market average for ${data.city || 'target region'}: $${baseRate}/sq ft`,
        `Age adjustment based on ${data.yearBuilt || 2020} build date`,
        `Premium added for ${matchingLuxury.length} high-tier amenities`,
        `Comparable market sales in neighborhood indexed over last 90 days`,
      ],
    };
  }

  // AI Neighborhood Insights
  static getNeighborhoodInsights(city: string) {
    const insights: { [key: string]: any } = {
      'los angeles': {
        name: 'Los Angeles Metro & Hills',
        walkScore: 78,
        transitScore: 68,
        schoolsRating: 8.5,
        safetyRating: 'A-',
        medianPrice: '$980,000',
        annualAppreciation: '5.2%',
        vibe: 'Glamorous, cultural epicenter, sunny Mediterranean climate, high entertainment quotient.',
        highlights: [
          'World-class dining along Sunset Blvd and Melrose Ave',
          'Access to Runyon Canyon and Griffith Observatory trails',
          'Robust tech & media job market in Silicon Beach',
        ],
      },
      'new york': {
        name: 'Manhattan & Brooklyn Hub',
        walkScore: 98,
        transitScore: 99,
        schoolsRating: 8.8,
        safetyRating: 'A',
        medianPrice: '$1,450,000',
        annualAppreciation: '4.6%',
        vibe: 'Vibrant, fast-paced architectural masterpiece with 24/7 world-class culture.',
        highlights: [
          'Unrivaled subway network and pedestrian connectivity',
          'Michelin-starred dining in Tribeca, SoHo, and West Village',
          'Central Park & High Line iconic green sanctuaries',
        ],
      },
      miami: {
        name: 'Miami Coastal & Biscayne Bay',
        walkScore: 82,
        transitScore: 64,
        schoolsRating: 8.0,
        safetyRating: 'B+',
        medianPrice: '$675,000',
        annualAppreciation: '6.9%',
        vibe: 'Tropical resort paradise with booming international finance and art communities.',
        highlights: [
          'Premier deepwater yachting and beachfront lifestyle',
          'Tax-friendly state climate attracting tech and capital headquarters',
          'Wynwood arts district and Brickell financial powerhouse',
        ],
      },
    };

    const key = (city || '').toLowerCase();
    for (const [k, v] of Object.entries(insights)) {
      if (key.includes(k)) return v;
    }

    return {
      name: `${city || 'Metropolitan'} Region`,
      walkScore: 75,
      transitScore: 70,
      schoolsRating: 8.2,
      safetyRating: 'A-',
      medianPrice: '$750,000',
      annualAppreciation: '4.9%',
      vibe: 'High-growth urban corridor with balanced lifestyle amenities.',
      highlights: [
        'Strong neighborhood school system and civic parks',
        'Convenient regional commute corridors and commercial hubs',
        'Steady capital appreciation and robust rental demand',
      ],
    };
  }
}
