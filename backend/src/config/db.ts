import mongoose from 'mongoose';

export let isMongoConnected = false;

export const connectDB = async (): Promise<boolean> => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri && process.env.NODE_ENV === 'production') {
    isMongoConnected = false;
    console.log('[Database] No MONGODB_URI set. Using persistent JSON store (backend/data/store.json).');
    return false;
  }

  const targetUri = uri || 'mongodb://127.0.0.1:27017/realestate';

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 2500, // Quick fallback if local MongoDB is not running
    });
    isMongoConnected = true;
    console.log(`[Database] MongoDB Connected successfully.`);
    return true;
  } catch (error: any) {
    isMongoConnected = false;
    console.log(`[Database] MongoDB connection skipped (${error.message}).`);
    console.log(`[Database] Using persistent JSON store (backend/data/store.json).`);
    console.log(`[Database] Tip: Set MONGODB_URI in environment variables to connect to MongoDB Atlas.`);
    return false;
  }
};
