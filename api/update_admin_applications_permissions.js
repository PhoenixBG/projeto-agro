/**
 * Script para atualizar diretamente as permissões de applications do usuário admin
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

const updateAdminPermissions = async () => {
  try {
    console.log('🔄 Atualizando permissões de applications para o usuário admin...');
    
    // Buscar o usuário admin
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('❌ Usuário admin não encontrado');
      return;
    }
    
    console.log(`👤 Usuário admin encontrado: ${adminUser.name} (${adminUser.email})`);
    
    // Atualizar as permissões de applications
    const updateResult = await User.findByIdAndUpdate(
      adminUser._id,
      {
        $set: {
          'permissions.applications.view': true,
          'permissions.applications.create': true,
          'permissions.applications.edit': true,
          'permissions.applications.delete': true,
          'permissions.applications.manage': true
        }
      },
      { new: true }
    );
    
    if (updateResult) {
      console.log('✅ Permissões de applications atualizadas com sucesso!');
      console.log('📋 Permissões de applications do admin:');
      console.log(JSON.stringify(updateResult.permissions.applications, null, 2));
    } else {
      console.log('❌ Erro ao atualizar permissões');
    }
    
  } catch (error) {
    console.error('❌ Erro ao atualizar permissões:', error);
    throw error;
  }
};

const verifyPermissions = async () => {
  try {
    console.log('🔍 Verificando permissões atualizadas...');
    
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('❌ Usuário admin não encontrado');
      return;
    }
    
    console.log('📋 Todas as permissões do usuário admin:');
    console.log(JSON.stringify(adminUser.permissions, null, 2));
    
    // Verificar especificamente as permissões de applications
    if (adminUser.permissions && adminUser.permissions.applications) {
      console.log('✅ Módulo applications encontrado nas permissões do admin');
      console.log('📋 Permissões de applications:', adminUser.permissions.applications);
      
      // Verificar cada permissão individualmente
      const applicationsPerms = adminUser.permissions.applications;
      console.log('🔍 Verificação individual:');
      console.log(`  - applications.view: ${applicationsPerms.view}`);
      console.log(`  - applications.create: ${applicationsPerms.create}`);
      console.log(`  - applications.edit: ${applicationsPerms.edit}`);
      console.log(`  - applications.delete: ${applicationsPerms.delete}`);
      console.log(`  - applications.manage: ${applicationsPerms.manage}`);
    } else {
      console.log('❌ Módulo applications não encontrado nas permissões do admin');
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar permissões:', error);
  }
};

const main = async () => {
  try {
    await connectDB();
    
    console.log('🚀 Iniciando atualização de permissões de applications...');
    
    // 1. Atualizar as permissões
    await updateAdminPermissions();
    
    // 2. Verificar se as permissões foram aplicadas corretamente
    await verifyPermissions();
    
    console.log('✅ Processo concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no processo:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
};

// Executar o script
main();