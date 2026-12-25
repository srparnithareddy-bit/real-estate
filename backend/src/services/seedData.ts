import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Property } from '../models/Property';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { inMemoryStore } from './store';

const seedMongo = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/realestate';

  try {
    console.log(`Connecting to MongoDB at ${uri}...`);
    await mongoose.connect(uri);
    console.log('Connected! Purging existing collections...');

    await User.deleteMany({});
    await Property.deleteMany({});
    await Booking.deleteMany({});
    await Review.deleteMany({});

    console.log('Inserting seed users...');
    const hashed = await bcrypt.hash('Password123!', 10);
    const agent1 = await User.create({
      name: 'Sarah Jenkins',
      email: 'sarah.agent@realestate.com',
      password: hashed,
      role: 'agent',
      phone: '+1 (555) 234-5678',
      agency: 'Apex Luxury Estates',
      bio: 'Over 12 years helping families and investors acquire premier luxury estates across California and Florida.',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    });

    const buyer1 = await User.create({
      name: 'Alex Johnson',
      email: 'alex.buyer@example.com',
      password: hashed,
      role: 'buyer',
      phone: '+1 (555) 456-7890',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    });

    console.log('Inserting seed properties...');
    for (const p of inMemoryStore.properties) {
      const { _id, id, ...propData } = p;
      await Property.create({
        ...propData,
        agent: agent1._id,
      });
    }

    console.log('Seeding complete! You can now run npm run dev');
    process.exit(0);
  } catch (err: any) {
    console.error('Error during seeding:', err.message);
    process.exit(1);
  }
};

seedMongo();
