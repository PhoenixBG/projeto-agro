/**
 * Script para verificar se o usuário tem a permissão 'manage' para applications
 */

import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function checkUserManagePermission() {
  try {
    console.log('🔍 Conectando ao MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');

    // Buscar o usuário admin@sistema.com
    const user = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!user) {
      console.log('❌ Usuário admin@sistema.com não encontrado');
      return;
    }

    console.log('👤 Usuário encontrado:', user.name, user.email);
    console.log('🔍 Permissões completas do usuário:');
    console.log(JSON.stringify(user.permissions, null, 2));
    
    // Verificar especificamente a permissão applications.manage
    const hasManagePermission = user.permissions?.applications?.manage;
    console.log('\n🎯 Permissão applications.manage:', hasManagePermission);
    
    // Testar o método hasPermission
    const hasPermissionMethod = user.hasPermission('applications', 'manage');
    console.log('🔧 Método hasPermission("applications", "manage"):', hasPermissionMethod);
    
    // Verificar se é Admin
    console.log('👑 Role do usuário:', user.role);
    console.log('🔑 É Admin?', user.role === 'Admin');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do MongoDB');
  }
}

checkUserManagePermission();