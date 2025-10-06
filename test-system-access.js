/**
 * Complete system access test after permission fixes
 * Tests login, authentication, and page access functionality
 */
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';
const FRONTEND_URL = 'http://localhost:5173';

/**
 * Test complete system functionality
 */
async function testSystemAccess() {
  console.log('🚀 Testing complete system access after permission fixes...');
  console.log('=' .repeat(60));
  
  try {
    // Step 1: Test login
    console.log('\n1️⃣ Testing login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Login failed: ' + loginResponse.data.message);
    }
    
    const token = loginResponse.data.data.token;
    const user = loginResponse.data.data.user;
    
    console.log('✅ Login successful!');
    console.log('👤 User:', user.name, '(' + user.email + ')');
    console.log('🔑 Token received:', token ? 'Yes' : 'No');
    
    // Step 2: Test /auth/me endpoint
    console.log('\n2️⃣ Testing /auth/me endpoint...');
    const meResponse = await axios.get(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!meResponse.data.success) {
      throw new Error('/auth/me failed: ' + meResponse.data.message);
    }
    
    console.log('✅ /auth/me working!');
    const userPermissions = meResponse.data.data.user.permissions;
    
    // Step 3: Check permissions
    console.log('\n3️⃣ Checking user permissions...');
    const requiredModules = ['dashboard', 'applications', 'usuarios', 'producao', 'estoque', 'relatorios'];
    let permissionIssues = [];
    
    console.log(`📋 Total permissions found: ${userPermissions.length}`);
    
    requiredModules.forEach(module => {
      // Find view permission for this module
      const viewPermission = userPermissions.find(p => 
        p.permission.name === module && p.permission.action === 'view' && p.isGranted
      );
      
      if (viewPermission) {
        console.log(`✅ ${module}: view permission granted`);
      } else {
        console.log(`❌ ${module}: view permission missing`);
        permissionIssues.push(module);
      }
    });
    
    // Show all available permissions for debugging
    console.log('\n🔍 Available permissions:');
    const modulePermissions = {};
    userPermissions.forEach(p => {
      if (p.isGranted) {
        if (!modulePermissions[p.permission.name]) {
          modulePermissions[p.permission.name] = [];
        }
        modulePermissions[p.permission.name].push(p.permission.action);
      }
    });
    
    Object.keys(modulePermissions).forEach(module => {
      console.log(`   ${module}: ${modulePermissions[module].join(', ')}`);
    });
    
    // Step 4: Test key API endpoints
    console.log('\n4️⃣ Testing key API endpoints...');
    const endpoints = [
      { path: '/dashboard/reports', name: 'Dashboard Reports' },
      { path: '/applications', name: 'Applications' },
      { path: '/users', name: 'Users' }
    ];
    
    for (const endpoint of endpoints) {
      try {
        const response = await axios.get(`${API_BASE_URL}${endpoint.path}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        console.log(`✅ ${endpoint.name}: ${response.status} - ${response.data.success ? 'Success' : 'Failed'}`);
      } catch (error) {
        console.log(`❌ ${endpoint.name}: ${error.response?.status || 'Error'} - ${error.response?.data?.message || error.message}`);
      }
    }
    
    // Step 5: Summary
    console.log('\n' + '=' .repeat(60));
    console.log('📊 SYSTEM ACCESS TEST SUMMARY');
    console.log('=' .repeat(60));
    
    if (permissionIssues.length === 0) {
      console.log('✅ All permissions are correctly configured!');
      console.log('✅ User should be able to access all pages without "Acesso Negado" error');
      console.log('🎉 System is ready for use!');
    } else {
      console.log('⚠️  Some permission issues found:');
      permissionIssues.forEach(module => {
        console.log(`   - ${module} module needs view permission`);
      });
    }
    
    console.log('\n🌐 Frontend URL:', FRONTEND_URL);
    console.log('🔐 Login credentials: admin@sistema.com / admin123');
    console.log('💾 Database: agro_system');
    
    return {
      success: true,
      permissionIssues: permissionIssues,
      token: token,
      user: user
    };
    
  } catch (error) {
    console.error('\n❌ System access test failed:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

// Run the test
testSystemAccess().then(result => {
  console.log('\n🏁 Test completed:', result.success ? 'SUCCESS' : 'FAILED');
  process.exit(result.success ? 0 : 1);
}).catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});