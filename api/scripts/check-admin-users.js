import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import UserPermission from '../models/UserPermission.js';
import Permission from '../models/Permission.js';

// Load environment variables from project root
dotenv.config({ path: '../../.env' });

/**
 * Script to check admin users in the database
 * Identifies if there are multiple admin users with different emails
 */
async function checkAdminUsers() {
  try {
    console.log('🔍 Conectando ao banco de dados...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao banco:', mongoose.connection.db.databaseName);

    // Find all admin users
    console.log('\n👥 Buscando todos os usuários admin...');
    const adminUsers = await User.find({ role: 'Admin' });
    console.log(`📊 Total de usuários admin encontrados: ${adminUsers.length}`);
    
    if (adminUsers.length > 0) {
      console.log('\n🔍 Usuários admin existentes:');
      for (const user of adminUsers) {
        console.log(`\n   📧 Email: ${user.email}`);
        console.log(`   👤 Nome: ${user.name}`);
        console.log(`   🆔 ID: ${user._id}`);
        console.log(`   ✅ Ativo: ${user.isActive}`);
        console.log(`   📅 Criado em: ${user.createdAt}`);
        
        // Check UserPermissions for this admin
        const userPermissions = await UserPermission.find({ user: user._id });
        console.log(`   🔑 UserPermissions: ${userPermissions.length}`);
        
        if (userPermissions.length > 0) {
          console.log('   📋 Primeiras 5 UserPermissions encontradas');
        }
        console.log('   ' + '='.repeat(50));
      }
    }

    // Check specifically for admin@sistema.com
    console.log('\n🎯 Verificando especificamente admin@sistema.com...');
    const sistemaAdmin = await User.findOne({ email: 'admin@sistema.com' });
    if (sistemaAdmin) {
      console.log('✅ admin@sistema.com encontrado');
      const sistemaUserPermissions = await UserPermission.find({ user: sistemaAdmin._id });
      console.log(`📊 UserPermissions para admin@sistema.com: ${sistemaUserPermissions.length}`);
    } else {
      console.log('❌ admin@sistema.com NÃO encontrado');
    }

    // Check specifically for admin@framboesas.com
    console.log('\n🎯 Verificando especificamente admin@framboesas.com...');
    const framboesasAdmin = await User.findOne({ email: 'admin@framboesas.com' });
    if (framboesasAdmin) {
      console.log('✅ admin@framboesas.com encontrado');
      const framboesasUserPermissions = await UserPermission.find({ user: framboesasAdmin._id });
      console.log(`📊 UserPermissions para admin@framboesas.com: ${framboesasUserPermissions.length}`);
    } else {
      console.log('❌ admin@framboesas.com NÃO encontrado');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar usuários admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do banco de dados');
  }
}

// Execute the check
checkAdminUsers();