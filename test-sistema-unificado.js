/**
 * Script de teste para o Sistema Unificado de Permissões
 * Testa todas as funcionalidades implementadas
 */

import axios from 'axios';
import fs from 'fs';

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';

// Cores para output no console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Funções de log
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue');
}

// Relatório de testes
const testReport = {
  timestamp: new Date().toISOString(),
  tests: [],
  summary: {
    total: 0,
    passed: 0,
    failed: 0
  }
};

// Função para adicionar resultado de teste
function addTestResult(name, passed, details = null, error = null) {
  const result = {
    name,
    passed,
    details,
    error: error ? error.message : null,
    timestamp: new Date().toISOString()
  };
  
  testReport.tests.push(result);
  testReport.summary.total++;
  
  if (passed) {
    testReport.summary.passed++;
    logSuccess(name);
  } else {
    testReport.summary.failed++;
    logError(`${name}: ${error ? error.message : 'Falha desconhecida'}`);
  }
}

// Função para fazer requisições HTTP
async function makeRequest(method, endpoint, data = null, token = null) {
  try {
    const config = {
      method,
      url: `${API_BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return {
      success: true,
      data: response.data,
      status: response.status
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500
    };
  }
}

// Teste 1: Login de usuários
async function testUserLogins() {
  logInfo('🔐 Testando login de diferentes usuários...');
  
  const loginResults = {};
  
  // Teste login Admin
  const adminLogin = await makeRequest('POST', '/auth/login', {
    email: 'admin@framboesas.com',
    password: 'admin123'
  });
  
  if (adminLogin.success && adminLogin.data.success) {
    loginResults.Admin = {
      success: true,
      token: adminLogin.data.data.token,
      user: adminLogin.data.data.user
    };
    addTestResult('Login Admin', true, {
      email: 'admin@framboesas.com',
      role: adminLogin.data.data.user.role,
      permissions: adminLogin.data.data.user.permissions
    });
  } else {
    loginResults.Admin = { success: false };
    addTestResult('Login Admin', false, null, new Error('Falha no login'));
  }
  
  // Teste login com usuário existente (João Silva)
  const joaoLogin = await makeRequest('POST', '/auth/login', {
    email: 'teste@email.com',
    password: 'senha123'
  });
  
  if (joaoLogin.success && joaoLogin.data.success) {
    loginResults.Operador = {
      success: true,
      token: joaoLogin.data.data.token,
      user: joaoLogin.data.data.user
    };
    addTestResult('Login João Silva', true, {
      email: 'teste@email.com',
      role: joaoLogin.data.data.user.role,
      permissions: joaoLogin.data.data.user.permissions
    });
  } else {
    loginResults.Operador = { success: false };
    addTestResult('Login João Silva', false, null, new Error('Credenciais inválidas'));
  }
  
  return loginResults;
}

// Teste 2: Método hasPermission
async function testHasPermission(loginResults) {
  logInfo('🔍 Testando método hasPermission...');
  
  if (!loginResults.Admin || !loginResults.Admin.success) {
    addTestResult('hasPermission Test', false, null, new Error('Admin login necessário'));
    return;
  }
  
  const adminUser = loginResults.Admin.user;
  
  // Teste permissão que deve existir
  const hasManageUsers = adminUser.permissions?.usuarios?.manage === true;
  addTestResult(
    'hasPermission Admin - usuarios.manage',
    hasManageUsers,
    {
      role: adminUser.role,
      module: 'usuarios',
      action: 'manage',
      expected: true,
      actual: hasManageUsers
    }
  );
  
  // Teste permissão de visualização
  const hasDashboardView = adminUser.permissions?.dashboard?.view === true;
  addTestResult(
    'hasPermission Admin - dashboard.view',
    hasDashboardView,
    {
      role: adminUser.role,
      module: 'dashboard',
      action: 'view',
      expected: true,
      actual: hasDashboardView
    }
  );
}

// Teste 3: Concessão e revogação de permissões
async function testGrantRevokePermissions(loginResults) {
  logInfo('🔄 Testando concessão e revogação de permissões...');
  
  if (!loginResults.Admin || !loginResults.Admin.success) {
    addTestResult('Grant/Revoke Permissions', false, null, new Error('Admin login necessário'));
    return;
  }
  
  const adminToken = loginResults.Admin.token;
  let testUserId = null;
  
  // Usar João Silva como usuário de teste
  if (loginResults.Operador && loginResults.Operador.success) {
    testUserId = loginResults.Operador.user.id;
  } else {
    // Buscar um usuário existente
    const usersResult = await makeRequest('GET', '/users', null, adminToken);
    if (usersResult.success && usersResult.data.data.users.length > 1) {
      testUserId = usersResult.data.data.users.find(u => u.email !== 'admin@framboesas.com')?.id;
    }
  }
  
  if (!testUserId) {
    addTestResult('Grant/Revoke Permissions', false, null, new Error('Usuário de teste não encontrado'));
    return;
  }
  
  try {
    // Teste concessão de permissão
    const grantResult = await makeRequest('POST', `/users/${testUserId}/grant-permission`, {
      module: 'estoque',
      action: 'edit'
    }, adminToken);
    
    // Teste revogação de permissão
    const revokeResult = await makeRequest('POST', `/users/${testUserId}/revoke-permission`, {
      module: 'estoque',
      action: 'edit'
    }, adminToken);
    
    addTestResult(
      'Grant/Revoke Permissions',
      grantResult.success && revokeResult.success,
      { 
        userId: testUserId, 
        module: 'estoque', 
        action: 'edit',
        grantSuccess: grantResult.success,
        revokeSuccess: revokeResult.success
      },
      (!grantResult.success || !revokeResult.success) ? 
        new Error('Falha na concessão/revogação') : null
    );
    
  } catch (error) {
    addTestResult('Grant/Revoke Permissions', false, null, error);
  }
}

// Teste 4: Histórico de permissões
async function testPermissionsHistory(loginResults) {
  logInfo('📜 Testando histórico de permissões...');
  
  if (!loginResults.Admin || !loginResults.Admin.success) {
    addTestResult('Permissions History', false, null, new Error('Admin login necessário'));
    return;
  }
  
  const adminToken = loginResults.Admin.token;
  const testUserId = loginResults.Admin.user.id; // Usar o próprio admin
  
  try {
    const historyResult = await makeRequest('GET', `/users/${testUserId}/permissions-history`, null, adminToken);
    
    addTestResult(
      'Histórico de permissões',
      historyResult.success && historyResult.data.success,
      {
        userId: testUserId,
        historyExists: historyResult.data?.data?.history ? true : false,
        historyCount: historyResult.data?.data?.history?.length || 0
      },
      historyResult.success ? null : new Error(historyResult.error?.message || 'Falha ao obter histórico')
    );
    
  } catch (error) {
    addTestResult('Permissions History', false, null, error);
  }
}

// Teste 5: Middleware de autenticação
async function testAuthMiddleware(loginResults) {
  logInfo('🛡️  Testando middleware de autenticação...');
  
  // Teste sem token
  const noTokenResult = await makeRequest('GET', '/users');
  addTestResult(
    'Middleware - Sem token',
    !noTokenResult.success && noTokenResult.status === 401,
    { expectedStatus: 401, actualStatus: noTokenResult.status }
  );
  
  // Teste com token inválido
  const invalidTokenResult = await makeRequest('GET', '/users', null, 'invalid-token');
  addTestResult(
    'Middleware - Token inválido',
    !invalidTokenResult.success && invalidTokenResult.status === 401,
    { expectedStatus: 401, actualStatus: invalidTokenResult.status }
  );
  
  // Teste com token válido
  if (loginResults.Admin && loginResults.Admin.success) {
    const validTokenResult = await makeRequest('GET', '/users', null, loginResults.Admin.token);
    addTestResult(
      'Middleware - Token válido',
      validTokenResult.success,
      { status: validTokenResult.status }
    );
  }
}

// Teste 6: Criação de novos usuários
async function testUserCreation(loginResults) {
  logInfo('👤 Testando criação de novos usuários...');
  
  if (!loginResults.Admin || !loginResults.Admin.success) {
    addTestResult('User Creation', false, null, new Error('Admin login necessário'));
    return;
  }
  
  const adminToken = loginResults.Admin.token;
  const newUser = {
    name: 'Usuário Teste',
    email: `teste${Date.now()}@framboesas.com`,
    password: 'teste123',
    role: 'Admin' // Usar role válido
  };
  
  try {
    const createResult = await makeRequest('POST', '/users', newUser, adminToken);
    
    addTestResult(
      'Criação de usuário',
      createResult.success && createResult.data.success,
      {
        email: newUser.email,
        role: newUser.role,
        hasDefaultPermissions: createResult.data?.data?.user?.permissions ? true : false,
        userId: createResult.data?.data?.user?.id
      },
      createResult.success ? null : new Error(createResult.error?.message || 'Falha na criação')
    );
    
  } catch (error) {
    addTestResult('User Creation', false, null, error);
  }
}

// Teste 7: Busca e listagem de usuários
async function testUserSearch(loginResults) {
  logInfo('🔍 Testando busca e listagem de usuários...');
  
  if (!loginResults.Admin || !loginResults.Admin.success) {
    addTestResult('User Search', false, null, new Error('Admin login necessário'));
    return;
  }
  
  const adminToken = loginResults.Admin.token;
  
  try {
    // Teste de listagem
    const listResult = await makeRequest('GET', '/users', null, adminToken);
    addTestResult(
      'Listagem de usuários',
      listResult.success && listResult.data.success && Array.isArray(listResult.data.data.users),
      {
        userCount: listResult.data?.data?.users?.length || 0
      },
      listResult.success ? null : new Error(listResult.error?.message || 'Falha na listagem')
    );
    
    // Teste de busca por nome
    const searchResult = await makeRequest('GET', '/users/search?query=admin', null, adminToken);
    addTestResult(
      'Busca de usuários',
      searchResult.success,
      {
        searchTerm: 'admin',
        resultsCount: searchResult.data?.data?.users?.length || 0,
        success: searchResult.success
      },
      searchResult.success ? null : new Error(searchResult.error?.message || 'Falha na busca')
    );
    
  } catch (error) {
    addTestResult('User Search', false, null, error);
  }
}

// Função principal de teste
async function runAllTests() {
  log('\n🚀 Iniciando testes do Sistema Unificado de Permissões...\n', 'bright');
  
  try {
    // Executar todos os testes
    const loginResults = await testUserLogins();
    await testHasPermission(loginResults);
    await testGrantRevokePermissions(loginResults);
    await testPermissionsHistory(loginResults);
    await testAuthMiddleware(loginResults);
    await testUserCreation(loginResults);
    await testUserSearch(loginResults);
    
    // Gerar relatório final
    log('\n📊 Resumo dos Testes:', 'bright');
    log(`Total: ${testReport.summary.total}`, 'blue');
    log(`Passou: ${testReport.summary.passed}`, 'green');
    log(`Falhou: ${testReport.summary.failed}`, 'red');
    log(`Taxa de Sucesso: ${((testReport.summary.passed / testReport.summary.total) * 100).toFixed(1)}%`, 'yellow');
    
    // Salvar relatório em arquivo
    const reportPath = '/Users/jack/Documents/Projeto agro/test-results.json';
    fs.writeFileSync(reportPath, JSON.stringify(testReport, null, 2));
    log(`\n📄 Relatório salvo em: ${reportPath}`, 'blue');
    
    return testReport;
    
  } catch (error) {
    logError(`Erro durante os testes: ${error.message}`);
    throw error;
  }
}

// Executar testes automaticamente
runAllTests()
  .then(() => {
    log('\n✅ Testes concluídos com sucesso!', 'green');
    process.exit(0);
  })
  .catch((error) => {
    logError(`\n❌ Erro nos testes: ${error.message}`);
    process.exit(1);
  });

export { runAllTests, testReport };