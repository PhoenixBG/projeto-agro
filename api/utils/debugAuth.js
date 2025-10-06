import mongoose from 'mongoose';
import axios from 'axios';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Debug authentication issues
 */
const debugAuth = async () => {
  try {
    console.log('🔍 Debugando problemas de autenticação...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro-system');
    console.log('✅ Conectado ao MongoDB');
    
    // Delete existing admin user and create a fresh one
    console.log('🗑️ Removendo usuário administrador existente...');
    await User.deleteOne({ email: 'admin@sistema.com' });
    
    console.log('👤 Criando novo usuário administrador...');
    
    // Create admin user with plain password (let mongoose hash it)
    const adminUser = new User({
      name: 'Administrador',
      email: 'admin@sistema.com',
      password: 'admin123', // Plain password - will be hashed by pre('save')
      role: 'Admin',
      isActive: true
    });
    
    await adminUser.save();
    console.log('✅ Novo usuário administrador criado');
    
    // Wait a moment for the server to process
    console.log('⏳ Aguardando 2 segundos...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test password verification
    console.log('🔍 Testando verificação de senha...');
    const freshUser = await User.findOne({ email: 'admin@sistema.com' });
    const isPasswordValid = await freshUser.comparePassword('admin123');
    console.log(`🔑 Senha 'admin123' válida: ${isPasswordValid ? 'SIM' : 'NÃO'}`);
    
    if (isPasswordValid) {
      // Test API login
      console.log('🌐 Testando login via API...');
      
      const API_BASE = 'http://localhost:3001/api';
      
      try {
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
          email: 'admin@sistema.com',
          password: 'admin123'
        });
        
        if (loginResponse.data.success) {
          console.log('✅ Login via API bem-sucedido!');
          console.log(`🎫 Token: ${loginResponse.data.data.token.substring(0, 20)}...`);
          
          // Now test product deletion
          console.log('\n🗑️ Testando exclusão de produto...');
          
          // Get products first
          const productsResponse = await axios.get(`${API_BASE}/products`, {
            headers: {
              'Authorization': `Bearer ${loginResponse.data.data.token}`,
              'Content-Type': 'application/json'
            }
          });
          
          const products = productsResponse.data.data || [];
          console.log(`📦 Produtos encontrados: ${products.length}`);
          
          if (products.length > 0) {
            const productToDelete = products[0];
            console.log(`🎯 Testando exclusão do produto: ${productToDelete.name} (${productToDelete._id})`);
            
            const deleteResponse = await axios.delete(`${API_BASE}/products/${productToDelete._id}`, {
              headers: {
                'Authorization': `Bearer ${loginResponse.data.data.token}`,
                'Content-Type': 'application/json'
              }
            });
            
            console.log('✅ Resposta da exclusão:');
            console.log(`📊 Status: ${deleteResponse.status}`);
            console.log(`✅ Sucesso: ${deleteResponse.data.success}`);
            console.log(`💬 Mensagem: ${deleteResponse.data.message}`);
            
            if (deleteResponse.status === 200 && deleteResponse.data.success) {
              console.log('🎉 EXCLUSÃO FUNCIONOU! Erro 500 foi corrigido!');
            }
          } else {
            console.log('⚠️ Nenhum produto disponível para testar exclusão');
          }
          
        } else {
          console.log('❌ Login via API falhou:', loginResponse.data.message);
        }
      } catch (apiError) {
        console.log('❌ Erro na API:', apiError.response?.data?.message || apiError.message);
        if (apiError.response?.status === 500) {
          console.log('🚨 ERRO 500 AINDA PRESENTE!');
        }
      }
    } else {
      console.log('❌ Problema na verificação de senha persiste');
    }
    
  } catch (error) {
    console.error('❌ Erro durante debug:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
    process.exit(0);
  }
};

// Run the debug
debugAuth();