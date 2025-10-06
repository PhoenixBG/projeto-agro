import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Permission from '../models/Permission.js';
import UserPermission from '../models/UserPermission.js';
import User from '../models/User.js';

// Load environment variables from project root
dotenv.config({ path: '../../.env' });

/**
 * Script to check permissions in the database
 * Verifies if Permission and UserPermission tables have data
 */
async function checkPermissions() {
  try {
    console.log('🔍 Conectando ao banco de dados...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao banco:', mongoose.connection.db.databaseName);

    // Check Permission table
    console.log('\n📋 Verificando tabela Permission...');
    const permissions = await Permission.find({});
    console.log(`📊 Total de permissões encontradas: ${permissions.length}`);
    
    if (permissions.length > 0) {
      console.log('\n🔍 Permissões existentes:');
      permissions.forEach(permission => {
        console.log(`   - ${permission.name} (${permission.module}.${permission.action}) - Ativa: ${permission.isActive}`);
      });
    } else {
      console.log('⚠️  Nenhuma permissão encontrada na tabela Permission');
    }

    // Check UserPermission table
    console.log('\n👥 Verificando tabela UserPermission...');
    const userPermissions = await UserPermission.find({})
      .populate('user', 'name email')
      .populate('permission', 'name module action');
    console.log(`📊 Total de UserPermissions encontradas: ${userPermissions.length}`);
    
    if (userPermissions.length > 0) {
      console.log('\n🔍 UserPermissions existentes:');
      userPermissions.forEach(up => {
        console.log(`   - Usuário: ${up.user?.name} (${up.user?.email})`);
        console.log(`     Permissão: ${up.permission?.name} (${up.permission?.module}.${up.permission?.action})`);
        console.log(`     Concedida: ${up.isGranted}`);
        console.log('   ---');
      });
    } else {
      console.log('⚠️  Nenhuma UserPermission encontrada');
    }

    // Check admin user permissions
    console.log('\n👤 Verificando usuário admin...');
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (adminUser) {
      console.log(`✅ Usuário admin encontrado: ${adminUser.name}`);
      console.log(`📋 Role: ${adminUser.role}`);
      console.log('🔑 Permissões no objeto user:');
      Object.keys(adminUser.permissions).forEach(module => {
        const modulePerms = adminUser.permissions[module];
        Object.keys(modulePerms).forEach(action => {
          if (modulePerms[action]) {
            console.log(`   - ${module}.${action}: ${modulePerms[action]}`);
          }
        });
      });
      
      // Check UserPermissions for admin
      const adminUserPermissions = await UserPermission.find({ user: adminUser._id })
        .populate('permission');
      console.log(`\n📊 UserPermissions para admin: ${adminUserPermissions.length}`);
    } else {
      console.log('❌ Usuário admin não encontrado');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar permissões:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do banco de dados');
  }
}

// Execute the check
checkPermissions();