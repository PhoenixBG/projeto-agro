#!/usr/bin/env node

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import seedDatabase from '../utils/seedData.js';

// Load environment variables
dotenv.config();

/**
 * Connect to MongoDB
 */
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

/**
 * Main function to run the seed
 */
const runSeed = async () => {
  try {
    console.log('Starting manual database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Run seed
    await seedDatabase();
    
    console.log('Manual database seeding completed successfully!');
    console.log('\nDefault admin credentials:');
    console.log('Email: admin@framboesas.com');
    console.log('Password: admin123');
    console.log('\nPlease change the admin password after first login.');
    
  } catch (error) {
    console.error('Error during manual seeding:', error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  }
};

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT. Closing database connection...');
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nReceived SIGTERM. Closing database connection...');
  await mongoose.connection.close();
  process.exit(0);
});

// Run the seed
runSeed();