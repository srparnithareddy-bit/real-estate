import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { inMemoryStore } from '../services/store';
import { isMongoConnected } from '../config/db';
import { generateToken, AuthRequest } from '../middleware/auth';

// @route   POST /api/auth/register
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, phone, agency, bio } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
      return;
    }

    if (isMongoConnected) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        res.status(400).json({ success: false, message: 'Email is already registered' });
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role || 'buyer',
        phone: phone || '',
        agency: agency || '',
        bio: bio || '',
        favorites: [],
      });

      const token = generateToken(user._id.toString(), user.role);

      res.status(201).json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar,
          agency: user.agency,
          bio: user.bio,
          favorites: user.favorites,
        },
      });
    } else {
      const existing = inMemoryStore.findUserByEmail(email);
      if (existing) {
        res.status(400).json({ success: false, message: 'Email is already registered' });
        return;
      }

      const hashedPassword = bcrypt.hashSync(password, 10);
      const user = inMemoryStore.createUser({
        name,
        email,
        password: hashedPassword,
        role: role || 'buyer',
        phone,
        agency,
        bio,
      });

      const token = generateToken(user._id, user.role);

      const { password: _, ...userSafe } = user;
      res.status(201).json({
        success: true,
        token,
        user: userSafe,
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/auth/login
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Please provide email and password' });
      return;
    }

    if (isMongoConnected) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.password || '');
      if (!isMatch) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }

      const token = generateToken(user._id.toString(), user.role);

      res.json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar,
          agency: user.agency,
          bio: user.bio,
          favorites: user.favorites,
        },
      });
    } else {
      const user = inMemoryStore.findUserByEmail(email);
      if (!user) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }

      const isMatch = bcrypt.compareSync(password, user.password);
      if (!isMatch) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }

      const token = generateToken(user._id, user.role);
      const { password: _, ...userSafe } = user;

      res.json({
        success: true,
        token,
        user: userSafe,
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/auth/me
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user._id || req.user.id;

    if (isMongoConnected) {
      const user = await User.findById(userId).select('-password').populate('favorites');
      res.json({ success: true, user });
    } else {
      const user = inMemoryStore.findUserById(userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      const { password, ...userSafe } = user;
      // resolve favorite property objects
      const fullFavorites = user.favorites
        .map((fid) => inMemoryStore.findPropertyById(fid))
        .filter(Boolean);

      res.json({
        success: true,
        user: {
          ...userSafe,
          favoritesList: fullFavorites,
        },
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/auth/profile
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user._id || req.user.id;
    const { name, phone, avatar, agency, bio } = req.body;

    if (isMongoConnected) {
      const updated = await User.findByIdAndUpdate(
        userId,
        { name, phone, avatar, agency, bio },
        { new: true, runValidators: true }
      ).select('-password');
      res.json({ success: true, user: updated });
    } else {
      const user = inMemoryStore.findUserById(userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      if (name) user.name = name;
      if (phone !== undefined) user.phone = phone;
      if (avatar !== undefined) user.avatar = avatar;
      if (agency !== undefined) user.agency = agency;
      if (bio !== undefined) user.bio = bio;

      const { password, ...userSafe } = user;
      res.json({ success: true, user: userSafe });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
