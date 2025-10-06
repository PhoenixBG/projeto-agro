import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

// Carrega variáveis de ambiente
dotenv.config();

/**
 * Script para listar todos os usuários no banco de dados
 */
const listUsers = async () => {
  try {
    console.log('🔍 Listando usuários no banco de dados...');
    
    // Conecta ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Busca todos os usuários
    const users = await User.find({});
    
    console.log(`\n👥 Total de usuários encontrados: ${users.length}`);
    
    if (users.length === 0) {
      console.log('⚠️ Nenhum usuário encontrado no banco de dados');
    } else {
      console.log('\n📋 Lista de usuários:');
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. ID: ${user._id}`);
        console.log(`   Nome: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Ativo: ${user.isActive}`);
        console.log(`   Criado em: ${user.createdAt}`);
      });
    }
    
  } catch (error) {
    console.error('💥 Erro:', error.message);
  } finally {
    // Fecha conexão com MongoDB
    await mongoose.connection.close();
    console.log('\n🔌 Conexão com MongoDB fechada');
  }
};

// Executa a listagem
listUsers();