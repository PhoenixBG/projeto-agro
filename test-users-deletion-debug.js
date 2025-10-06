/**
 * Script para debugar e testar a exclusão de usuários
 * Simula exatamente o comportamento do frontend Users.tsx
 */

import axios from 'axios';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';

// Configurar axios com interceptors como no frontend
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = global.authToken; // Simular localStorage
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Simular a API do frontend
const usersApi = {
  delete: async (id) => {
    console.log('🔧 usersApi.delete chamado com ID:', id);
    const response = await api.delete(`/users/${id}`);
    console.log('📨 Resposta bruta da API:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data
    });
    return response.data;
  },

  getAll: async (filters) => {
    console.log('📋 usersApi.getAll chamado com filtros:', filters);
    const response = await api.get('/users', { params: filters });
    console.log('📊 Total de usuários retornados:', response.data.data?.length || 0);
    return response.data;
  }
};

// Função para fazer login e obter token
async function login() {
  try {
    console.log('🔐 Fazendo login...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });

    if (response.data.success) {
      global.authToken = response.data.data.token;
      console.log('✅ Login realizado com sucesso');
      console.log('🔑 Token obtido:', global.authToken.substring(0, 20) + '...');
      return response.data.data.token;
    } else {
      throw new Error('Falha no login: ' + response.data.message);
    }
  } catch (error) {
    console.error('❌ Erro no login:', error.message);
    throw error;
  }
}

// Função para criar usuário de teste
async function createTestUser() {
  try {
    console.log('\n👤 Criando usuário de teste...');
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);
    const testUser = {
      name: `Usuário Teste Debug ${timestamp}`,
      email: `teste.debug.${timestamp}.${randomId}@example.com`,
      password: 'teste123',
      role: 'Funcionario', // Usar role válido
      permissions: ['read_users'] // Adicionar permissão válida
    };

    console.log('📝 Dados do usuário a ser criado:', {
      name: testUser.name,
      email: testUser.email,
      role: testUser.role
    });

    const response = await api.post('/users', testUser);
    
    console.log('📨 Resposta completa da criação:', {
      status: response.status,
      success: response.data.success,
      message: response.data.message,
      data: response.data.data
    });
    
    if (response.data.success) {
      const userId = response.data.data.user.id;
      console.log('✅ Usuário criado com sucesso');
      console.log('🆔 ID do usuário:', userId);
      console.log('📧 Email:', testUser.email);
      return { userId, email: testUser.email, name: testUser.name };
    } else {
      throw new Error('Falha na criação: ' + response.data.message);
    }
  } catch (error) {
    console.error('❌ Erro ao criar usuário:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data
      }
    });
    throw error;
  }
}

// Simular a função confirmDelete do frontend
async function simulateConfirmDelete(userId) {
  console.log('\n🗑️ Simulando função confirmDelete do frontend...');
  console.log('🆔 ID do usuário:', userId);
  console.log('🔍 Tipo do ID:', typeof userId);

  if (!userId) {
    console.error('❌ confirmDelete: userId é null ou undefined');
    return false;
  }

  try {
    console.log('📞 Chamando usersApi.delete com ID:', userId);
    
    const response = await usersApi.delete(userId);
    
    console.log('✅ Resposta da API recebida:', {
      success: response.success,
      message: response.message,
      data: response.data
    });
    
    if (response.success) {
      console.log('🎉 Exclusão bem-sucedida!');
      return true;
    } else {
      console.error('❌ API retornou success: false');
      console.error('📝 Mensagem:', response.message);
      return false;
    }
    
  } catch (error) {
    console.error('💥 Erro durante exclusão:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      stack: error.stack?.split('\n').slice(0, 3).join('\n')
    });
    return false;
  }
}

// Função para verificar se o usuário foi realmente excluído
async function verifyUserDeleted(userId, userEmail) {
  try {
    console.log('\n🔍 Verificando se usuário foi excluído...');
    
    // Tentar buscar o usuário específico
    try {
      const response = await api.get(`/users/${userId}`);
      console.log('⚠️ Usuário ainda existe na base de dados!');
      console.log('📊 Dados do usuário:', response.data);
      return false;
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Usuário não encontrado (excluído com sucesso)');
      } else {
        console.log('🤔 Erro inesperado ao buscar usuário:', error.message);
      }
    }

    // Verificar na lista geral de usuários
    const allUsersResponse = await usersApi.getAll();
    console.log('📨 Resposta completa do getAll:', {
      success: allUsersResponse.success,
      data: allUsersResponse.data,
      dataType: typeof allUsersResponse.data,
      isArray: Array.isArray(allUsersResponse.data)
    });
    
    let usersList = [];
    if (allUsersResponse.success && allUsersResponse.data) {
      if (Array.isArray(allUsersResponse.data)) {
        usersList = allUsersResponse.data;
      } else if (allUsersResponse.data.users && Array.isArray(allUsersResponse.data.users)) {
        usersList = allUsersResponse.data.users;
      }
    }
    
    console.log('📊 Total de usuários retornados:', usersList.length);
    
    const userStillExists = usersList.some(u => u.id === userId || u.email === userEmail);
    
    if (userStillExists) {
      console.log('⚠️ Usuário ainda aparece na lista geral!');
      return false;
    } else {
      console.log('✅ Usuário não aparece na lista geral (exclusão confirmada)');
      return true;
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar exclusão:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    return false;
  }
}

// Função principal de teste
async function runTest() {
  try {
    console.log('🚀 Iniciando teste de exclusão de usuários...');
    console.log('📅 Data/Hora:', new Date().toLocaleString('pt-BR'));
    console.log('🌐 API Base URL:', API_BASE_URL);
    
    // 1. Fazer login
    const token = await login();
    
    // 2. Criar usuário de teste
    const { userId, email, name } = await createTestUser();
    
    // 3. Aguardar um pouco para garantir que o usuário foi salvo
    console.log('\n⏳ Aguardando 2 segundos...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 4. Simular exclusão
    const deleteSuccess = await simulateConfirmDelete(userId);
    
    // 5. Verificar se foi realmente excluído
    if (deleteSuccess) {
      console.log('\n⏳ Aguardando 2 segundos antes da verificação...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const reallyDeleted = await verifyUserDeleted(userId, email);
      
      if (reallyDeleted) {
        console.log('\n🎉 TESTE PASSOU: Usuário foi excluído com sucesso!');
      } else {
        console.log('\n❌ TESTE FALHOU: Usuário não foi realmente excluído!');
      }
    } else {
      console.log('\n❌ TESTE FALHOU: Erro durante a exclusão!');
    }
    
  } catch (error) {
    console.error('\n💥 ERRO GERAL NO TESTE:', error.message);
    console.error('📋 Stack trace:', error.stack?.split('\n').slice(0, 5).join('\n'));
  }
}

// Executar o teste
runTest().then(() => {
  console.log('\n✅ Teste concluído');
  process.exit(0);
}).catch((error) => {
  console.error('\n💥 Erro fatal:', error.message);
  process.exit(1);
});