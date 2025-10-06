/**
 * Script para debugar o carregamento de permissões no login
 * Simula exatamente o que acontece no método de login
 */

import mongoose from 'mongoose';
import User from './models/User.js';

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

const debugLoginPermissions = async () => {
  try {
    console.log('🔍 Simulando processo de login...');
    
    // Simular exatamente o que acontece no login
    const email = 'admin@sistema.com';
    console.log('📧 Buscando usuário:', email);
    
    // Find user by email (exatamente como no login)
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', user.name);
    console.log('🔑 ID do usuário:', user._id.toString());
    
    // Load user permissions from unified structure (exatamente como no login)
    console.log('🔍 Loading permissions for user:', user._id.toString());
    
    // Get permissions from user's unified permissions structure
    const permissions = user.permissions || {};
    
    console.log('📋 User permissions structure:', permissions);
    console.log('📊 Permission modules:', Object.keys(permissions));
    
    // Verificar especificamente applications
    if (permissions.applications) {
      console.log('\n✅ Permissões de applications encontradas:');
      console.log('   - view:', permissions.applications.view);
      console.log('   - create:', permissions.applications.create);
      console.log('   - edit:', permissions.applications.edit);
      console.log('   - delete:', permissions.applications.delete);
    } else {
      console.log('\n❌ Permissões de applications NÃO encontradas');
    }
    
    // Simular a preparação da resposta (exatamente como no login)
    const userResponse = user.toObject();
    delete userResponse.password;
    userResponse.permissions = permissions;
    
    console.log('\n🔄 Após preparar userResponse:');
    if (userResponse.permissions.applications) {
      console.log('✅ Applications em userResponse:');
      console.log('   - view:', userResponse.permissions.applications.view);
      console.log('   - create:', userResponse.permissions.applications.create);
      console.log('   - edit:', userResponse.permissions.applications.edit);
      console.log('   - delete:', userResponse.permissions.applications.delete);
    } else {
      console.log('❌ Applications NÃO encontrado em userResponse');
    }
    
  } catch (error) {
    console.error('❌ Erro ao debugar login:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Conexão com MongoDB fechada');
  }
};

// Executar debug
const main = async () => {
  await connectDB();
  await debugLoginPermissions();
};

main();