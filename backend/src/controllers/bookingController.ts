import { Response } from 'express';
import { Booking } from '../models/Booking';
import { Property } from '../models/Property';
import { inMemoryStore } from '../services/store';
import { isMongoConnected } from '../config/db';
import { AuthRequest } from '../middleware/auth';

// @route   POST /api/bookings
export const createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { propertyId, bookingDate, bookingTime, type, notes } = req.body;
    const userId = req.user._id || req.user.id;

    if (!propertyId || !bookingDate || !bookingTime) {
      res.status(400).json({ success: false, message: 'Property, date, and time are required' });
      return;
    }

    if (isMongoConnected) {
      const property = await Property.findById(propertyId);
      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      const booking = await Booking.create({
        property: propertyId,
        user: userId,
        agent: property.agent,
        bookingDate,
        bookingTime,
        type: type || 'in-person',
        notes: notes || '',
        status: 'pending',
      });

      const populated = await Booking.findById(booking._id)
        .populate('property', 'title price address images propertyType')
        .populate('agent', 'name email phone avatar agency')
        .populate('user', 'name email phone avatar');

      res.status(201).json({ success: true, data: populated });
    } else {
      const property = inMemoryStore.findPropertyById(propertyId);
      if (!property) {
        res.status(404).json({ success: false, message: 'Property not found' });
        return;
      }

      const booking = inMemoryStore.createBooking({
        property: propertyId,
        user: userId,
        agent: property.agent,
        bookingDate,
        bookingTime,
        type: type || 'in-person',
        notes: notes || '',
      });

      res.status(201).json({ success: true, data: booking });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/bookings/my
export const getMyBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req.user._id || req.user.id).toString();

    if (isMongoConnected) {
      const bookings = await Booking.find({ user: userId })
        .sort({ createdAt: -1 })
        .populate('property', 'title price address images propertyType priceType')
        .populate('agent', 'name email phone avatar agency');

      res.json({ success: true, count: bookings.length, data: bookings });
    } else {
      const bookings = inMemoryStore.findBookings({ user: userId });
      res.json({ success: true, count: bookings.length, data: bookings });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/bookings/agent
export const getAgentBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const agentId = (req.user._id || req.user.id).toString();

    if (isMongoConnected) {
      const bookings = await Booking.find({ agent: agentId })
        .sort({ createdAt: -1 })
        .populate('property', 'title price address images propertyType priceType')
        .populate('user', 'name email phone avatar');

      res.json({ success: true, count: bookings.length, data: bookings });
    } else {
      const bookings = inMemoryStore.findBookings({ agent: agentId });
      res.json({ success: true, count: bookings.length, data: bookings });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/bookings/:id/status
export const updateBookingStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;
    const userId = (req.user._id || req.user.id).toString();

    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status' });
      return;
    }

    if (isMongoConnected) {
      const booking = await Booking.findById(id);
      if (!booking) {
        res.status(404).json({ success: false, message: 'Booking not found' });
        return;
      }

      // Allow agent or booker (for cancellation) or admin
      if (
        booking.agent.toString() !== userId &&
        booking.user.toString() !== userId &&
        req.user.role !== 'admin'
      ) {
        res.status(403).json({ success: false, message: 'Not authorized to modify this booking' });
        return;
      }

      booking.status = status;
      await booking.save();

      const populated = await Booking.findById(id)
        .populate('property', 'title price address images propertyType priceType')
        .populate('user', 'name email phone avatar')
        .populate('agent', 'name email phone avatar agency');

      res.json({ success: true, data: populated });
    } else {
      const updated = inMemoryStore.updateBookingStatus(id, status);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Booking not found' });
        return;
      }
      res.json({ success: true, data: updated });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
