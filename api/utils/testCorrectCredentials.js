import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';
import User from '../models/User.js';

// Carrega variáveis de ambiente
dotenv.config();

/**
 * Script para testar as credenciais corretas do administrador
 * Baseado no seedData.js que cria admin@framboesas.com
 */
const testCorrectCredentials = async () => {
  try {
    console.log('🔍 Testando credenciais corretas do administrador...');
    
    // Conecta ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Verifica se o usuário admin@framboesas.com existe
    const adminUser = await User.findOne({ email: 'admin@framboesas.com' });
    if (!adminUser) {
      console.log('❌ Usuário admin@framboesas.com não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', {
      id: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive
    });
    
    // Testa a senha diretamente
    const isPasswordValid = await adminUser.comparePassword('admin123');
    console.log('🔑 Senha \'admin123\' válida:', isPasswordValid ? 'SIM' : 'NÃO');
    
    if (!isPasswordValid) {
      console.log('❌ Senha inválida no banco de dados');
      return;
    }
    
    // Testa login via API
    console.log('🌐 Testando login via API...');
    
    try {
      const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
        email: 'admin@framboesas.com',
        password: 'admin123'
      });
      
      console.log('✅ Login via API bem-sucedido!');
      console.log('🎫 Token obtido:', loginResponse.data.accessToken ? 'SIM' : 'NÃO');
      
      // Se o login funcionou, testa a exclusão de produto
      if (loginResponse.data.accessToken) {
        console.log('\n🧪 Testando exclusão de produto...');
        
        // Primeiro, busca produtos disponíveis
        const productsResponse = await axios.get('http://localhost:3001/api/products', {
          headers: {
            'Authorization': `Bearer ${loginResponse.data.accessToken}`
          }
        });
        
        console.log('📦 Produtos encontrados:', productsResponse.data.products?.length || 0);
        
        if (productsResponse.data.products && productsResponse.data.products.length > 0) {
          const productToDelete = productsResponse.data.products[0];
          console.log('🎯 Tentando excluir produto:', productToDelete.name);
          
          try {
            const deleteResponse = await axios.delete(
              `http://localhost:3001/api/products/${productToDelete._id}`,
              {
                headers: {
                  'Authorization': `Bearer ${loginResponse.data.accessToken}`
                }
              }
            );
            
            console.log('✅ Exclusão bem-sucedida!');
            console.log('📊 Status:', deleteResponse.status);
            console.log('📄 Resposta:', deleteResponse.data);
            
          } catch (deleteError) {
            console.log('💥 ERRO na exclusão:');
            console.log('📊 Status:', deleteError.response?.status);
            console.log('📄 Mensagem:', deleteError.response?.data?.message || deleteError.message);
            console.log('🔍 Detalhes completos:', deleteError.response?.data);
            
            // Este é o erro 500 que estamos investigando!
            if (deleteError.response?.status === 500) {
              console.log('\n🚨 ERRO 500 DETECTADO! Este é o problema que precisamos resolver.');
            }
          }
        } else {
          console.log('⚠️ Nenhum produto disponível para testar exclusão');
        }
      }
      
    } catch (apiError) {
      console.log('❌ Erro na API:', apiError.response?.data?.message || apiError.message);
    }
    
  } catch (error) {
    console.error('💥 Erro geral:', error.message);
  } finally {
    // Fecha conexão com MongoDB
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
};

// Executa o teste
testCorrectCredentials();