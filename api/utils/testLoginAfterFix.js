import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';
import User from '../models/User.js';

dotenv.config();

/**
 * Script para testar login após correção do seedData.js
 * Verifica se o usuário admin@sistema.com consegue fazer login
 * e testar a exclusão de produtos
 */

const testLoginAndDeletion = async () => {
  try {
    console.log('🔍 Testando login após correção...');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Verificar usuário no banco
    const user = await User.findOne({ email: 'admin@sistema.com' });
    if (!user) {
      console.log('❌ Usuário admin@sistema.com não encontrado no banco');
      return;
    }
    
    console.log(`✅ Usuário encontrado: ${user.name} (${user.email})`);
    console.log(`📧 ID: ${user._id}`);
    console.log(`🔑 Role: ${user.role}`);
    console.log(`✅ Ativo: ${user.isActive}`);
    
    // Testar senha diretamente no banco
    const isPasswordValid = await user.comparePassword('admin123');
    console.log(`🔐 Senha 'admin123' válida no banco: ${isPasswordValid}`);
    
    if (!isPasswordValid) {
      console.log('❌ Senha inválida no banco de dados');
      return;
    }
    
    // Testar login via API
    console.log('\n🌐 Testando login via API...');
    
    try {
      const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
        email: 'admin@sistema.com',
        password: 'admin123'
      });
      
      console.log('✅ Login via API bem-sucedido!');
      console.log(`🎫 Token recebido: ${loginResponse.data.data?.token ? 'Sim' : 'Não'}`);
      
      const token = loginResponse.data.data?.token;
      
      // Testar busca de produtos
      console.log('\n📦 Testando busca de produtos...');
      const productsResponse = await axios.get('http://localhost:3001/api/products', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const products = productsResponse.data.data?.products || [];
      console.log(`✅ Produtos encontrados: ${products.length}`);
      
      if (products.length > 0) {
        const firstProduct = products[0];
        console.log(`🎯 Primeiro produto: ${firstProduct.name} (ID: ${firstProduct._id})`);
        
        // Testar exclusão do primeiro produto
        console.log('\n🗑️ Testando exclusão de produto...');
        console.log(`📋 Dados do produto:`, {
          type: firstProduct.type,
          category: firstProduct.category,
          isActive: firstProduct.isActive
        });
        
        try {
          const deleteResponse = await axios.delete(`http://localhost:3001/api/products/${firstProduct._id}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          console.log('✅ Produto excluído com sucesso!');
          console.log(`📊 Status: ${deleteResponse.status}`);
          console.log(`📝 Resposta: ${JSON.stringify(deleteResponse.data)}`);
          
        } catch (deleteError) {
          console.log('❌ Erro durante exclusão via API:');
          console.log(`📊 Status: ${deleteError.response?.status}`);
          console.log(`📝 Mensagem: ${deleteError.response?.data?.message || deleteError.message}`);
          
          if (deleteError.response?.status === 500) {
            console.log('💥 ERRO 500 DETECTADO!');
            console.log('📋 Dados da resposta:', deleteError.response?.data);
          }
        }
      } else {
        console.log('⚠️ Nenhum produto encontrado para testar exclusão');
      }
      
    } catch (loginError) {
      console.log('❌ Erro durante login via API:');
      console.log(`📊 Status: ${loginError.response?.status}`);
      console.log(`📝 Mensagem: ${loginError.response?.data?.message || loginError.message}`);
    }
    
  } catch (error) {
    console.error('💥 Erro geral:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
};

// Executar o teste
testLoginAndDeletion();