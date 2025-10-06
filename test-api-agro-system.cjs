/**
 * Test script to verify API connectivity with agro_system database
 * Tests authentication and basic endpoints functionality
 */
const axios = require('axios');

// API base URL
const API_BASE = 'http://localhost:5001/api';

// Test credentials (admin user found in agro_system)
const testCredentials = {
  email: 'admin@framboesas.com',
  password: 'admin123' // Default admin password
};

async function testAPIConnectivity() {
  console.log('🔍 Testing API connectivity with agro_system database...');
  
  try {
    // Test 1: Health check
    console.log('\n1️⃣ Testing health endpoint...');
    const healthResponse = await axios.get('http://localhost:5001/health');
    console.log('✅ Health check:', healthResponse.data);
    
    // Test 2: Login with admin credentials
    console.log('\n2️⃣ Testing login with admin@framboesas.com...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, testCredentials);
    
    if (loginResponse.data.success) {
      console.log('✅ Login successful');
      console.log('📋 Login response:', JSON.stringify(loginResponse.data, null, 2));
      
      const user = loginResponse.data.user || loginResponse.data.data?.user;
      if (user) {
        console.log('👤 User:', user.email, '- Role:', user.role);
      } else {
        console.log('⚠️ User data not found in expected format');
      }
      
      const token = loginResponse.data.token || loginResponse.data.data?.token;
      if (!token) {
        console.log('❌ Token não encontrado na resposta');
        return;
      }
      const headers = { Authorization: `Bearer ${token}` };
      
      // Test 3: Get user profile
      console.log('\n3️⃣ Testing /auth/me endpoint...');
      const meResponse = await axios.get(`${API_BASE}/auth/me`, { headers });
      console.log('📋 Me response:', JSON.stringify(meResponse.data, null, 2));
      
      const profileUser = meResponse.data.user || meResponse.data.data?.user;
      if (profileUser) {
        console.log('✅ Profile retrieved:', profileUser.email);
      } else {
        console.log('⚠️ Profile user data not found in expected format');
      }
      
      // Test 4: Test products endpoint
      console.log('\n4️⃣ Testing /products endpoint...');
      const productsResponse = await axios.get(`${API_BASE}/products`, { headers });
      console.log('✅ Products retrieved:', productsResponse.data.length, 'products');
      
      // Test 5: Test clients endpoint
      console.log('\n5️⃣ Testing /clients endpoint...');
      const clientsResponse = await axios.get(`${API_BASE}/clients`, { headers });
      console.log('✅ Clients retrieved:', clientsResponse.data.length, 'clients');
      
      // Test 6: Test suppliers endpoint
      console.log('\n6️⃣ Testing /suppliers endpoint...');
      const suppliersResponse = await axios.get(`${API_BASE}/suppliers`, { headers });
      console.log('✅ Suppliers retrieved:', suppliersResponse.data.length, 'suppliers');
      
      // Test 7: Test dashboard endpoint (reports related)
      console.log('\n7️⃣ Testing /dashboard endpoint...');
      try {
        const dashboardResponse = await axios.get(`${API_BASE}/dashboard`, { headers });
        console.log('✅ Dashboard data retrieved successfully');
        console.log('📊 Dashboard stats:', JSON.stringify(dashboardResponse.data, null, 2));
      } catch (dashError) {
        console.log('⚠️ Dashboard endpoint error:', dashError.response?.data?.message || dashError.message);
      }
      
    } else {
      console.log('❌ Login failed:', loginResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ API test error:', error.response?.data?.message || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('🔌 Server appears to be offline. Make sure the backend is running on port 5001.');
    }
  }
}

// Run the test
testAPIConnectivity().catch(console.error);