import mongoose from 'mongoose';

export let isMongoConnected = false;

export const connectDB = async (): Promise<boolean> => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/realestate';
  
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // Quick fallback if local MongoDB is not running
    });
    isMongoConnected = true;
    console.log(`[Database] MongoDB Connected successfully to: ${uri}`);
    return true;
  } catch (error: any) {
    isMongoConnected = false;
    console.log(`[Database] MongoDB connection skipped (${error.message}).`);
    console.log(`[Database] Activating Fast In-Memory Real Estate Store with seed properties.`);
    console.log(`[Database] Tip: Set MONGODB_URI in backend/.env to connect to your MongoDB instance/Atlas.`);
    return false;
  }
};
