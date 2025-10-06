import mongoose from 'mongoose';
import axios from 'axios';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Test product deletion with authentication
 */
const testProductDeletion = async () => {
  try {
    console.log('🧪 Testando exclusão de produto com autenticação...');
    
    const API_BASE = 'http://localhost:3001/api';
    
    // Step 1: Login to get authentication token
    console.log('🔐 Fazendo login...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Falha no login: ' + loginResponse.data.message);
    }
    
    const token = loginResponse.data.token;
    console.log('✅ Login realizado com sucesso!');
    
    // Step 2: Get list of products
    console.log('📋 Buscando lista de produtos...');
    const productsResponse = await axios.get(`${API_BASE}/products`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const products = productsResponse.data.data || [];
    console.log(`📊 Encontrados ${products.length} produtos`);
    
    if (products.length === 0) {
      console.log('⚠️ Nenhum produto encontrado para testar exclusão');
      return;
    }
    
    // Find test product
    const testProduct = products.find(p => p.name === 'Produto Teste para Exclusão');
    
    if (!testProduct) {
      console.log('⚠️ Produto de teste não encontrado. Usando o primeiro produto disponível.');
      console.log(`📦 Produto selecionado: ${products[0].name} (ID: ${products[0]._id})`);
    } else {
      console.log(`📦 Produto de teste encontrado: ${testProduct.name} (ID: ${testProduct._id})`);
    }
    
    const productToDelete = testProduct || products[0];
    
    // Step 3: Test product deletion
    console.log(`🗑️ Testando exclusão do produto: ${productToDelete.name}`);
    console.log(`📋 ID: ${productToDelete._id}`);
    console.log(`🏷️ Type: ${productToDelete.type}`);
    console.log(`📂 Category: ${productToDelete.category}`);
    
    const deleteResponse = await axios.delete(`${API_BASE}/products/${productToDelete._id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Resposta da exclusão:');
    console.log(`📊 Status: ${deleteResponse.status}`);
    console.log(`📋 Sucesso: ${deleteResponse.data.success}`);
    console.log(`💬 Mensagem: ${deleteResponse.data.message}`);
    
    // Step 4: Verify product was deactivated
    console.log('🔍 Verificando se o produto foi desativado...');
    const verifyResponse = await axios.get(`${API_BASE}/products`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const updatedProducts = verifyResponse.data.data || [];
    const deletedProduct = updatedProducts.find(p => p._id === productToDelete._id);
    
    if (deletedProduct) {
      console.log(`⚠️ Produto ainda existe no banco:`);
      console.log(`📋 Nome: ${deletedProduct.name}`);
      console.log(`✅ Ativo: ${deletedProduct.isActive}`);
      
      if (!deletedProduct.isActive) {
        console.log('✅ Produto foi corretamente desativado (soft delete)');
      } else {
        console.log('❌ Produto ainda está ativo - possível problema!');
      }
    } else {
      console.log('❌ Produto não encontrado na lista - possível exclusão física');
    }
    
    console.log('\n🎉 Teste de exclusão concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro durante o teste de exclusão:', error.message);
    
    if (error.response) {
      console.error(`📊 Status HTTP: ${error.response.status}`);
      console.error(`💬 Resposta: ${JSON.stringify(error.response.data, null, 2)}`);
      
      // Check if it's the 500 error we're trying to fix
      if (error.response.status === 500) {
        console.error('🚨 ERRO 500 DETECTADO - O problema ainda não foi resolvido!');
      }
    }
    
    if (error.code) {
      console.error(`🔧 Código do erro: ${error.code}`);
    }
  }
};

// Run the test
testProductDeletion();