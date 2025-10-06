import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import UserPermission from '../models/UserPermission.js';
import Permission from '../models/Permission.js';

// Load environment variables from project root
dotenv.config({ path: '../../.env' });

/**
 * Script to sync permissions from admin@framboesas.com to admin@sistema.com
 * This will copy all UserPermissions to ensure both admin users have the same access
 */
async function syncAdminPermissions() {
  try {
    console.log('🔍 Conectando ao banco de dados...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao banco:', mongoose.connection.db.databaseName);

    // Find both admin users
    console.log('\n👥 Buscando usuários admin...');
    const framboesasAdmin = await User.findOne({ email: 'admin@framboesas.com' });
    const sistemaAdmin = await User.findOne({ email: 'admin@sistema.com' });

    if (!framboesasAdmin) {
      console.log('❌ admin@framboesas.com não encontrado');
      return;
    }

    if (!sistemaAdmin) {
      console.log('❌ admin@sistema.com não encontrado');
      return;
    }

    console.log('✅ Ambos os usuários admin encontrados');
    console.log(`📧 Origem: ${framboesasAdmin.email} (ID: ${framboesasAdmin._id})`);
    console.log(`📧 Destino: ${sistemaAdmin.email} (ID: ${sistemaAdmin._id})`);

    // Get all UserPermissions from framboesas admin
    console.log('\n🔍 Buscando UserPermissions do admin@framboesas.com...');
    const sourcePermissions = await UserPermission.find({ user: framboesasAdmin._id });
    console.log(`📊 UserPermissions encontradas: ${sourcePermissions.length}`);

    if (sourcePermissions.length === 0) {
      console.log('❌ Nenhuma UserPermission encontrada para copiar');
      return;
    }

    // Check if sistema admin already has permissions
    const existingPermissions = await UserPermission.find({ user: sistemaAdmin._id });
    console.log(`📊 UserPermissions existentes para admin@sistema.com: ${existingPermissions.length}`);

    if (existingPermissions.length > 0) {
      console.log('🗑️ Removendo UserPermissions existentes do admin@sistema.com...');
      await UserPermission.deleteMany({ user: sistemaAdmin._id });
      console.log('✅ UserPermissions existentes removidas');
    }

    // Copy permissions to sistema admin
    console.log('\n📋 Copiando UserPermissions...');
    const newPermissions = [];
    
    for (const perm of sourcePermissions) {
      const newPermission = {
        user: sistemaAdmin._id,
        permission: perm.permission,
        isGranted: perm.isGranted,
        assignedBy: sistemaAdmin._id, // Self-assigned
        assignedAt: new Date(),
        notes: `Copiado de admin@framboesas.com em ${new Date().toLocaleString('pt-BR')}`
      };
      newPermissions.push(newPermission);
    }

    // Insert all new permissions
    const result = await UserPermission.insertMany(newPermissions);
    console.log(`✅ ${result.length} UserPermissions copiadas com sucesso!`);

    // Verify the copy
    console.log('\n🔍 Verificando a cópia...');
    const verifyPermissions = await UserPermission.find({ user: sistemaAdmin._id });
    console.log(`📊 UserPermissions para admin@sistema.com após cópia: ${verifyPermissions.length}`);

    // Show some examples
    if (verifyPermissions.length > 0) {
      console.log('\n📋 Primeiras 5 permissões copiadas:');
      for (let i = 0; i < Math.min(5, verifyPermissions.length); i++) {
        const perm = verifyPermissions[i];
        console.log(`   ${i + 1}. Permission ID: ${perm.permission}`);
        console.log(`      Concedida: ${perm.isGranted}`);
        console.log(`      Notas: ${perm.notes}`);
        console.log('      ---');
      }
    }

    console.log('\n🎉 Sincronização de permissões concluída com sucesso!');
    console.log('💡 O usuário admin@sistema.com agora deve ter acesso a todas as funcionalidades.');

  } catch (error) {
    console.error('❌ Erro ao sincronizar permissões:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do banco de dados');
  }
}

// Execute the sync
syncAdminPermissions();