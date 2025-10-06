import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Script para adicionar permissões de applications ao usuário admin
 * Adiciona as permissões necessárias para acessar a funcionalidade de aplicações
 */

async function addApplicationsPermissions() {
  try {
    // Conectar ao banco de dados agro_system
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado ao banco de dados agro_system');

    // Buscar usuário admin
    const adminUser = await User.findOne({ 
      $or: [
        { email: 'admin@framboesas.com' },
        { email: 'admin@sistema.com' },
        { role: 'Admin' }
      ]
    });

    if (!adminUser) {
      console.log('❌ Usuário admin não encontrado');
      return;
    }

    console.log(`📋 Usuário admin encontrado: ${adminUser.email}`);
    console.log(`📋 Role atual: ${adminUser.role}`);

    // Verificar se já tem as permissões de applications
    const hasApplicationsView = adminUser.permissions?.applications?.view;
    console.log(`📋 Permissão applications.view atual: ${hasApplicationsView}`);

    // Se for Admin, já tem todas as permissões automaticamente
    if (adminUser.role === 'Admin') {
      console.log('✅ Usuário é Admin - tem todas as permissões automaticamente');
      
      // Mas vamos garantir que as permissões estão explicitamente definidas
      if (!adminUser.permissions.applications) {
        adminUser.permissions.applications = {
          view: true,
          create: true,
          edit: true,
          delete: true
        };
        
        // Adicionar ao histórico de permissões
        adminUser.permissionsHistory.push({
          action: 'granted',
          module: 'applications',
          permission: 'view',
          previousValue: false,
          newValue: true,
          modifiedBy: adminUser._id,
          notes: 'Permissão adicionada automaticamente para funcionalidade de aplicações'
        });
        
        await adminUser.save();
        console.log('✅ Permissões de applications adicionadas ao usuário admin');
      } else {
        console.log('✅ Permissões de applications já existem');
      }
    } else {
      // Para usuários não-admin, conceder permissão explicitamente
      await adminUser.grantPermission('applications', 'view', adminUser._id, 'Permissão adicionada para funcionalidade de aplicações');
      await adminUser.grantPermission('applications', 'create', adminUser._id, 'Permissão adicionada para funcionalidade de aplicações');
      await adminUser.grantPermission('applications', 'edit', adminUser._id, 'Permissão adicionada para funcionalidade de aplicações');
      await adminUser.grantPermission('applications', 'delete', adminUser._id, 'Permissão adicionada para funcionalidade de aplicações');
      
      console.log('✅ Permissões de applications concedidas ao usuário');
    }

    // Verificar permissões finais
    const finalUser = await User.findById(adminUser._id);
    console.log('📋 Permissões finais do usuário:');
    console.log('- applications.view:', finalUser.hasPermission('applications', 'view'));
    console.log('- applications.create:', finalUser.hasPermission('applications', 'create'));
    console.log('- applications.edit:', finalUser.hasPermission('applications', 'edit'));
    console.log('- applications.delete:', finalUser.hasPermission('applications', 'delete'));

    console.log('\n✅ Script executado com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao adicionar permissões:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do banco de dados');
  }
}

// Executar o script
addApplicationsPermissions();