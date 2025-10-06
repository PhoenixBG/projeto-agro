/**
 * Script para adicionar permissão 'manage' para applications ao usuário admin
 */

import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const fixAdminPermissions = async () => {
  try {
    console.log('🚀 Conectando ao MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
    
    // Find admin user
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!adminUser) {
      console.log('❌ Usuário admin@sistema.com não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', adminUser.name, adminUser.email);
    console.log('📋 Permissões atuais de applications:', adminUser.permissions?.applications);
    
    // Add manage permission to applications
    if (!adminUser.permissions) {
      adminUser.permissions = {};
    }
    
    if (!adminUser.permissions.applications) {
      adminUser.permissions.applications = {};
    }
    
    adminUser.permissions.applications.manage = true;
    
    // Save the updated user
    await adminUser.save();
    
    console.log('✅ Permissão manage adicionada com sucesso!');
    console.log('📋 Novas permissões de applications:', adminUser.permissions.applications);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Desconectado do MongoDB');
  }
};

fixAdminPermissions();