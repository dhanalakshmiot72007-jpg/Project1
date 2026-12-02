import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas (or Local MongoDB) using Mongoose
 */
export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    console.error('❌ MongoDB Connection Error: MONGO_URI is not defined in your environment variables.');
    console.error('👉 Please configure MONGO_URI in backend/.env');
    return;
  }

  // Detect unpopulated Atlas placeholders
  if (mongoURI.includes('<username>') || mongoURI.includes('<password>')) {
    console.error('❌ MongoDB Configuration Error: MONGO_URI contains placeholder values (<username> / <password>).');
    console.error('👉 Please update backend/.env with your actual MongoDB Atlas database username and password.');
    return;
  }

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds instead of hanging
    });

    console.log(`✅ MongoDB Connected successfully! Host: ${conn.connection.host} | Database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Failed: ${error.message}`);
    if (error.name === 'MongoServerSelectionError') {
      console.error('👉 Tip: Check your MongoDB Atlas Network Access (IP Whitelist). Ensure 0.0.0.0/0 or your current IP is allowed.');
    }
  }
};

// Listen to connection events
mongoose.connection.on('error', (err) => {
  console.error(`❌ MongoDB Runtime Connection Error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected.');
});

mongoose.connection.on('reconnected', () => {
  console.log('🔄 MongoDB reconnected successfully.');
});
