// Teste para verificar se a criação de produção está funcionando após correção
import axios from 'axios';

// Configuração da API
const API_BASE_URL = 'http://localhost:3001/api';

// Função para fazer login e obter token
async function login() {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    console.log('✅ Login realizado com sucesso');
    return response.data.data.token;
  } catch (error) {
    console.error('❌ Erro no login:', error.response?.data || error.message);
    throw error;
  }
}

// Função para buscar produtos
async function getProducts(token) {
  try {
    const response = await axios.get(`${API_BASE_URL}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ Produtos obtidos:', response.data.products?.length || 0);
    return response.data.products || [];
  } catch (error) {
    console.error('❌ Erro ao buscar produtos:', error.response?.data || error.message);
    return [];
  }
}

// Função para buscar usuários
async function getUsers(token) {
  try {
    const response = await axios.get(`${API_BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ Usuários obtidos:', response.data.users?.length || 0);
    return response.data.users || [];
  } catch (error) {
    console.error('❌ Erro ao buscar usuários:', error.response?.data || error.message);
    return [];
  }
}

// Função para criar produção
async function createProduction(token, productionData) {
  try {
    console.log('🚀 Enviando dados para API:', JSON.stringify(productionData, null, 2));
    
    const response = await axios.post(`${API_BASE_URL}/production`, productionData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Produção criada com sucesso!');
    console.log('📋 Resposta da API:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('❌ Erro ao criar produção:');
    console.error('Status:', error.response?.status);
    console.error('Dados do erro:', JSON.stringify(error.response?.data, null, 2));
    console.error('Mensagem:', error.message);
    throw error;
  }
}

// Função principal de teste
async function testProductionCreation() {
  try {
    console.log('🔍 Iniciando teste de criação de produção...');
    
    // 1. Fazer login
    const token = await login();
    
    // 2. Buscar produtos e usuários
    const products = await getProducts(token);
    const users = await getUsers(token);
    
    if (products.length === 0) {
      console.error('❌ Nenhum produto encontrado');
      return;
    }
    
    if (users.length === 0) {
      console.error('❌ Nenhum usuário encontrado');
      return;
    }
    
    // 3. Preparar dados de teste
    const firstProduct = products[0];
    const firstUser = users[0];
    
    console.log('📦 Produto selecionado:', { id: firstProduct._id, name: firstProduct.name, unit: firstProduct.unit });
    console.log('👤 Usuário selecionado:', { id: firstUser._id, name: firstUser.name });
    
    const productionData = {
      product: firstProduct._id,
      quantity: 100,
      unit: firstProduct.unit || 'kg',
      quality: 'A',
      date: new Date().toISOString().split('T')[0], // Data de hoje no formato YYYY-MM-DD
      harvestedBy: firstUser._id,
      notes: 'Teste de criação após correção do mapeamento',
      weather: 'Ensolarado',
      harvestArea: 'Campo de Teste'
    };
    
    // 4. Criar produção
    await createProduction(token, productionData);
    
    console.log('🎉 Teste concluído com sucesso!');
    
  } catch (error) {
    console.error('💥 Teste falhou:', error.message);
  }
}

// Executar teste
testProductionCreation();