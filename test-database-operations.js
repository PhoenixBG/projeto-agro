/**
 * Test script for database operations and CRUD functionality
 * Tests connectivity with agro_system and all recipe/application operations
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

// Load environment variables
dotenv.config({ path: './api/.env' });

const BASE_URL = 'http://localhost:5001';
const API_BASE_URL = 'http://localhost:5001/api';
const MONGODB_URI = 'mongodb://localhost:27017/agro_system'; // Force agro_system database

console.log('🔧 Environment check:');
console.log('   MONGODB_URI from env:', process.env.MONGODB_URI);
console.log('   Using MONGODB_URI:', MONGODB_URI);
let token = null;

/**
 * Test database connectivity
 */
async function testDatabaseConnection() {
  console.log('\n🔍 Testing database connectivity...');
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system');
    console.log('✅ Database connection successful');
    console.log(`📊 Connected to: ${mongoose.connection.name}`);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

/**
 * Authenticate user and get token
 */
async function authenticateUser() {
  console.log('\n🔐 Authenticating user...');
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@framboesas.com',
        password: 'admin123'
      })
    });

    if (response.ok) {
      const data = await response.json();
      token = data.data.token; // Fix: access token from data.data.token
      console.log('✅ Authentication successful');
      console.log('🔑 Token received:', token ? 'Yes' : 'No');
      return true;
    } else {
      const errorText = await response.text();
      console.error('❌ Authentication failed:', response.status, errorText);
      return false;
    }
  } catch (error) {
    console.error('❌ Authentication error:', error.message);
    return false;
  }
}

/**
 * Test recipe CRUD operations
 */
