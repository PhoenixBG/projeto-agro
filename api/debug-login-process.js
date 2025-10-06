/**
 * Script para debugar o processo de login em detalhes
 * Verifica cada etapa do processo de autenticação
 */

import User from './models/User.js';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

async function debugLoginProcess() {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    const email = 'admin@framboesas.com';
    const password = 'admin123';
    
    console.log('\n🔍 Debugando processo de login...');
    console.log('📧 Email:', email);
    console.log('🔑 Senha:', password);
    
    // Etapa 1: Buscar usuário
    console.log('\n1️⃣ Buscando usuário por email...');
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log('   - ID:', user._id.toString());
    console.log('   - Nome:', user.name);
    console.log('   - Email:', user.email);
    console.log('   - Ativo:', user.isActive);
    console.log('   - Role:', user.role);
    console.log('   - Senha hash:', user.password.substring(0, 20) + '...');
    
    // Etapa 2: Verificar se a conta está ativa
    console.log('\n2️⃣ Verificando se a conta está ativa...');
    if (!user.isActive) {
      console.log('❌ Conta desativada');
      return;
    }
    console.log('✅ Conta está ativa');
    
    // Etapa 3: Verificar senha usando bcrypt diretamente
    console.log('\n3️⃣ Verificando senha com bcrypt diretamente...');
    const directBcryptCheck = await bcrypt.compare(password, user.password);
    console.log('   - Resultado bcrypt direto:', directBcryptCheck);
    
    // Etapa 4: Verificar senha usando método do modelo
    console.log('\n4️⃣ Verificando senha com método comparePassword...');
    const modelMethodCheck = await user.comparePassword(password);
    console.log('   - Resultado método do modelo:', modelMethodCheck);
    
    // Etapa 5: Verificar permissões
    console.log('\n5️⃣ Verificando permissões...');
    console.log('   - Estrutura de permissões:', JSON.stringify(user.permissions, null, 2));
    
    if (user.permissions && user.permissions.applications) {
      console.log('   - Permissões de applications:');
      console.log('     * view:', user.permissions.applications.view);
      console.log('     * create:', user.permissions.applications.create);
      console.log('     * edit:', user.permissions.applications.edit);
      console.log('     * delete:', user.permissions.applications.delete);
    } else {
      console.log('   - ❌ Permissões de applications não encontradas');
    }
    
    // Etapa 6: Testar método hasPermission
    console.log('\n6️⃣ Testando método hasPermission...');
    console.log('   - applications.view:', user.hasPermission('applications', 'view'));
    console.log('   - applications.create:', user.hasPermission('applications', 'create'));
    console.log('   - applications.edit:', user.hasPermission('applications', 'edit'));
    console.log('   - applications.delete:', user.hasPermission('applications', 'delete'));
    
    // Resumo final
    console.log('\n📋 RESUMO DO DEBUG:');
    console.log('   ✅ Usuário encontrado:', !!user);
    console.log('   ✅ Conta ativa:', user.isActive);
    console.log('   🔑 Senha válida (bcrypt):', directBcryptCheck);
    console.log('   🔑 Senha válida (método):', modelMethodCheck);
    console.log('   🔐 Permissões applications:', !!user.permissions?.applications);
    
    if (directBcryptCheck && modelMethodCheck && user.isActive) {
      console.log('\n🎉 LOGIN DEVERIA FUNCIONAR!');
    } else {
      console.log('\n❌ PROBLEMAS IDENTIFICADOS NO LOGIN');
    }
    
  } catch (error) {
    console.error('❌ Erro no debug:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
  }
}

// Executar o debug
debugLoginProcess();