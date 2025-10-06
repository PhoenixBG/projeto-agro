/**
 * Script to test MongoDB connection and verify agro_system database
 * Tests database connectivity and lists collections
 */

import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from parent directory
dotenv.config({ path: join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';

async function testDatabaseConnection() {
  console.log('🔍 Testing MongoDB connection...');
  console.log('📍 Connection URI:', MONGODB_URI);
  
  let client;
  
  try {
    // Connect to MongoDB
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('✅ Successfully connected to MongoDB');
    
    // Get database name from URI
    const dbName = MONGODB_URI.split('/').pop().split('?')[0];
    console.log('🗄️  Database name:', dbName);
    
    // Get database instance
    const db = client.db(dbName);
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('📋 Collections found:', collections.length);
    
    if (collections.length > 0) {
      console.log('📂 Collection names:');
      collections.forEach(collection => {
        console.log(`   - ${collection.name}`);
      });
      
      // Test a simple query on users collection if it exists
      const usersCollection = collections.find(c => c.name === 'users');
      if (usersCollection) {
        const userCount = await db.collection('users').countDocuments();
        console.log(`👥 Users in database: ${userCount}`);
      }
      
      // Test agronomic_recipes collection if it exists
      const recipesCollection = collections.find(c => c.name === 'agronomic_recipes');
      if (recipesCollection) {
        const recipeCount = await db.collection('agronomic_recipes').countDocuments();
        console.log(`📋 Agronomic recipes in database: ${recipeCount}`);
      }
      
      // Test applications collection if it exists
      const applicationsCollection = collections.find(c => c.name === 'applications');
      if (applicationsCollection) {
        const applicationCount = await db.collection('applications').countDocuments();
        console.log(`🚜 Applications in database: ${applicationCount}`);
      }
    } else {
      console.log('⚠️  No collections found in database');
    }
    
    console.log('✅ Database connection test completed successfully');
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('Error details:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('💡 Suggestion: Make sure MongoDB is running on your system');
      console.error('   - Start MongoDB with: brew services start mongodb-community');
      console.error('   - Or check if MongoDB is installed');
    }
    
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the test
testDatabaseConnection().catch(console.error);