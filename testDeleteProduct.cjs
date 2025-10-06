require('dotenv').config();
const axios = require('axios');

// Configuração da API
const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Test script to verify product deletion functionality
 * Tests authentication and product deletion via API
 */
async function testProductDeletion() {
  try {
    console.log('🔍 Iniciando teste de exclusão de produto...');
    
    // 1. Fazer login para obter token
    console.log('\n🔐 Fazendo login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    if (!loginResponse.data.success) {
      console.log('❌ Falha no login:', loginResponse.data.message);
      return;
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ Login realizado com sucesso');
    console.log('🎫 Token obtido:', token.substring(0, 20) + '...');
    
    // 2. Buscar produtos para encontrar um para testar
    console.log('\n📦 Buscando produtos...');
    const productsResponse = await axios.get(`${API_BASE_URL}/products`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!productsResponse.data.success || !productsResponse.data.data.products.length) {
      console.log('❌ Nenhum produto encontrado para teste');
      return;
    }
    
    const testProduct = productsResponse.data.data.products[0];
    console.log('📦 Produto encontrado para teste:', {
      id: testProduct._id,
      name: testProduct.name,
      type: testProduct.type,
      isActive: testProduct.isActive
    });
    
    // 3. Testar exclusão do produto
    console.log('\n🗑️ Testando exclusão do produto...');
    const deleteResponse = await axios.delete(`${API_BASE_URL}/products/${testProduct._id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Resposta da exclusão:', {
      status: deleteResponse.status,
      success: deleteResponse.data.success,
      message: deleteResponse.data.message
    });
    
    // 4. Verificar se o produto foi desativado buscando novamente
    console.log('\n🔍 Verificando status do produto após exclusão...');
    const checkResponse = await axios.get(`${API_BASE_URL}/products/${testProduct._id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (checkResponse.data.success) {
      const updatedProduct = checkResponse.data.data.product;
      console.log('📋 Status do produto após exclusão:', {
        id: updatedProduct._id,
        name: updatedProduct.name,
        isActive: updatedProduct.isActive
      });
      
      if (!updatedProduct.isActive) {
        console.log('✅ Produto foi desativado com sucesso!');
      } else {
        console.log('❌ Produto ainda está ativo');
      }
    }
    
  } catch (error) {
    console.log('💥 Erro durante o teste:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    
    if (error.response?.status === 500) {
      console.log('🚨 ERRO 500 DETECTADO - Este é o problema que estamos investigando!');
    }
  }
}

// Executar teste
testProductDeletion();