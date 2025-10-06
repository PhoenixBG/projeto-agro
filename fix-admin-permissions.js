/**
 * Script to fix administrator permissions in agro_system database
 * Sets all permissions to true for the admin user
 */
import mongoose from 'mongoose';

// Import User model
import User from './api/models/User.js';

async function fixAdminPermissions() {
  try {
    // Connect to agro_system database
    console.log('🔌 Conectando ao banco agro_system...');
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado com sucesso!');

    // Find admin user
    console.log('🔍 Buscando usuário administrador...');
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!adminUser) {
      console.log('❌ Usuário administrador não encontrado!');
      return;
    }

    console.log('👤 Usuário encontrado:', adminUser.name, '(' + adminUser.email + ')');
    console.log('📋 Permissões atuais:', adminUser.permissions);

    // Update all permissions to true
    const updatedPermissions = {
      dashboard: { view: true, export: true },
      producao: { view: true, create: true, edit: true, delete: true },
      estoque: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      pedidos: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      relatorios: { view: true, export: true, print: true },
      usuarios: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      cadastros: { view: true, create: true, edit: true, delete: true },
      applications: { view: true, create: true, edit: true, delete: true }
    };

    // Update user permissions
    console.log('🔄 Atualizando permissões...');
    adminUser.permissions = updatedPermissions;
    await adminUser.save();

    console.log('✅ Permissões atualizadas com sucesso!');
    console.log('📋 Novas permissões:', adminUser.permissions);

    // Verify the update
    const verifyUser = await User.findOne({ email: 'admin@sistema.com' });
    console.log('🔍 Verificação - Permissões salvas:', verifyUser.permissions);

  } catch (error) {
    console.error('❌ Erro ao atualizar permissões:', error);
  } finally {
    // Close database connection
    await mongoose.disconnect();
    console.log('🔌 Conexão com banco fechada.');
  }
}

// Execute the function
fixAdminPermissions();