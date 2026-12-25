import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getAgentBookings,
  updateBookingStatus,
} from '../controllers/bookingController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/agent', authorize('agent', 'admin'), getAgentBookings);
router.put('/:id/status', updateBookingStatus);

export default router;
