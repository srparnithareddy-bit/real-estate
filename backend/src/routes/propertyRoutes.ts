import { Router } from 'express';
import {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  toggleFavorite,
  addReview,
  uploadImages,
  validatePropertyLocation,
} from '../controllers/propertyController';
import { protect, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', getProperties);
router.post('/validate-location', validatePropertyLocation);
router.get('/:id', getPropertyById);

// Protected routes
router.post('/', protect, createProperty);
router.put('/:id', protect, updateProperty);
router.delete('/:id', protect, deleteProperty);

router.post('/:id/favorite', protect, toggleFavorite);
router.post('/:id/reviews', protect, addReview);
router.post('/upload', protect, upload.array('images', 8), uploadImages);

export default router;
