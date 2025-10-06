/**
 * Script de depuração para produtos químicos
 * Debug script for chemical products validation
 */

import mongoose from 'mongoose';
import ChemicalProduct from './api/models/ChemicalProduct.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: './api/.env' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';

async function debugChemicalProducts() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Database connection successful');
    console.log('📊 Connected to:', mongoose.connection.name);

    // List all chemical products
    console.log('\n📋 Listing all chemical products...');
    const allProducts = await ChemicalProduct.find({});
    console.log(`Found ${allProducts.length} chemical products:`);
    
    allProducts.forEach((product, index) => {
      console.log(`${index + 1}. ID: ${product._id}`);
      console.log(`   Name: ${product.name}`);
      console.log(`   Registration: ${product.registrationNumber}`);
      console.log(`   Active: ${product.isActive}`);
      console.log(`   Stock: ${product.currentStock}`);
      console.log('   ---');
    });

    // Test specific product ID from our test
    const testProductId = '68db11a39e2612c6db09a54f';
    console.log(`\n🔍 Testing specific product ID: ${testProductId}`);
    
    // Check if it's a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(testProductId)) {
      console.log('❌ Invalid ObjectId format');
    } else {
      console.log('✅ Valid ObjectId format');
      
      // Try to find the product
      const specificProduct = await ChemicalProduct.findById(testProductId);
      if (specificProduct) {
        console.log('✅ Product found by ID:');
        console.log(`   Name: ${specificProduct.name}`);
        console.log(`   Active: ${specificProduct.isActive}`);
        console.log(`   Stock: ${specificProduct.currentStock}`);
      } else {
        console.log('❌ Product not found by ID');
      }
      
      // Test the exact query used in the controller
      console.log('\n🔍 Testing controller validation query...');
      const productIds = [testProductId];
      const existingProducts = await ChemicalProduct.find({
        _id: { $in: productIds },
        isActive: true
      });
      
      console.log(`Query result: Found ${existingProducts.length} products`);
      console.log(`Expected: ${productIds.length} products`);
      
      if (existingProducts.length !== productIds.length) {
        console.log('❌ Validation would fail - products not found or inactive');
        
        // Check each product individually
        for (const id of productIds) {
          const product = await ChemicalProduct.findById(id);
          if (!product) {
            console.log(`   - Product ${id}: NOT FOUND`);
          } else if (!product.isActive) {
            console.log(`   - Product ${id}: INACTIVE (${product.name})`);
          } else {
            console.log(`   - Product ${id}: OK (${product.name})`);
          }
        }
      } else {
        console.log('✅ Validation would pass');
      }
    }

    // Create a new test product if needed
    console.log('\n➕ Creating a fresh test product...');
    const newTestProduct = new ChemicalProduct({
      name: 'Produto Teste Debug',
      registrationNumber: 'DEBUG-001',
      type: 'defensivo',
      activeIngredient: 'Ingrediente Teste',
      concentration: '10%',
      manufacturer: 'Fabricante Teste',
      toxicityClass: 'III',
      environmentalClass: 'II',
      unit: 'litro',
      currentStock: 100,
      minStock: 10,
      cost: 25.50,
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      isActive: true
    });
    
    await newTestProduct.save();
    console.log('✅ New test product created:');
    console.log(`   ID: ${newTestProduct._id}`);
    console.log(`   Name: ${newTestProduct.name}`);
    console.log(`   Active: ${newTestProduct.isActive}`);
    
    // Test validation with the new product
    console.log('\n🔍 Testing validation with new product...');
    const newProductIds = [newTestProduct._id.toString()];
    const validationResult = await ChemicalProduct.find({
      _id: { $in: newProductIds },
      isActive: true
    });
    
    console.log(`Validation result: Found ${validationResult.length} products`);
    console.log(`Expected: ${newProductIds.length} products`);
    
    if (validationResult.length === newProductIds.length) {
      console.log('✅ Validation would pass with new product');
    } else {
      console.log('❌ Validation would still fail');
    }

  } catch (error) {
    console.error('❌ Error during debugging:', error);
  } finally {
    console.log('\n🔌 Closing database connection...');
    await mongoose.connection.close();
    console.log('✅ Connection closed');
  }
}

// Run the debug script
debugChemicalProducts().catch(console.error);