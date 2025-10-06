const axios = require('axios');

/**
 * Test script to verify dashboard endpoint functionality with agro_system database
 * This script authenticates with the API and tests the dashboard stats endpoint
 */
async function testDashboard() {
  try {
    console.log('🔐 Testing login...');
    
    // Login to get token
    const loginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    console.log('✅ Login successful');
    console.log('Login response:', JSON.stringify(loginResponse.data, null, 2));
    console.log('User:', loginResponse.data.user?.email || loginResponse.data.data?.user?.email || 'N/A');
    
    const token = loginResponse.data.token || loginResponse.data.data?.token;
    if (!token) {
      console.error('❌ No token received from login');
      console.error('Full response:', JSON.stringify(loginResponse.data, null, 2));
      return;
    }
    
    console.log('🔑 Token obtained successfully');
    
    console.log('\n📊 Testing dashboard stats endpoint...');
    
    // Test dashboard stats endpoint
    const dashboardResponse = await axios.get('http://localhost:5001/api/dashboard/stats', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Dashboard stats loaded successfully');
    console.log('Dashboard data:', JSON.stringify(dashboardResponse.data, null, 2));
    
    console.log('\n📈 Testing dashboard reports endpoint...');
    
    // Test reports endpoint
    const reportsResponse = await axios.get('http://localhost:5001/api/dashboard/reports', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Dashboard reports loaded successfully');
    console.log('Reports data:', JSON.stringify(reportsResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ Error testing dashboard:', error.response?.data || error.message);
  }
}

// Run the test
testDashboard();