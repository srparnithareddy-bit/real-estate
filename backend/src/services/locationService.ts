export interface VerifiedLocation {
  isValid: boolean;
  formattedAddress?: string;
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  lat?: number;
  lng?: number;
  errorMessage?: string;
}

// Comprehensive registry of verified real cities & metropolitan areas worldwide
const REAL_CITIES: { [city: string]: { state?: string; country?: string; lat: number; lng: number } } = {
  // United States
  'new york': { state: 'NY', country: 'USA', lat: 40.7128, lng: -74.0060 },
  'los angeles': { state: 'CA', country: 'USA', lat: 34.0522, lng: -118.2437 },
  'beverly hills': { state: 'CA', country: 'USA', lat: 34.0736, lng: -118.4004 },
  'west hollywood': { state: 'CA', country: 'USA', lat: 34.0900, lng: -118.3617 },
  'santa monica': { state: 'CA', country: 'USA', lat: 34.0195, lng: -118.4912 },
  'malibu': { state: 'CA', country: 'USA', lat: 34.0259, lng: -118.7798 },
  'san francisco': { state: 'CA', country: 'USA', lat: 37.7749, lng: -122.4194 },
  'san diego': { state: 'CA', country: 'USA', lat: 32.7157, lng: -117.1611 },
  'san jose': { state: 'CA', country: 'USA', lat: 37.3382, lng: -121.8863 },
  'sacramento': { state: 'CA', country: 'USA', lat: 38.5816, lng: -121.4944 },
  'chicago': { state: 'IL', country: 'USA', lat: 41.8781, lng: -87.6298 },
  'houston': { state: 'TX', country: 'USA', lat: 29.7604, lng: -95.3698 },
  'austin': { state: 'TX', country: 'USA', lat: 30.2672, lng: -97.7431 },
  'dallas': { state: 'TX', country: 'USA', lat: 32.7767, lng: -96.7970 },
  'san antonio': { state: 'TX', country: 'USA', lat: 29.4241, lng: -98.4936 },
  'fort worth': { state: 'TX', country: 'USA', lat: 32.7555, lng: -97.3308 },
  'miami': { state: 'FL', country: 'USA', lat: 25.7617, lng: -80.1918 },
  'miami beach': { state: 'FL', country: 'USA', lat: 25.7907, lng: -80.1300 },
  'orlando': { state: 'FL', country: 'USA', lat: 28.5383, lng: -81.3792 },
  'tampa': { state: 'FL', country: 'USA', lat: 27.9506, lng: -82.4572 },
  'jacksonville': { state: 'FL', country: 'USA', lat: 30.3322, lng: -81.6557 },
  'seattle': { state: 'WA', country: 'USA', lat: 47.6062, lng: -122.3321 },
  'bellevue': { state: 'WA', country: 'USA', lat: 47.6101, lng: -122.2015 },
  'boston': { state: 'MA', country: 'USA', lat: 42.3601, lng: -71.0589 },
  'cambridge': { state: 'MA', country: 'USA', lat: 42.3736, lng: -71.1097 },
  'denver': { state: 'CO', country: 'USA', lat: 39.7392, lng: -104.9903 },
  'aspen': { state: 'CO', country: 'USA', lat: 39.1911, lng: -106.8175 },
  'phoenix': { state: 'AZ', country: 'USA', lat: 33.4484, lng: -112.0740 },
  'scottsdale': { state: 'AZ', country: 'USA', lat: 33.4942, lng: -111.9261 },
  'las vegas': { state: 'NV', country: 'USA', lat: 36.1699, lng: -115.1398 },
  'henderson': { state: 'NV', country: 'USA', lat: 36.0395, lng: -114.9817 },
  'nashville': { state: 'TN', country: 'USA', lat: 36.1627, lng: -86.7816 },
  'atlanta': { state: 'GA', country: 'USA', lat: 33.7490, lng: -84.3880 },
  'charlotte': { state: 'NC', country: 'USA', lat: 35.2271, lng: -80.8431 },
  'raleigh': { state: 'NC', country: 'USA', lat: 35.7796, lng: -78.6382 },
  'philadelphia': { state: 'PA', country: 'USA', lat: 39.9526, lng: -75.1652 },
  'pittsburgh': { state: 'PA', country: 'USA', lat: 40.4406, lng: -79.9959 },
  'washington': { state: 'DC', country: 'USA', lat: 38.9072, lng: -77.0369 },
  'portland': { state: 'OR', country: 'USA', lat: 45.5152, lng: -122.6784 },
  'minneapolis': { state: 'MN', country: 'USA', lat: 44.9778, lng: -93.2650 },
  'detroit': { state: 'MI', country: 'USA', lat: 42.3314, lng: -83.0458 },
  'columbus': { state: 'OH', country: 'USA', lat: 39.9612, lng: -82.9988 },
  'indianapolis': { state: 'IN', country: 'USA', lat: 39.7684, lng: -86.1581 },
  'salt lake city': { state: 'UT', country: 'USA', lat: 40.7608, lng: -111.8910 },
  'honolulu': { state: 'HI', country: 'USA', lat: 21.3069, lng: -157.8583 },

  // International
  'london': { state: 'Greater London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278 },
  'paris': { state: 'Île-de-France', country: 'France', lat: 48.8566, lng: 2.3522 },
  'tokyo': { state: 'Kanto', country: 'Japan', lat: 35.6762, lng: 139.6503 },
  'dubai': { state: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lng: 55.2708 },
  'singapore': { state: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
  'sydney': { state: 'NSW', country: 'Australia', lat: -33.8688, lng: 151.2093 },
  'melbourne': { state: 'VIC', country: 'Australia', lat: -37.8136, lng: 144.9631 },
  'toronto': { state: 'ON', country: 'Canada', lat: 43.6532, lng: -79.3832 },
  'vancouver': { state: 'BC', country: 'Canada', lat: 49.2827, lng: -123.1207 },
  'mumbai': { state: 'Maharashtra', country: 'India', lat: 19.0760, lng: 72.8777 },
  'delhi': { state: 'Delhi', country: 'India', lat: 28.7041, lng: 77.1025 },
  'bangalore': { state: 'Karnataka', country: 'India', lat: 12.9716, lng: 77.5946 },
  'hyderabad': { state: 'Telangana', country: 'India', lat: 17.3850, lng: 78.4867 },
  'chennai': { state: 'Tamil Nadu', country: 'India', lat: 13.0827, lng: 80.2707 },
  'kolkata': { state: 'West Bengal', country: 'India', lat: 22.5726, lng: 88.3639 },
  'pune': { state: 'Maharashtra', country: 'India', lat: 18.5204, lng: 73.8567 },
  'berlin': { state: 'Berlin', country: 'Germany', lat: 52.5200, lng: 13.4050 },
  'rome': { state: 'Lazio', country: 'Italy', lat: 41.9028, lng: 12.4964 },
  'barcelona': { state: 'Catalonia', country: 'Spain', lat: 41.3851, lng: 2.1734 },
  'madrid': { state: 'Madrid', country: 'Spain', lat: 40.4168, lng: -3.7038 },
  'amsterdam': { state: 'North Holland', country: 'Netherlands', lat: 52.3676, lng: 4.9041 },
};

export class LocationService {
  /**
   * Verifies if a given address/city is a real geographical location.
   */
  static async verifyLocation(address: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  }): Promise<VerifiedLocation> {
    const street = (address.street || '').trim();
    const city = (address.city || '').trim();
    const state = (address.state || '').trim();
    const country = (address.country || 'USA').trim();

    // 1. Basic validation
    if (!city || city.length < 2) {
      return {
        isValid: false,
        errorMessage: 'City name is required and must be a valid real city.',
      };
    }

    // 2. Reject obvious keyboard mash or gibberish
    if (this.isGibberish(city)) {
      return {
        isValid: false,
        errorMessage: `"${city}" is not recognized as a real geographical city. Please enter a genuine real-world city.`,
      };
    }

    if (street && this.isGibberish(street)) {
      return {
        isValid: false,
        errorMessage: `"${street}" does not appear to be a real street address. Please enter a valid address.`,
      };
    }

    // 3. Check known real cities registry (case-insensitive)
    const cityLower = city.toLowerCase();
    for (const [realName, details] of Object.entries(REAL_CITIES)) {
      if (cityLower === realName || cityLower.includes(realName) || realName.includes(cityLower)) {
        return {
          isValid: true,
          formattedAddress: `${street ? street + ', ' : ''}${city}, ${state || details.state || ''} ${details.country || country}`,
          street,
          city,
          state: state || details.state,
          country: details.country || country,
          lat: details.lat,
          lng: details.lng,
        };
      }
    }

    // 4. If not in local real city cache, verify using OpenStreetMap Nominatim Geocoding API
    try {
      const queryParts = [street, city, state, country].filter(Boolean).join(', ');
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        queryParts
      )}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const res = await fetch(url, {
        headers: {
          'User-Agent': 'EstateLuxe-RealEstatePlatform/1.0',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const results: any[] = await res.json();
        if (results && results.length > 0) {
          const match = results[0];
          return {
            isValid: true,
            formattedAddress: match.display_name,
            street,
            city,
            state,
            country,
            lat: parseFloat(match.lat),
            lng: parseFloat(match.lon),
          };
        }
      }
    } catch {
      // Ignore network timeout
    }

    // 5. Try querying Nominatim just for the city name
    try {
      const cityUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&city=${encodeURIComponent(
        city
      )}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1800);

      const res = await fetch(cityUrl, {
        headers: {
          'User-Agent': 'EstateLuxe-RealEstatePlatform/1.0',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const results: any[] = await res.json();
        if (results && results.length > 0) {
          const match = results[0];
          return {
            isValid: true,
            formattedAddress: match.display_name,
            street,
            city,
            state,
            country,
            lat: parseFloat(match.lat),
            lng: parseFloat(match.lon),
          };
        }
      }
    } catch {
      // Ignore
    }

    // If city is not recognized anywhere, reject it
    return {
      isValid: false,
      errorMessage: `Could not verify "${city}" as a real geographical location. Please enter a genuine real-world city (e.g. Los Angeles, New York, Miami, Austin, Seattle, London, Mumbai, etc.).`,
    };
  }

  /**
   * Detects random keyboard mash / gibberish words like "UJGUYHN", "UIHUIH", "KJUHUIHJKL"
   */
  static isGibberish(text: string): boolean {
    if (!text) return false;
    const allowed = ['blvd', 'pkwy', 'str', 'sq', 'st', 'rd', 'dr', 'ln', 'ct', 'ave', 'pl', 'hwy', 'apt', 'ste'];
    const words = text.toLowerCase().split(/\s+/);

    for (const word of words) {
      const letters = word.replace(/[^a-z]/g, '');
      if (letters.length >= 4 && !allowed.includes(letters)) {
        // 5 or more consonants in a single word
        if (/[bcdfghjklmnpqrstvwxz]{5,}/i.test(letters)) return true;

        // Known keyboard mash patterns
        const mashSubstrings = [
          'asdf', 'qwer', 'zxcv', 'uihu', 'ujgu', 'kjhu', 'hjkl', 'ghjk', 'dfgh', 'erty',
          'uih', 'jklm', 'mnbv', 'poiu', 'lkjh', 'oiu', 'yhn'
        ];
        if (mashSubstrings.some((m) => letters.includes(m))) return true;

        // Vowel ratios for longer words
        const vowels = letters.match(/[aeiouy]/g);
        if (!vowels) return true;
        if (letters.length >= 7 && vowels.length / letters.length < 0.15) return true;
      }
    }

    return false;
  }
}
