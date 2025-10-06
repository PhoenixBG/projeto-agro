/**
 * Teste para simular exatamente o comportamento do frontend real
 * durante a exclusão de usuários
 */

const axios = require('axios');

// Configuração da API (igual ao frontend)
const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor de request (igual ao frontend)
api.interceptors.request.use(
  (config) => {
    if (config.headers.Authorization) {
      // Token já está definido
    }
    return config;
  },
  (error) => {
    console.error('❌ Erro no interceptor de request:', error);
    return Promise.reject(error);
  }
);

// Interceptor de response (igual ao frontend)
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Resposta recebida: ${response.status} - ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error('❌ Erro no interceptor de response:', {
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      url: error.config?.url,
      method: error.config?.method
    });
    return Promise.reject(error);
  }
);

// Simular a função confirmDelete do frontend
async function simulateConfirmDelete(userId, token) {
  console.log('\n🗑️ Iniciando simulação da função confirmDelete...');
  console.log('🆔 ID do usuário:', userId);
  
  try {
    // Simular o que acontece na função confirmDelete
    console.log('📞 Chamando usersApi.delete...');
    
    const response = await api.delete(`/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('✅ Resposta da API recebida:');
    console.log('📊 Status:', response.status);
    console.log('📨 Data:', JSON.stringify(response.data, null, 2));
    
    // Verificar se a resposta tem a estrutura esperada
    if (response.data && response.data.success) {
      console.log('✅ Exclusão reportada como bem-sucedida');
      
      // Simular o toast de sucesso
      console.log('🎉 Toast: Usuário excluído com sucesso!');
      
      // Simular o recarregamento da lista
      console.log('🔄 Simulando recarregamento da lista...');
      await simulateLoadUsers(token);
      
      return true;
    } else {
      console.log('❌ Resposta não indica sucesso');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Erro durante a exclusão:');
    console.error('📊 Status:', error.response?.status);
    console.error('📨 Mensagem:', error.response?.data?.message || error.message);
    console.error('🔍 Detalhes completos:', error.response?.data);
    
    // Simular o toast de erro
    const errorMessage = error.response?.data?.message || 'Erro ao excluir usuário';
    console.log(`🚨 Toast de erro: ${errorMessage}`);
    
    throw error;
  }
}

// Simular o carregamento da lista de usuários
async function simulateLoadUsers(token) {
  try {
    console.log('📋 Carregando lista de usuários...');
    
    const response = await api.get('/users', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log(`✅ Lista carregada: ${response.data.data?.length || 0} usuários encontrados`);
    return response.data;
    
  } catch (error) {
    console.error('❌ Erro ao carregar lista de usuários:', error.response?.data?.message || error.message);
    throw error;
  }
}

async function runTest() {
  console.log('🚀 Iniciando teste de exclusão do frontend real...');
  
  try {
    // 1. Login como administrador
    console.log('\n🔐 Fazendo login como administrador...');
    const loginResponse = await api.post('/auth/login', {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Falha no login');
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ Login realizado com sucesso');
    
    // 2. Criar usuário de teste
    console.log('\n👤 Criando usuário de teste...');
    const testUser = {
      name: `Teste Real Frontend ${Date.now()}`,
      email: `teste.real.frontend.${Date.now()}@example.com`,
      password: 'teste123',
      role: 'Funcionario',
      profile: {
        phone: '(11) 99999-9999'
      }
    };
    
    const createResponse = await api.post('/users', testUser, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    const createdUserId = createResponse.data.data.user.id;
    console.log('✅ Usuário criado com sucesso');
    console.log('🆔 ID:', createdUserId);
    
    // 3. Simular a exclusão exatamente como no frontend
    console.log('\n🎯 Simulando exclusão exatamente como no frontend...');
    const deleteSuccess = await simulateConfirmDelete(createdUserId, token);
    
    if (deleteSuccess) {
      console.log('\n🎉 TESTE CONCLUÍDO COM SUCESSO!');
      console.log('✅ A exclusão funcionou corretamente');
    } else {
      console.log('\n❌ TESTE FALHOU!');
      console.log('❌ A exclusão não funcionou como esperado');
    }
    
  } catch (error) {
    console.error('\n💥 ERRO NO TESTE:');
    console.error('📊 Status:', error.response?.status);
    console.error('📨 Mensagem:', error.response?.data?.message || error.message);
    console.error('🔍 Stack:', error.stack);
  }
}

// Executar o teste
runTest();