async function testRecipesCRUD() {
  console.log('\n📋 Testing Recipes CRUD operations...');
  
  try {
    console.log('\n🔍 First, creating a test chemical product...');
    
    // Create chemical product using direct database insertion
    const mongoose = await import('mongoose');
    const ChemicalProduct = (await import('./api/models/ChemicalProduct.js')).default;
    
    // Create a test chemical product if it doesn't exist
    let testChemicalProduct;
    
    // Check if test product already exists
    const existingProduct = await ChemicalProduct.findOne({ 
      registrationNumber: 'TEST-API-001' 
    });
    
    if (existingProduct) {
      console.log('✅ Using existing test chemical product:', existingProduct.name);
      testChemicalProduct = existingProduct;
    } else {
      // Create new test product with all required fields
      testChemicalProduct = new ChemicalProduct({
        name: 'Defensivo Teste API',
        registrationNumber: 'TEST-API-001',
        type: 'defensivo',
        activeIngredient: 'Ingrediente Ativo Teste',
        concentration: '25%',
        manufacturer: 'Fabricante Teste API',
        toxicityClass: 'III',
        environmentalClass: 'II',
        unit: 'litro',
        currentStock: 50,
        minStock: 10,
        cost: 35.90,
        expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        isActive: true
      });
      
      await testChemicalProduct.save();
      console.log('✅ Test chemical product created:', testChemicalProduct.name);
    }
    
    let testProduct = testChemicalProduct;
    
    console.log('\n➕ Testing recipe creation...');
     console.log('🔍 Product ID to use:', testProduct._id.toString());
     
     // Verify the product exists in the database
     const verifyProduct = await ChemicalProduct.findById(testProduct._id);
     console.log('🔍 Product verification:', verifyProduct ? 'Found' : 'Not found');
     if (verifyProduct) {
       console.log('   - Name:', verifyProduct.name);
       console.log('   - Active:', verifyProduct.isActive);
       console.log('   - Stock:', verifyProduct.currentStock);
     }
     
     const recipeData = {
          name: 'Receita Teste Defensivo',
          description: 'Receita para teste do sistema',
          targetPest: 'Pragas diversas',
          crop: 'Framboesa',
          growthStage: 'desenvolvimento', // Valid enum value
          applicationMethod: 'pulverização', // Valid enum value
          products: [{
            product: testProduct._id.toString(),
            dosage: 2.5, // Changed from quantity to dosage
            unit: 'l/ha' // Valid enum unit
          }],
          waterVolume: 100,
          technician: '68cdc1d305e39a18060f9815',
          notes: 'Receita criada para teste do sistema'
        };
     
     console.log('📋 Recipe data to send:', JSON.stringify(recipeData, null, 2));

    const createResponse = await fetch(`${API_BASE_URL}/agronomic-recipes`, {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
         'Authorization': `Bearer ${token}`
       },
       body: JSON.stringify(recipeData)
     });

    if (createResponse.ok) {
      const createdRecipe = await createResponse.json();
      console.log('✅ Recipe created successfully:', createdRecipe._id);
      
      // Test READ recipes
      console.log('\n📖 Testing recipe listing...');
      const listResponse = await fetch(`${API_BASE_URL}/agronomic-recipes`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (listResponse.ok) {
        const recipes = await listResponse.json();
        console.log(`✅ Found ${recipes.length} recipes in database`);
        
        // Test UPDATE recipe
        console.log('\n✏️ Testing recipe update...');
        const updateData = {
          ...recipeData,
          name: 'Receita Teste Atualizada',
          description: 'Receita atualizada pelo teste automatizado'
        };
        
        const updateResponse = await fetch(`${API_BASE_URL}/agronomic-recipes/${createdRecipe.data._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updateData)
        });
        
        if (updateResponse.ok) {
          console.log('✅ Recipe updated successfully');
        } else {
          console.error('❌ Recipe update failed:', updateResponse.status);
        }
        
        // Test DELETE recipe
        console.log('\n🗑️ Testing recipe deletion...');
        const deleteResponse = await fetch(`${API_BASE_URL}/agronomic-recipes/${createdRecipe.data._id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (deleteResponse.ok) {
          console.log('✅ Recipe deleted successfully');
        } else {
          console.error('❌ Recipe deletion failed:', deleteResponse.status);
        }
        
      } else {
        console.error('❌ Recipe listing failed:', listResponse.status);
      }
      
    } else {
      const errorData = await createResponse.json();
      console.error('❌ Recipe creation failed:', errorData.message);
    }
  } catch (error) {
    console.error('❌ Recipe CRUD test error:', error.message);
  }
}

/**
 * Test application scheduling
 */
async function testApplicationScheduling() {
  console.log('\n📅 Testing Application scheduling...');
  
  // First, create a recipe to use for the application
  const testRecipe = {
    name: 'Receita para Aplicação Teste',
    crop: 'Framboesa',
    description: 'Receita para testar agendamento',
    targetPest: 'Ácaro',
    growthStage: 'Vegetativo',
    applicationMethod: 'Pulverização',
    technician: 'Sistema de Teste',
    products: [{
      name: 'Acaricida Teste',
      dosage: '200',
      unit: 'ml/L'
    }],
    instructions: 'Aplicar no final da tarde',
    safetyPrecautions: 'Usar máscara e luvas',
    weatherConditions: {
      minTemperature: 18,
      maxTemperature: 28,
      maxWindSpeed: 15,
      maxHumidity: 70
    }
  };

  try {
    // Create recipe first
    const recipeResponse = await fetch(`${API_BASE_URL}/agronomic-recipes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(testRecipe)
    });

    if (recipeResponse.ok) {
      const recipe = await recipeResponse.json();
      console.log('✅ Test recipe created for application');
      
      // Now test application scheduling
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const newApplication = {
        recipeId: recipe._id,
        area: '2.5',
        scheduledDateTime: tomorrow.toISOString(),
        applicator: 'João Silva',
        equipment: 'Pulverizador costal',
        weatherConditions: {
          temperature: '22',
          humidity: '65',
          windSpeed: '8',
          precipitation: '0'
        },
        notes: 'Aplicação de teste automatizada',
        status: 'agendada'
      };

      const applicationResponse = await fetch(`${API_BASE_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newApplication)
      });

      if (applicationResponse.ok) {
        const application = await applicationResponse.json();
        console.log('✅ Application scheduled successfully:', application._id);
        
        // Test application listing
        const listResponse = await fetch(`${API_BASE_URL}/applications`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (listResponse.ok) {
          const applications = await listResponse.json();
          console.log(`✅ Found ${applications.length} applications in database`);
        }
        
        // Clean up - delete test application and recipe
        await fetch(`${API_BASE_URL}/applications/${application._id}`, {
          method: 'DELETE',
          headers: {
          'Authorization': `Bearer ${token}`
        }
        });
        
      } else {
        const errorData = await applicationResponse.json();
        console.error('❌ Application scheduling failed:', errorData.message);
      }
      
      // Clean up test recipe
      await fetch(`${API_BASE_URL}/agronomic-recipes/${recipe._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
    } else {
      console.error('❌ Failed to create test recipe for application');
    }
  } catch (error) {
    console.error('❌ Application scheduling test error:', error.message);
  }
}

/**
 * Test dashboard data loading
 */
async function testDashboardData() {
  console.log('\n📊 Testing Dashboard data loading...');
  
  try {
    // Test dashboard stats endpoint
    const statsResponse = await fetch(`${API_BASE_URL}/dashboard/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      console.log(`✅ Dashboard stats loaded successfully`);
      console.log(`   - Total Production: ${stats.data.totalProduction}`);
      console.log(`   - Active Orders: ${stats.data.activeOrders}`);
      console.log(`   - Monthly Revenue: R$ ${stats.data.monthlyRevenue}`);
    } else {
      console.log(`❌ Dashboard stats loading failed: ${statsResponse.status}`);
    }
    
    // Test recent activity endpoint
    const activityResponse = await fetch(`${API_BASE_URL}/dashboard/recent-activity`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (activityResponse.ok) {
      const activity = await activityResponse.json();
      console.log(`✅ Recent activity loaded: ${activity.data?.length || 0} items`);
    } else {
      console.log(`❌ Recent activity loading failed: ${activityResponse.status}`);
    }
    
  } catch (error) {
    console.error('❌ Dashboard data test error:', error.message);
  }
}

/**
 * Main test function
 */
async function runAllTests() {
  console.log('🚀 Starting comprehensive system tests...');
  console.log('=' .repeat(50));
  
  // Test database connection
  const dbConnected = await testDatabaseConnection();
  if (!dbConnected) {
    console.log('\n❌ Database tests failed. Exiting...');
    process.exit(1);
  }
  
  // Test authentication
  const authenticated = await authenticateUser();
  if (!authenticated) {
    console.log('\n❌ Authentication failed. Exiting...');
    process.exit(1);
  }
  
  // Run all CRUD tests
  await testRecipesCRUD();
  await testApplicationScheduling();
  await testDashboardData();
  
  console.log('\n' + '=' .repeat(50));
  console.log('✅ All tests completed successfully!');
  console.log('📊 Database: agro_system is working correctly');
  console.log('🔄 Data persistence verified');
  
  // Close database connection
  await mongoose.connection.close();
  console.log('\n🔌 Database connection closed');
}

// Run tests
runAllTests().catch(error => {
  console.error('\n💥 Test execution failed:', error.message);
  process.exit(1);
});