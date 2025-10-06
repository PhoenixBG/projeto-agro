/**
 * Script para testar a rota PATCH /api/agronomic-recipes/:id/submit-for-approval
 * Reproduz exatamente o comportamento do frontend RecipeModal.tsx
 */

import axios from 'axios';

// Configuração da API (igual ao frontend)
const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor de request para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    // Simular token do localStorage
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2NzY5ZjY5YzJkNzI4YzI4ZGY5ZjY5YzIiLCJlbWFpbCI6ImFkbWluQHNpc3RlbWEuY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzU5NDM1NDY1LCJleHAiOjE3NTk0Mzk0NjV9.invalid'; // Token de exemplo
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Função para fazer login e obter token válido
async function login() {
  try {
    console.log('🔐 Fazendo login para obter token válido...');
    const response = await api.post('/auth/login', {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    if (response.data.success) {
      const token = response.data.data.token;
      console.log('✅ Login realizado com sucesso!');
      console.log('🔑 Token obtido:', token.substring(0, 50) + '...');
      return token;
    } else {
      throw new Error('Login falhou');
    }
  } catch (error) {
    console.error('❌ Erro no login:', error.response?.data || error.message);
    throw error;
  }
}

// Função para buscar uma receita em rascunho
async function findDraftRecipe(token) {
  try {
    console.log('\n🔍 Buscando receitas em rascunho...');
    const response = await axios.get('http://localhost:5001/api/agronomic-recipes?status=rascunho', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.data.success && response.data.data.length > 0) {
      const recipe = response.data.data[0];
      console.log('✅ Receita em rascunho encontrada:', recipe._id);
      console.log('📝 Nome:', recipe.name);
      console.log('📊 Status:', recipe.status);
      return recipe;
    } else {
      console.log('⚠️ Nenhuma receita em rascunho encontrada');
      return null;
    }
  } catch (error) {
    console.error('❌ Erro ao buscar receitas:', error.response?.data || error.message);
    throw error;
  }
}

// Função para testar a rota de envio para aprovação
async function testSubmitForApproval(token, recipeId) {
  try {
    console.log('\n🚀 Testando rota PATCH /agronomic-recipes/' + recipeId + '/submit-for-approval...');
    
    const response = await axios.patch(
      `http://localhost:5001/api/agronomic-recipes/${recipeId}/submit-for-approval`,
      {}, // Corpo vazio
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );
    
    console.log('✅ Requisição bem-sucedida!');
    console.log('📊 Status:', response.status);
    console.log('📝 Resposta:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('❌ Erro na requisição PATCH:');
    console.error('🔍 Status:', error.response?.status);
    console.error('📝 Dados:', error.response?.data);
    console.error('🌐 Código:', error.code);
    console.error('📄 Mensagem:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('🔌 Erro de conexão: Servidor não está respondendo na porta 5001');
    } else if (error.code === 'ETIMEDOUT') {
      console.error('⏰ Timeout: Servidor demorou muito para responder');
    }
    
    throw error;
  }
}

// Função principal
async function main() {
  try {
    console.log('🧪 Iniciando teste da rota de envio para aprovação...');
    console.log('🌐 URL Base:', 'http://localhost:5001/api');
    
    // 1. Fazer login
    const token = await login();
    
    // 2. Buscar receita em rascunho
    const recipe = await findDraftRecipe(token);
    
    if (!recipe) {
      console.log('\n⚠️ Criando receita de teste em rascunho...');
      // Criar receita de teste se não existir
      const createResponse = await axios.post('http://localhost:5001/api/agronomic-recipes', {
        name: 'Receita de Teste - Envio Aprovação',
        crop: 'framboesa',
        description: 'Receita criada para testar envio para aprovação',
        targetPest: 'Pulgão',
        growthStage: 'desenvolvimento',
        applicationMethod: 'pulverização',
        gracePeriod: 7,
        climateConditions: 'Tempo seco',
        responsibleTechnician: 'Técnico Teste',
        safetyInstructions: 'Usar EPI',
        applicationInstructions: 'Aplicar pela manhã',
        observations: 'Teste de envio para aprovação',
        products: [{
          product: 'Produto Teste',
          dosage: 100,
          unit: 'ml/L'
        }]
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (createResponse.data.success) {
        console.log('✅ Receita de teste criada:', createResponse.data.data._id);
        await testSubmitForApproval(token, createResponse.data.data._id);
      } else {
        throw new Error('Falha ao criar receita de teste');
      }
    } else {
      // 3. Testar envio para aprovação
      await testSubmitForApproval(token, recipe._id);
    }
    
    console.log('\n🎉 Teste concluído com sucesso!');
    
  } catch (error) {
    console.error('\n💥 Teste falhou:', error.message);
    process.exit(1);
  }
}

// Executar teste
main();