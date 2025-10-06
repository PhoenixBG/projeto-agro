/**
 * Script para testar autenticação no frontend e envio de receita para aprovação
 * Este script simula o comportamento do usuário no frontend
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

// Configurar axios similar ao frontend
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Simular o comportamento do frontend
async function testFrontendAuth() {
  try {
    console.log('🔐 Testando autenticação no frontend...');
    
    // 1. Fazer login com as credenciais corretas
    console.log('\n1. Fazendo login...');
    const loginResponse = await api.post('/auth/login', {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Falha no login: ' + loginResponse.data.message);
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ Login realizado com sucesso');
    console.log('🔑 Token obtido:', token.substring(0, 50) + '...');
    
    // 2. Configurar o token no axios (como faz o frontend)
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // 3. Buscar receitas em rascunho
    console.log('\n2. Buscando receitas em rascunho...');
    const recipesResponse = await api.get('/agronomic-recipes');
    
    if (!recipesResponse.data.success) {
      throw new Error('Falha ao buscar receitas: ' + recipesResponse.data.message);
    }
    
    const draftRecipes = recipesResponse.data.data.filter(recipe => recipe.status === 'rascunho');
    console.log(`📋 Encontradas ${draftRecipes.length} receitas em rascunho`);
    
    if (draftRecipes.length === 0) {
      console.log('⚠️ Nenhuma receita em rascunho encontrada. Criando uma nova...');
      
      // Criar uma receita de teste
      const newRecipeResponse = await api.post('/agronomic-recipes', {
        name: 'Receita Teste Autenticação',
        description: 'Receita criada para testar autenticação',
        targetPest: 'Teste',
        crop: 'Framboesa',
        growthStage: 'vegetativo',
        applicationMethod: 'pulverização',
        products: [],
        waterVolume: 100,
        applicationInterval: 7,
        maxApplications: 1,
        carencyPeriod: 0,
        safetyInstructions: 'Usar EPI',
        applicationInstructions: 'Aplicar conforme orientação',
        notes: 'Receita de teste para autenticação'
      });
      
      if (newRecipeResponse.data.success) {
        draftRecipes.push(newRecipeResponse.data.data);
        console.log('✅ Nova receita criada com sucesso');
      }
    }
    
    // 4. Tentar enviar uma receita para aprovação (simulando o frontend)
    if (draftRecipes.length > 0) {
      const testRecipe = draftRecipes[0];
      console.log(`\n3. Testando envio para aprovação da receita: ${testRecipe.name}`);
      console.log(`📝 ID da receita: ${testRecipe._id}`);
      console.log(`📊 Status atual: ${testRecipe.status}`);
      
      try {
        const submitResponse = await api.patch(`/agronomic-recipes/${testRecipe._id}/submit-for-approval`);
        
        if (submitResponse.data.success) {
          console.log('✅ Receita enviada para aprovação com sucesso!');
          console.log('📊 Novo status:', submitResponse.data.data.status);
        } else {
          console.log('❌ Falha ao enviar receita:', submitResponse.data.message);
        }
      } catch (submitError) {
        console.log('❌ Erro ao enviar receita para aprovação:');
        console.log('🔍 Erro completo:', submitError.message);
        
        if (submitError.response) {
          console.log('📡 Status da resposta:', submitError.response.status);
          console.log('📄 Dados da resposta:', submitError.response.data);
        }
        
        if (submitError.code) {
          console.log('🔧 Código do erro:', submitError.code);
        }
      }
    }
    
    console.log('\n🎉 Teste de autenticação do frontend concluído!');
    
  } catch (error) {
    console.error('❌ Erro no teste de autenticação:');
    console.error('🔍 Mensagem:', error.message);
    
    if (error.response) {
      console.error('📡 Status:', error.response.status);
      console.error('📄 Dados:', error.response.data);
    }
    
    if (error.code) {
      console.error('🔧 Código:', error.code);
    }
  }
}

// Executar o teste
testFrontendAuth();