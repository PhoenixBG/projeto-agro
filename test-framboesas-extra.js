/**
 * Script de teste para cadastro do produto 'Framboesas Extra'
 * Testa se as correções anteriores resolveram o erro 400
 * 
 * Como funciona:
 * 1. Faz login com credenciais de admin
 * 2. Tenta cadastrar o produto 'Framboesas Extra'
 * 3. Verifica se o cadastro foi bem-sucedido
 * 4. Lista os produtos para confirmar que foi adicionado
 */

import axios from 'axios';

// Configuração da API
const API_BASE_URL = 'http://localhost:3001/api';

// Gerar nome único para evitar conflitos
const timestamp = Date.now();
const uniqueName = `Framboesas Extra ${timestamp}`;

// Dados do produto para teste
const productData = {
  name: uniqueName,
  type: 'framboesa',
  category: 'framboesas',
  unit: 'kg',
  price: 25.00,
  cost: 15.00,
  currentStock: 10,
  minStock: 5,
  description: 'Framboesas de qualidade extra para teste',
  isActive: true,
  organicCertified: true,
  qualityGrade: 'A'
};

// Credenciais de login (admin padrão)
const loginData = {
  email: 'admin@framboesas.com',
  password: 'admin123'
};

async function testProductRegistration() {
  try {
    console.log(`🧪 Iniciando teste de cadastro do produto "${uniqueName}"...`);
    
    // Step 1: Login
    console.log('\n1️⃣ Fazendo login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
    
    if (loginResponse.status !== 200) {
      throw new Error(`Erro no login: ${loginResponse.status}`);
    }
    
    console.log('📋 Resposta do login:', JSON.stringify(loginResponse.data, null, 2));
    
    const token = loginResponse.data.data?.token || loginResponse.data.token || loginResponse.data.accessToken;
    if (!token) {
      throw new Error('Token não encontrado na resposta do login');
    }
    
    console.log('✅ Login realizado com sucesso');
    console.log('🔑 Token obtido:', token.substring(0, 20) + '...');
    
    // Configurar headers com token
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    // Step 2: Verificar se o produto já existe e deletar se necessário
    console.log('\n2️⃣ Verificando produtos existentes...');
    try {
      const existingProducts = await axios.get(`${API_BASE_URL}/products`, { headers });
      console.log('📋 Estrutura da resposta de produtos existentes:', JSON.stringify(existingProducts.data, null, 2));
      
      // Tentar diferentes estruturas de resposta
      const productsList = existingProducts.data.products || existingProducts.data.data?.products || existingProducts.data.data || existingProducts.data;
      
      if (Array.isArray(productsList)) {
         const existingProduct = productsList.find(p => p.name === uniqueName);
         
         if (existingProduct) {
           console.log(`⚠️  Produto "${uniqueName}" já existe, removendo para teste limpo...`);
           console.log('🔍 ID do produto existente:', existingProduct._id || existingProduct.id);
           
           const deleteResponse = await axios.delete(`${API_BASE_URL}/products/${existingProduct._id || existingProduct.id}`, { headers });
           console.log('📋 Resposta da remoção:', JSON.stringify(deleteResponse.data, null, 2));
           console.log('🗑️  Produto existente removido');
           
           // Aguardar um pouco para garantir que a remoção foi processada
           console.log('⏳ Aguardando 2 segundos para garantir que a remoção foi processada...');
           await new Promise(resolve => setTimeout(resolve, 2000));
           
           // Verificar se realmente foi removido
           const verifyResponse = await axios.get(`${API_BASE_URL}/products`, { headers });
           const verifyList = verifyResponse.data.data?.products || verifyResponse.data.products || verifyResponse.data.data || verifyResponse.data;
           const stillExists = verifyList.find(p => p.name === uniqueName);
           
           if (stillExists) {
             console.log('❌ Produto ainda existe após remoção!');
             throw new Error('Falha ao remover produto existente');
           } else {
             console.log('✅ Produto removido com sucesso');
           }
         } else {
           console.log(`ℹ️  Produto "${uniqueName}" não encontrado na lista`);
         }
      } else {
        console.log('ℹ️  Lista de produtos não é um array ou está vazia');
      }
    } catch (error) {
      console.log('ℹ️  Erro ao verificar produtos existentes:', error.message);
    }
    
    // Step 3: Cadastrar o produto
    console.log(`\n3️⃣ Cadastrando produto "${uniqueName}"...`);
    console.log('📋 Dados do produto:', JSON.stringify(productData, null, 2));
    
    const createResponse = await axios.post(`${API_BASE_URL}/products`, productData, { headers });
    
    if (createResponse.status === 201) {
      console.log('✅ Produto cadastrado com sucesso!');
      console.log('📦 Produto criado:', JSON.stringify(createResponse.data, null, 2));
    } else {
      throw new Error(`Erro inesperado no cadastro: ${createResponse.status}`);
    }
    
    // Step 4: Verificar se o produto aparece na lista
    console.log('\n4️⃣ Verificando se o produto aparece na lista...');
    const productsResponse = await axios.get(`${API_BASE_URL}/products`, { headers });
    
    console.log('📋 Estrutura da resposta de produtos:', JSON.stringify(productsResponse.data, null, 2));
    
    // Tentar diferentes estruturas de resposta
    const productsList = productsResponse.data.products || productsResponse.data.data?.products || productsResponse.data.data || productsResponse.data;
    
    if (!Array.isArray(productsList)) {
      throw new Error('❌ Lista de produtos não é um array: ' + typeof productsList);
    }
    
    const createdProduct = productsList.find(p => p.name === uniqueName);
    
    if (createdProduct) {
      console.log('✅ Produto encontrado na lista!');
      console.log('📋 Detalhes do produto na lista:', {
        id: createdProduct._id,
        name: createdProduct.name,
        type: createdProduct.type,
        category: createdProduct.category,
        unit: createdProduct.unit,
        price: createdProduct.price,
        currentStock: createdProduct.currentStock
      });
    } else {
      console.log('❌ Produto não encontrado na lista');
      console.log('📋 Produtos disponíveis:', productsList.map(p => p.name));
      throw new Error('❌ Produto não encontrado na lista após cadastro');
    }
    
    console.log('\n🎉 TESTE CONCLUÍDO COM SUCESSO!');
    console.log('✅ O erro 400 foi corrigido');
    console.log('✅ Cadastro de produtos está funcionando corretamente');
    console.log(`✅ Produto "${uniqueName}" foi cadastrado e listado com sucesso`);
    
  } catch (error) {
    console.error('\n❌ ERRO NO TESTE:');
    
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📋 Dados da resposta:', JSON.stringify(error.response.data, null, 2));
      
      if (error.response.status === 400) {
        console.error('\n🚨 ERRO 400 AINDA PRESENTE!');
        console.error('🔍 Detalhes do erro:', error.response.data.message || error.response.data.error);
        
        if (error.response.data.details) {
          console.error('🔍 Detalhes de validação:', error.response.data.details);
        }
      }
    } else {
      console.error('📋 Erro:', error.message);
    }
    
    process.exit(1);
  }
}

// Executar o teste
testProductRegistration();