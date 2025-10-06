/**
 * Script para redefinir a senha do usuário administrador
 * Define a senha como 'admin123' para testes
 */

import User from './models/User.js';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

async function resetAdminPassword() {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Buscar o usuário administrador
    console.log('🔍 Buscando usuário administrador...');
    const admin = await User.findOne({ email: 'admin@framboesas.com' });
    
    if (!admin) {
      console.log('❌ Usuário administrador não encontrado');
      process.exit(1);
    }
    
    console.log('👤 Usuário encontrado:', admin.name);
    
    // Gerar nova senha criptografada
    console.log('🔐 Gerando nova senha...');
    const newPassword = 'admin123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    // Atualizar a senha
    console.log('💾 Atualizando senha no banco de dados...');
    await User.findByIdAndUpdate(admin._id, {
      password: hashedPassword
    });
    
    console.log('✅ Senha do administrador redefinida com sucesso!');
    console.log('🔑 Nova senha:', newPassword);
    console.log('📧 Email:', admin.email);
    
    // Verificar se a senha foi atualizada
    const updatedAdmin = await User.findById(admin._id);
    const passwordMatch = await bcrypt.compare(newPassword, updatedAdmin.password);
    
    if (passwordMatch) {
      console.log('✅ Verificação: Nova senha está funcionando corretamente');
    } else {
      console.log('❌ Erro: Nova senha não está funcionando');
    }
    
  } catch (error) {
    console.error('❌ Erro ao redefinir senha:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do MongoDB');
  }
}

// Executar o script
resetAdminPassword();