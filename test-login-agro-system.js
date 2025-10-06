// Test login with agro_system database credentials
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

/**
 * Test login functionality with agro_system database credentials
 * This script verifies if the user can authenticate successfully
 */
async function testLogin() {
  console.log('🔍 Testing login with agro_system credentials...');
  
  try {
    // Test login with admin@sistema.com credentials
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    console.log('✅ Login successful!');
    console.log('📋 Login response:', {
      success: loginResponse.data.success,
      message: loginResponse.data.message,
      hasToken: !!loginResponse.data.data?.token,
      hasUser: !!loginResponse.data.data?.user
    });
    
    if (loginResponse.data.data?.token) {
      // Test /auth/me endpoint with the token
      const token = loginResponse.data.data.token;
      const meResponse = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('✅ /auth/me endpoint working!');
      console.log('👤 User info:', {
        id: meResponse.data.data.user._id,
        email: meResponse.data.data.user.email,
        name: meResponse.data.data.user.name,
        role: meResponse.data.data.user.role,
        permissionsCount: meResponse.data.data.user.permissions ? meResponse.data.data.user.permissions.length : 0
      });
      
      // Check specific permissions
      if (meResponse.data.data.user.permissions) {
        const permissions = meResponse.data.data.user.permissions;
        const importantModules = ['dashboard', 'applications', 'usuarios', 'producao', 'estoque'];
        
        console.log('🔐 Permission status:');
        importantModules.forEach(module => {
          const modulePerms = permissions[module];
          if (modulePerms) {
            const hasView = modulePerms.view;
            console.log(`  ${module}: ${hasView ? '✅' : '❌'} (view: ${hasView})`);
          } else {
            console.log(`  ${module}: ❌ (module not found)`);
          }
        });
      }
      
      return {
        success: true,
        token: token,
        user: meResponse.data.data.user,
        permissions: meResponse.data.data.user.permissions
      };
    }
    
  } catch (error) {
    console.error('❌ Login test failed:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

// Run the test
testLogin().then(result => {
  console.log('\n📊 Test Result:', result.success ? 'SUCCESS' : 'FAILED');
  process.exit(result.success ? 0 : 1);
}).catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});