/**
 * Script detalhado para debugar o processo de login
 * Verifica passo a passo como as permissões são carregadas
 */

import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Conecta ao banco de dados MongoDB
 */
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conectado ao MongoDB com sucesso');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
}

/**
 * Simula o processo de login detalhadamente
 */
async function debugLoginProcess() {
  try {
    console.log('🔍 Iniciando debug detalhado do processo de login...');
    
    // Buscar o usuário admin
    const user = await User.findOne({ email: 'admin@framboesas.com' });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    console.log(`✅ Usuário encontrado: ${user.name} (${user.email})`);
    console.log(`📋 Role: ${user.role}`);
    
    // Verificar permissões diretamente do banco
    console.log('\n🔍 Permissões diretas do banco:');
    console.log('Raw permissions object:', user.permissions);
    console.log('Applications permissions:', user.permissions?.applications);
    
    // Testar método hasPermission
    console.log('\n🔍 Testando método hasPermission:');
    console.log(`   - hasPermission('applications', 'view'): ${user.hasPermission('applications', 'view')}`);
    console.log(`   - hasPermission('applications', 'create'): ${user.hasPermission('applications', 'create')}`);
    console.log(`   - hasPermission('applications', 'edit'): ${user.hasPermission('applications', 'edit')}`);
    console.log(`   - hasPermission('applications', 'delete'): ${user.hasPermission('applications', 'delete')}`);
    
    // Simular o processo de login
    console.log('\n🔍 Simulando processo de login:');
    
    // Get permissions from user's unified permissions structure (como no login)
    const permissions = user.permissions || {};
    console.log('Permissions loaded in login:', permissions);
    console.log('Applications in permissions:', permissions.applications);
    
    // Prepare user response without sensitive data (como no login)
    const userResponse = user.toObject();
    delete userResponse.password;
    userResponse.permissions = permissions;
    
    console.log('\n📋 UserResponse final (como seria retornado no login):');
    console.log('Applications permissions in response:', userResponse.permissions?.applications);
    
    // Verificar se o toObject() está causando problemas
    console.log('\n🔍 Comparando user original vs toObject():');
    console.log('Original user.permissions.applications:', user.permissions?.applications);
    console.log('toObject().permissions.applications:', user.toObject().permissions?.applications);
    
  } catch (error) {
    console.error('❌ Erro no debug:', error);
  }
}

/**
 * Função principal
 */
async function main() {
  console.log('🚀 Iniciando debug detalhado do login...');
  
  await connectDB();
  await debugLoginProcess();
  
  console.log('✅ Debug concluído!');
  await mongoose.disconnect();
  process.exit(0);
}

// Executar o script
main().catch(error => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
});