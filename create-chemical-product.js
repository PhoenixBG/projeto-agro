import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ChemicalProduct from './api/models/ChemicalProduct.js';

// Load environment variables
dotenv.config();

/**
 * Script to create a test chemical product for testing purposes
 * Creates a defensive chemical product with valid data
 */
async function createTestChemicalProduct() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB successfully');
    
    // Check if test product already exists
    const existingProduct = await ChemicalProduct.findOne({ 
      registrationNumber: 'TEST-12345' 
    });
    
    if (existingProduct) {
      console.log('⚠️  Test chemical product already exists:', existingProduct.name);
      console.log('📋 Product ID:', existingProduct._id);
      return existingProduct;
    }
    
    // Create test chemical product
    const testProduct = new ChemicalProduct({
      name: 'Defensivo Teste Glifosato',
      type: 'defensivo',
      activeIngredient: 'Glifosato',
      concentration: '480 g/L',
      manufacturer: 'Fabricante Teste Ltda',
      registrationNumber: 'TEST-12345',
      toxicityClass: 'III',
      environmentalClass: 'II',
      unit: 'litro',
      currentStock: 100,
      minStock: 20,
      cost: 25.50,
      price: 35.00,
      expirationDate: new Date('2025-12-31'),
      gracePeriod: 7,
      isActive: true,
      notes: 'Produto químico criado para testes do sistema de receitas agronômicas'
    });
    
    await testProduct.save();
    console.log('✅ Test chemical product created successfully!');
    console.log('📋 Product details:');
    console.log('   - Name:', testProduct.name);
    console.log('   - Type:', testProduct.type);
    console.log('   - ID:', testProduct._id);
    console.log('   - Stock:', testProduct.currentStock, testProduct.unit);
    
    return testProduct;
    
  } catch (error) {
    console.error('❌ Error creating test chemical product:', error.message);
    throw error;
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Execute the script
if (import.meta.url === `file://${process.argv[1]}`) {
  createTestChemicalProduct()
    .then(() => {
      console.log('🎉 Script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Script failed:', error);
      process.exit(1);
    });
}

export default createTestChemicalProduct;