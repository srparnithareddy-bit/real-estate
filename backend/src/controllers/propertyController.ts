import { Request, Response } from 'express';
import { Property } from '../models/Property';
import { User } from '../models/User';
import { Review } from '../models/Review';
import { inMemoryStore } from '../services/store';
import { isMongoConnected } from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { LocationService } from '../services/locationService';

// @route   GET /api/properties
export const getProperties = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      search,
      propertyType,
      priceType,
      city,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      agent,
      sortBy,
    } = req.query;

    if (isMongoConnected) {
      const query: any = {};

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { 'address.city': { $regex: search, $options: 'i' } },
          { 'address.state': { $regex: search, $options: 'i' } },
        ];
      }

      if (propertyType && propertyType !== 'all') {
        query.propertyType = propertyType;
      }

      if (priceType && priceType !== 'all') {
        query.priceType = priceType;
      }

      if (city && city !== 'all') {
        query['address.city'] = { $regex: city, $options: 'i' };
      }

      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
      }

      if (bedrooms && bedrooms !== 'all') {
        query.bedrooms = { $gte: Number(bedrooms) };
      }

      if (bathrooms && bathrooms !== 'all') {
        query.bathrooms = { $gte: Number(bathrooms) };
      }

      if (agent) {
        query.agent = agent;
      }

      let sortOption: any = { createdAt: -1 };
      if (sortBy === 'price_asc') sortOption = { price: 1 };
      else if (sortBy === 'price_desc') sortOption = { price: -1 };
      else if (sortBy === 'popular') sortOption = { viewsCount: -1 };

      const properties = await Property.find(query).sort(sortOption).populate('agent', 'name email phone avatar agency');
      res.json({ success: true, count: properties.length, data: properties });
    } else {
      const properties = inMemoryStore.findProperties(req.query);
      res.json({ success: true, count: properties.length, data: properties });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/properties/:id
export const getPropertyById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (isMongoConnected) {
      const property = await Property.findByIdAndUpdate(
        id,
        { $inc: { viewsCount: 1 } },
        { new: true }
      ).populate('agent', 'name email phone avatar agency bio');

      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      const reviews = await Review.find({ property: id }).sort({ createdAt: -1 });

      res.json({ success: true, data: property, reviews });
    } else {
      const property = inMemoryStore.findPropertyById(id);
      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      const reviews = inMemoryStore.findReviews(id);
      res.json({ success: true, data: property, reviews });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/properties/validate-location
export const validatePropertyLocation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { street, city, state, zipCode, country } = req.body;
    const verification = await LocationService.verifyLocation({ street, city, state, zipCode, country });
    res.json({ success: verification.isValid, ...verification });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/properties
export const createProperty = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user._id || req.user.id;
    const { address } = req.body;

    // Strict Real Location Verification
    const verification = await LocationService.verifyLocation(address || {});
    if (!verification.isValid) {
      res.status(400).json({
        success: false,
        message: verification.errorMessage || 'Invalid Location: Please enter a verified real geographical city and address.',
      });
      return;
    }

    const agentInfo = {
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone || '',
      agency: req.user.agency || 'Independent',
      avatar: req.user.avatar || '',
    };

    const propertyPayload = {
      ...req.body,
      address: {
        ...req.body.address,
        formattedAddress: verification.formattedAddress,
      },
      location: {
        lat: verification.lat || 34.0522,
        lng: verification.lng || -118.2437,
      },
      agent: userId,
      agentInfo,
    };

    if (isMongoConnected) {
      const property = await Property.create(propertyPayload);
      res.status(201).json({ success: true, data: property });
    } else {
      const property = inMemoryStore.createProperty(propertyPayload);
      res.status(201).json({ success: true, data: property });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/properties/:id
export const updateProperty = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const userId = (req.user._id || req.user.id).toString();

    // If address is being modified, verify real location
    if (req.body.address) {
      const verification = await LocationService.verifyLocation(req.body.address);
      if (!verification.isValid) {
        res.status(400).json({
          success: false,
          message: verification.errorMessage || 'Invalid Location: Please enter a verified real geographical city and address.',
        });
        return;
      }
      if (verification.lat && verification.lng) {
        req.body.location = { lat: verification.lat, lng: verification.lng };
      }
    }

    if (isMongoConnected) {
      const property = await Property.findById(id);
      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      if (property.agent.toString() !== userId && req.user.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Not authorized to edit this listing' });
        return;
      }

      const updated = await Property.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      res.json({ success: true, data: updated });
    } else {
      const property = inMemoryStore.findPropertyById(id);
      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      if (property.agent !== userId && req.user.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Not authorized to edit this listing' });
        return;
      }

      const updated = inMemoryStore.updateProperty(id, req.body);
      res.json({ success: true, data: updated });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/properties/:id
export const deleteProperty = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const userId = (req.user._id || req.user.id).toString();

    if (isMongoConnected) {
      const property = await Property.findById(id);
      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      if (property.agent.toString() !== userId && req.user.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
        return;
      }

      await Property.findByIdAndDelete(id);
      res.json({ success: true, message: 'Property listing removed' });
    } else {
      const property = inMemoryStore.findPropertyById(id);
      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      if (property.agent !== userId && req.user.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
        return;
      }

      inMemoryStore.deleteProperty(id);
      res.json({ success: true, message: 'Property listing removed' });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/properties/:id/favorite
export const toggleFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const userId = req.user._id || req.user.id;

    if (isMongoConnected) {
      const user = await User.findById(userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }

      const isFav = user.favorites.some((favId) => favId.toString() === id);
      if (isFav) {
        user.favorites = user.favorites.filter((favId) => favId.toString() !== id);
      } else {
        user.favorites.push(id as any);
      }

      await user.save();
      res.json({ success: true, isFavorite: !isFav, favorites: user.favorites });
    } else {
      const favorites = inMemoryStore.toggleFavorite(userId, id);
      if (!favorites) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      const isFav = favorites.includes(id);
      res.json({ success: true, isFavorite: isFav, favorites });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/properties/:id/reviews
export const addReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { rating, comment } = req.body;
    const userId = req.user._id || req.user.id;

    if (!rating || !comment) {
      res.status(400).json({ success: false, message: 'Rating and comment are required' });
      return;
    }

    if (isMongoConnected) {
      const review = await Review.create({
        property: id,
        user: userId,
        userName: req.user.name,
        userAvatar: req.user.avatar,
        rating: Number(rating),
        comment,
      });

      res.status(201).json({ success: true, data: review });
    } else {
      const review = inMemoryStore.createReview({
        property: id,
        user: userId,
        userName: req.user.name,
        userAvatar: req.user.avatar,
        rating: Number(rating),
        comment,
      });

      res.status(201).json({ success: true, data: review });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/properties/upload
export const uploadImages = async (req: Request, res: Response): Promise<void> => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ success: false, message: 'No image files uploaded' });
      return;
    }

    const host = req.get('host');
    const protocol = req.protocol;
    const urls = files.map((file) => `${protocol}://${host}/uploads/${file.filename}`);

    res.json({ success: true, urls });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
