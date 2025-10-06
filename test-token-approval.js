/**
 * Script para testar o token de autenticação e envio para aprovação
 * Reproduz o comportamento do frontend com token válido
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';
let authToken = null;

// Configurar axios similar ao frontend
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para adicionar token automaticamente
api.interceptors.request.use(
  (config) => {
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

async function testTokenAndApproval() {
  try {
    console.log('🔐 Fazendo login para obter token válido...');
    
    // 1. Fazer login
    const loginResponse = await api.post('/auth/login', {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    if (loginResponse.data.success) {
      authToken = loginResponse.data.data.token;
      console.log('✅ Login realizado com sucesso!');
      console.log('🔑 Token obtido:', authToken.substring(0, 20) + '...');
    } else {
      console.error('❌ Erro no login:', loginResponse.data.message);
      return;
    }
    
    // 2. Verificar se o token está funcionando
    console.log('\n🔍 Testando token com endpoint /auth/me...');
    const meResponse = await api.get('/auth/me');
    
    if (meResponse.data.success) {
      console.log('✅ Token válido! Usuário:', meResponse.data.data.name);
    } else {
      console.error('❌ Token inválido');
      return;
    }
    
    // 3. Listar receitas para encontrar uma em rascunho
    console.log('\n📋 Buscando receitas em rascunho...');
    const recipesResponse = await api.get('/agronomic-recipes');
    
    if (recipesResponse.data.success) {
      const recipes = recipesResponse.data.data.recipes || recipesResponse.data.data || [];
      console.log('📊 Total de receitas encontradas:', recipes.length);
      const draftRecipe = recipes.find(recipe => recipe.status === 'rascunho');
      
      if (draftRecipe) {
        console.log(`✅ Receita em rascunho encontrada: ${draftRecipe.name} (ID: ${draftRecipe._id})`);
        
        // 4. Testar envio para aprovação
        console.log('\n📤 Testando envio para aprovação...');
        const approvalResponse = await api.patch(`/agronomic-recipes/${draftRecipe._id}/submit-for-approval`);
        
        if (approvalResponse.data.success) {
          console.log('✅ Receita enviada para aprovação com sucesso!');
          console.log('📊 Status atualizado:', approvalResponse.data.data.status);
        } else {
          console.error('❌ Erro ao enviar para aprovação:', approvalResponse.data.message);
        }
      } else {
        console.log('⚠️ Nenhuma receita em rascunho encontrada');
        
        // Criar uma receita de teste em rascunho
        console.log('\n📝 Criando receita de teste em rascunho...');
        const newRecipeResponse = await api.post('/agronomic-recipes', {
          name: 'Receita Teste para Aprovação',
          crop: 'framboesa',
          description: 'Receita criada para testar o envio para aprovação',
          targetPest: 'Pulgão teste',
          growthStage: 'vegetativo',
          applicationMethod: 'pulverização',
          gracePeriod: 7,
          weatherConditions: 'Tempo seco',
          responsibleTechnician: 'Técnico Teste',
          safetyInstructions: 'Usar EPI',
          applicationInstructions: 'Aplicar pela manhã',
          observations: 'Receita de teste',
          products: [{
            product: '507f1f77bcf86cd799439011', // ID fictício
            dosage: 100,
            unit: 'ml/L'
          }]
        });
        
        if (newRecipeResponse.data.success) {
          const newRecipe = newRecipeResponse.data.data;
          console.log(`✅ Receita criada: ${newRecipe.name} (ID: ${newRecipe._id})`);
          
          // Testar envio para aprovação da nova receita
          console.log('\n📤 Testando envio da nova receita para aprovação...');
          const newApprovalResponse = await api.patch(`/agronomic-recipes/${newRecipe._id}/submit-for-approval`);
          
          if (newApprovalResponse.data.success) {
            console.log('✅ Nova receita enviada para aprovação com sucesso!');
            console.log('📊 Status atualizado:', newApprovalResponse.data.data.status);
          } else {
            console.error('❌ Erro ao enviar nova receita para aprovação:', newApprovalResponse.data.message);
          }
        } else {
          console.error('❌ Erro ao criar receita de teste:', newRecipeResponse.data.message);
        }
      }
    } else {
      console.error('❌ Erro ao buscar receitas:', recipesResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error.message);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📄 Dados:', error.response.data);
    }
  }
}

// Executar o teste
testTokenAndApproval();