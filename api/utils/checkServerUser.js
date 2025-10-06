import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

// Carrega variáveis de ambiente
dotenv.config();

/**
 * Script para verificar qual usuário o servidor está usando
 */
const checkServerUser = async () => {
  try {
    console.log('🔍 Verificando usuário que o servidor está usando...');
    
    // Conecta ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // O servidor mostrou ID: 68cb27577027a127f3910b8d
    const serverUserId = '68cb27577027a127f3910b8d';
    
    console.log('\n🔍 Buscando usuário pelo ID do servidor:', serverUserId);
    
    try {
      const serverUser = await User.findById(serverUserId);
      
      if (serverUser) {
        console.log('\n👤 Usuário encontrado pelo ID do servidor:', {
          id: serverUser._id,
          name: serverUser.name,
          email: serverUser.email,
          role: serverUser.role,
          isActive: serverUser.isActive,
          createdAt: serverUser.createdAt
        });
        
        // Testa a senha deste usuário
        console.log('\n🔑 Testando senhas com este usuário...');
        const passwords = ['admin123', 'Admin123', '123456', 'admin'];
        
        for (const pwd of passwords) {
          const isValid = await serverUser.comparePassword(pwd);
          console.log(`Senha '${pwd}' válida:`, isValid ? 'SIM' : 'NÃO');
          
          if (isValid) {
            console.log(`\n✅ SENHA CORRETA ENCONTRADA: '${pwd}'`);
            console.log(`📧 Email: ${serverUser.email}`);
            console.log(`🔑 Senha: ${pwd}`);
            break;
          }
        }
        
      } else {
        console.log('❌ Usuário não encontrado pelo ID do servidor');
      }
      
    } catch (error) {
      console.log('❌ Erro ao buscar usuário pelo ID:', error.message);
    }
    
    // Lista todos os usuários para comparação
    console.log('\n📋 Listando TODOS os usuários no banco:');
    const allUsers = await User.find({});
    
    allUsers.forEach((user, index) => {
      console.log(`\n${index + 1}. ID: ${user._id}`);
      console.log(`   Nome: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Ativo: ${user.isActive}`);
      console.log(`   Criado: ${user.createdAt}`);
    });
    
  } catch (error) {
    console.error('💥 Erro geral:', error.message);
  } finally {
    // Fecha conexão com MongoDB
    await mongoose.connection.close();
    console.log('\n🔌 Conexão com MongoDB fechada');
  }
};

// Executa a verificação
checkServerUser();