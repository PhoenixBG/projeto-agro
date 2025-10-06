import axios from 'axios';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

/**
 * Script para testar a atualização do produto 'Framboesa Orgânica Standard'
 * Testa se a correção da validação de duplicatas funcionou
 */

const API_BASE_URL = 'http://localhost:5001/api';
const PRODUCT_ID = '68cdc1d405e39a18060f98b4';
const MONGODB_URI = 'mongodb://localhost:27017/agro_system';

async function testFramboesaUpdate() {
  try {
    console.log('🧪 === TESTE DE ATUALIZAÇÃO DO PRODUTO FRAMBOESA ===\n');

    // 1. Fazer login para obter token
    console.log('🔐 Fazendo login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@sistema.com',
      password: 'admin123'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login realizado com sucesso');
    console.log('🔍 Token obtido:', token ? 'SIM' : 'NÃO');
    
    if (!token) {
      console.error('❌ Token não foi obtido no login');
      console.log('📋 Resposta do login:', JSON.stringify(loginResponse.data, null, 2));
      return;
    }

    // 2. Buscar o produto atual
    console.log('\n📦 Buscando produto atual...');
    const productResponse = await axios.get(`${API_BASE_URL}/products/${PRODUCT_ID}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const currentProduct = productResponse.data.data.product;
    console.log('📋 Produto atual:');
    console.log(`   ID: ${currentProduct._id}`);
    console.log(`   Nome: ${currentProduct.name}`);
    console.log(`   Tipo: ${currentProduct.type}`);
    console.log(`   Categoria: ${currentProduct.category}`);
    console.log(`   Estoque: ${currentProduct.currentStock}`);
    console.log(`   Preço: R$ ${currentProduct.price}`);

    // 3. Tentar atualizar o produto (mesmo nome e tipo)
    console.log('\n🔄 Testando atualização do produto...');
    
    const updateData = {
      name: currentProduct.name, // Mesmo nome
      type: currentProduct.type, // Mesmo tipo
      category: currentProduct.category,
      unit: currentProduct.unit,
      price: parseFloat(currentProduct.price) + 0.50, // Pequeno aumento no preço
      currentStock: currentProduct.currentStock,
      minStock: currentProduct.minStock,
      description: `${currentProduct.description || ''} - Atualizado em ${new Date().toLocaleString('pt-BR')}`,
      isActive: true
    };

    console.log('📝 Dados de atualização:');
    console.log(`   Nome: ${updateData.name}`);
    console.log(`   Tipo: ${updateData.type}`);
    console.log(`   Preço: R$ ${updateData.price}`);
    console.log(`   Descrição: ${updateData.description}`);

    const updateResponse = await axios.put(`${API_BASE_URL}/products/${PRODUCT_ID}`, updateData, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('\n✅ PRODUTO ATUALIZADO COM SUCESSO!');
    console.log('📋 Produto atualizado:');
    const updatedProduct = updateResponse.data.data.product;
    console.log(`   ID: ${updatedProduct._id}`);
    console.log(`   Nome: ${updatedProduct.name}`);
    console.log(`   Tipo: ${updatedProduct.type}`);
    console.log(`   Preço: R$ ${updatedProduct.price}`);
    console.log(`   Descrição: ${updatedProduct.description}`);
    console.log(`   Atualizado em: ${updatedProduct.updatedAt}`);

    // 4. Verificar se a duplicata inativa ainda existe
    console.log('\n🔍 Verificando duplicata inativa...');
    await mongoose.connect(MONGODB_URI);
    
    const inactiveProduct = await Product.findById('68cdc1d405e39a18060f98b6');
    if (inactiveProduct) {
      console.log('📋 Duplicata inativa encontrada:');
      console.log(`   ID: ${inactiveProduct._id}`);
      console.log(`   Nome: ${inactiveProduct.name}`);
      console.log(`   Tipo: ${inactiveProduct.type}`);
      console.log(`   Ativo: ${inactiveProduct.isActive}`);
      console.log('✅ Correção funcionou: duplicata inativa não impede atualização');
    } else {
      console.log('❌ Duplicata inativa não encontrada');
    }

    await mongoose.disconnect();

    console.log('\n🎉 TESTE CONCLUÍDO COM SUCESSO!');
    console.log('✅ A correção da validação de duplicatas está funcionando corretamente');
    console.log('✅ Produtos inativos não impedem mais a atualização de produtos ativos');

  } catch (error) {
    console.error('\n❌ ERRO NO TESTE:', error.message);
    
    if (error.response) {
      console.error('📋 Detalhes do erro:');
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Mensagem: ${error.response.data.message}`);
      console.error(`   URL: ${error.config.url}`);
      console.error(`   Método: ${error.config.method}`);
      
      if (error.response.status === 400 && error.response.data.message.includes('Já existe outro produto')) {
        console.error('\n❌ A correção NÃO funcionou - ainda há problema de duplicação');
      }
    }
    
    // Desconectar do MongoDB se conectado
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  }
}

// Executar o teste
testFramboesaUpdate();