import { Request, Response } from 'express';
import { AIService } from '../services/aiService';
import { Property } from '../models/Property';
import { inMemoryStore } from '../services/store';
import { isMongoConnected } from '../config/db';

// @route   POST /api/ai/smart-search
export const smartSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      res.status(400).json({ success: false, message: 'Natural language search query is required' });
      return;
    }

    const parsed = AIService.parseNaturalLanguageQuery(query);

    let allProperties: any[] = [];
    if (isMongoConnected) {
      allProperties = await Property.find().populate('agent', 'name email phone avatar agency');
    } else {
      allProperties = inMemoryStore.properties;
    }

    const matched = AIService.matchProperties(allProperties, parsed);

    res.json({
      success: true,
      originalQuery: query,
      parsedIntent: parsed,
      count: matched.length,
      data: matched,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/ai/valuation
export const propertyValuation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { propertyType, city, bedrooms, bathrooms, areaSqFt, yearBuilt, features } = req.body;

    const valuation = AIService.estimateValuation({
      propertyType: propertyType || 'apartment',
      city: city || 'Los Angeles',
      bedrooms: Number(bedrooms || 2),
      bathrooms: Number(bathrooms || 2),
      areaSqFt: Number(areaSqFt || 1200),
      yearBuilt: Number(yearBuilt || 2022),
      features: features || [],
    });

    res.json({
      success: true,
      valuation,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/ai/neighborhood
export const neighborhoodInsights = async (req: Request, res: Response): Promise<void> => {
  try {
    const city = (req.query.city as string) || 'Los Angeles';
    const insights = AIService.getNeighborhoodInsights(city);

    res.json({
      success: true,
      city,
      insights,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
