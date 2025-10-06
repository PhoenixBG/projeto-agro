/**
 * Script para testar a exclusão de usuários simulando o comportamento do frontend
 * Este script testa a chamada HTTP real que o frontend faz para o backend
 */

import axios from 'axios';
import mongoose from 'mongoose';
import User from './api/models/User.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

// Configuração do MongoDB
const MONGODB_URI = 'mongodb://localhost:27017/agro_system';

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

// Função para criar um token de autenticação válido
const createAuthToken = async () => {
  try {
    // Buscar um usuário admin existente ou criar um temporário
    let adminUser = await User.findOne({ role: 'Admin' });
    
    if (!adminUser) {
      // Criar um usuário admin temporário para o teste
      adminUser = new User({
        name: 'Admin Teste',
        email: 'admin.teste@example.com',
        password: 'senha123',
        role: 'Admin',
        isActive: true
      });
      await adminUser.save();
      console.log('✅ Usuário admin temporário criado para teste');
    }
    
    // Generate JWT token for authentication (same format as backend)
    const token = jwt.sign(
      { userId: adminUser._id },
      process.env.JWT_SECRET || 'framboesas_jwt_secret_key_2024',
      { expiresIn: '24h' }
    );
    
    console.log('✅ Token de autenticação criado');
    return { token, adminUser };
  } catch (error) {
    console.error('❌ Erro ao criar token de autenticação:', error);
    throw error;
  }
};

// Função para criar um usuário de teste
const createTestUser = async () => {
  try {
    // Limpar usuário de teste existente
    await User.deleteOne({ email: 'teste.frontend.delete@example.com' });
    
    const testUser = new User({
      name: 'Usuário Teste Frontend Delete',
      email: 'teste.frontend.delete@example.com',
      password: 'senha123',
      role: 'Funcionario',
      isActive: true
    });
    
    await testUser.save();
    console.log('✅ Usuário de teste criado:', testUser._id);
    return testUser;
  } catch (error) {
    console.error('❌ Erro ao criar usuário de teste:', error);
    throw error;
  }
};

// Função para testar a exclusão via HTTP (simulando o frontend)
const testDeleteViaHTTP = async (userId, token) => {
  try {
    console.log('🔧 Testando exclusão via HTTP...');
    console.log('📡 URL:', `${API_BASE_URL}/users/${userId}`);
    console.log('🔑 Token:', token.substring(0, 20) + '...');
    
    // Configurar axios com o token de autenticação
    const axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    // Fazer a chamada DELETE
    const response = await axiosInstance.delete(`/users/${userId}`);
    
    console.log('📨 Status da resposta:', response.status);
    console.log('📨 Dados da resposta:', response.data);
    
    // Verificar se o usuário foi realmente excluído
    const deletedUser = await User.findById(userId);
    if (!deletedUser) {
      console.log('✅ SUCESSO: Usuário foi excluído permanentemente do banco de dados');
      return { success: true, response: response.data };
    } else {
      console.log('❌ FALHA: Usuário ainda existe no banco de dados');
      return { success: false, response: response.data };
    }
    
  } catch (error) {
    console.error('💥 Erro na chamada HTTP:', error.message);
    if (error.response) {
      console.error('💥 Status da resposta:', error.response.status);
      console.error('💥 Dados da resposta:', error.response.data);
      console.error('💥 Headers da resposta:', error.response.headers);
    }
    throw error;
  }
};

// Função principal do teste
const runTest = async () => {
  try {
    console.log('🔧 Iniciando teste de exclusão via HTTP (simulando frontend)...');
    
    // Conectar ao banco
    await connectDB();
    
    // Criar token de autenticação
    const { token, adminUser } = await createAuthToken();
    
    // Criar usuário de teste
    const testUser = await createTestUser();
    
    // Testar exclusão via HTTP
    const result = await testDeleteViaHTTP(testUser._id.toString(), token);
    
    if (result.success) {
      console.log('🎉 TESTE PASSOU: Exclusão funcionou corretamente!');
    } else {
      console.log('❌ TESTE FALHOU: Exclusão não funcionou como esperado');
    }
    
    // Limpar usuário admin temporário se foi criado
    if (adminUser.email === 'admin.teste@example.com') {
      await User.deleteOne({ _id: adminUser._id });
      console.log('🧹 Usuário admin temporário removido');
    }
    
  } catch (error) {
    console.error('💥 Erro no teste:', error);
  } finally {
    console.log('🔧 Teste concluído');
    process.exit(0);
  }
};

// Executar o teste
runTest();