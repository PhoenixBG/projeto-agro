import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';
import User from '../models/User.js';

// Carrega variáveis de ambiente
dotenv.config();

/**
 * Script para debugar o processo de login em detalhes
 */
const debugLogin = async () => {
  try {
    console.log('🔍 Debugando processo de login...');
    
    // Conecta ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Busca o usuário exato
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    console.log('\n👤 Usuário encontrado:', {
      id: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      emailLowerCase: adminUser.email.toLowerCase(),
      role: adminUser.role,
      isActive: adminUser.isActive,
      password: adminUser.password ? 'HASH PRESENTE' : 'SEM HASH'
    });
    
    // Testa busca com email em minúsculas (como o controller faz)
    const userLowerCase = await User.findOne({ email: 'admin@sistema.com'.toLowerCase() });
    console.log('\n🔍 Busca com toLowerCase():', userLowerCase ? 'ENCONTRADO' : 'NÃO ENCONTRADO');
    
    // Testa a senha diretamente
    console.log('\n🔑 Testando senha...');
    const isPasswordValid = await adminUser.comparePassword('admin123');
    console.log('Senha \'admin123\' válida:', isPasswordValid ? 'SIM' : 'NÃO');
    
    // Testa diferentes variações da senha
    const passwordVariations = ['admin123', 'Admin123', '123456', 'admin'];
    for (const pwd of passwordVariations) {
      const isValid = await adminUser.comparePassword(pwd);
      console.log(`Senha '${pwd}' válida:`, isValid ? 'SIM' : 'NÃO');
    }
    
    // Agora testa o login via API com logs detalhados
    console.log('\n🌐 Testando login via API...');
    
    const loginData = {
      email: 'admin@sistema.com',
      password: 'admin123'
    };
    
    console.log('📤 Dados enviados para API:', loginData);
    
    try {
      const loginResponse = await axios.post('http://localhost:3001/api/auth/login', loginData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Login via API bem-sucedido!');
      console.log('📊 Status:', loginResponse.status);
      console.log('📄 Resposta:', loginResponse.data);
      
    } catch (apiError) {
      console.log('\n❌ Erro na API de login:');
      console.log('📊 Status:', apiError.response?.status);
      console.log('📄 Mensagem:', apiError.response?.data?.message);
      console.log('📄 Resposta completa:', apiError.response?.data);
      console.log('🔍 Headers da resposta:', apiError.response?.headers);
      
      // Vamos tentar com email em diferentes formatos
      console.log('\n🔄 Tentando com variações do email...');
      
      const emailVariations = [
        'admin@sistema.com',
        'ADMIN@SISTEMA.COM',
        'Admin@Sistema.com'
      ];
      
      for (const email of emailVariations) {
        try {
          console.log(`\n📧 Tentando com email: ${email}`);
          const response = await axios.post('http://localhost:3001/api/auth/login', {
            email: email,
            password: 'admin123'
          });
          
          console.log(`✅ Sucesso com email: ${email}`);
          break;
          
        } catch (err) {
          console.log(`❌ Falhou com email: ${email} - ${err.response?.data?.message}`);
        }
      }
    }
    
  } catch (error) {
    console.error('💥 Erro geral:', error.message);
  } finally {
    // Fecha conexão com MongoDB
    await mongoose.connection.close();
    console.log('\n🔌 Conexão com MongoDB fechada');
  }
};

// Executa o debug
debugLogin();