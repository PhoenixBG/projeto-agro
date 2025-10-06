/**
 * Script para testar o carregamento do frontend e verificar se não há erros
 * Conecta ao banco agro_system e testa as funcionalidades principais
 */

import axios from 'axios';

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';

async function testFrontendLoading() {
  console.log('🧪 Iniciando teste de carregamento do frontend...');
  
  try {
    // Teste 1: Verificar se o servidor frontend está respondendo
    console.log('\n1. Testando servidor frontend...');
    const frontendResponse = await axios.get('http://localhost:5173/');
    console.log('✅ Servidor frontend está respondendo:', frontendResponse.status);
    
    // Teste 2: Verificar se o servidor backend está respondendo
    console.log('\n2. Testando servidor backend...');
    // Usando uma rota simples que não requer autenticação para testar conectividade
    const backendResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test@test.com',
      password: 'invalid'
    }).catch(err => err.response); // Captura erro 401 que indica que o servidor está respondendo
    console.log('✅ Servidor backend está respondendo:', backendResponse.status);
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Erro de conexão - servidor não está rodando');
    } else {
      console.log('❌ Erro:', error.message);
    }
  }
  
  try {
    // Teste 3: Fazer login e verificar autenticação
    console.log('\n3. Testando autenticação...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    if (loginResponse.data.success) {
      console.log('✅ Login realizado com sucesso');
      const token = loginResponse.data.data.token;
      
      // Teste 4: Verificar endpoint /auth/me
      console.log('\n4. Testando endpoint /auth/me...');
      const meResponse = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (meResponse.data.success) {
        console.log('✅ Endpoint /auth/me funcionando');
        console.log('👤 Usuário:', meResponse.data.data.user.name);
        console.log('🔑 Permissões encontradas:', meResponse.data.data.user.permissions?.length || 0);
        
        // Verificar se tem permissão de applications
        const hasApplicationsPermission = meResponse.data.data.user.permissions?.some(p => 
          p.permission?.name === 'applications' || p.permission === 'applications'
        );
        console.log('📱 Permissão de applications:', hasApplicationsPermission ? '✅ Encontrada' : '❌ Não encontrada');
      }
      
      // Teste 5: Verificar endpoint /applications
      console.log('\n5. Testando endpoint /applications...');
      const applicationsResponse = await axios.get(`${API_BASE_URL}/applications`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (applicationsResponse.data.success) {
        console.log('✅ Endpoint /applications funcionando');
        console.log('📱 Aplicações encontradas:', applicationsResponse.data.data.length);
      }
      
    } else {
      console.log('❌ Falha no login:', loginResponse.data.message);
    }
    
  } catch (error) {
    console.log('❌ Erro nos testes de API:', error.response?.data?.message || error.message);
  }
  
  console.log('\n🏁 Teste de carregamento do frontend concluído!');
}

// Executar o teste
testFrontendLoading().catch(console.error);