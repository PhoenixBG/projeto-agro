/**
 * Test script to check agro_system database connection and data
 * Verifies if the database exists and contains necessary collections
 */
const { MongoClient } = require('mongodb');

// Connection URI for agro_system database
const uri = 'mongodb://localhost:27017/agro_system';

async function testAgroSystemConnection() {
  const client = new MongoClient(uri);
  
  try {
    console.log('🔍 Testing connection to agro_system database...');
    
    // Connect to MongoDB
    await client.connect();
    console.log('✅ Connected to MongoDB successfully');
    
    const db = client.db('agro_system');
    
    // List all collections in agro_system database
    const collections = await db.listCollections().toArray();
    console.log('\n📊 Collections in agro_system database:');
    
    if (collections.length === 0) {
      console.log('❌ No collections found in agro_system database');
    } else {
      for (const collection of collections) {
        const count = await db.collection(collection.name).countDocuments();
        console.log(`  - ${collection.name}: ${count} documents`);
      }
    }
    
    // Check for essential collections
    const essentialCollections = ['users', 'products', 'orders', 'clients', 'suppliers'];
    console.log('\n🔍 Checking essential collections:');
    
    for (const collectionName of essentialCollections) {
      const exists = collections.some(col => col.name === collectionName);
      const count = exists ? await db.collection(collectionName).countDocuments() : 0;
      console.log(`  - ${collectionName}: ${exists ? '✅' : '❌'} exists (${count} documents)`);
    }
    
    // Check for admin user
    console.log('\n👤 Checking for admin users:');
    const usersCollection = db.collection('users');
    const adminUsers = await usersCollection.find({
      $or: [
        { email: 'admin@sistema.com' },
        { email: 'admin@framboesas.com' },
        { role: 'admin' }
      ]
    }).toArray();
    
    if (adminUsers.length > 0) {
      console.log('✅ Admin users found:');
      adminUsers.forEach(user => {
        console.log(`  - ${user.email} (${user.role || 'no role'})`);
      });
    } else {
      console.log('❌ No admin users found');
    }
    
  } catch (error) {
    console.error('❌ Error testing agro_system connection:', error.message);
  } finally {
    await client.close();
    console.log('\n🔌 Connection closed');
  }
}

// Run the test
testAgroSystemConnection().catch(console.error);