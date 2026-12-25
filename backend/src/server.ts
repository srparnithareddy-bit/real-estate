import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { connectDB } from './config/db';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const server = app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 RealEstate Platform Server running on port ${PORT}`);
    console.log(`🔗 API Base: http://localhost:${PORT}/api`);
    console.log(`🩺 Health:   http://localhost:${PORT}/api/health`);
    console.log(`===============================================`);
  });

  // Connect to MongoDB asynchronously
  connectDB().catch((err) => {
    console.error('Database connection error:', err);
  });
};

startServer();
