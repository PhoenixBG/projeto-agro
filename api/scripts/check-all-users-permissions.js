import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import UserPermission from '../models/UserPermission.js';
import Permission from '../models/Permission.js';

// Load environment variables from project root
dotenv.config({ path: '../../.env' });

/**
 * Script to check all users and their UserPermissions
 * Identifies users who might have the same permission issue
 */
async function checkAllUsersPermissions() {
  try {
    console.log('🔍 Conectando ao banco de dados...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao banco:', mongoose.connection.db.databaseName);

    // Find all users
    console.log('\n👥 Buscando todos os usuários...');
    const allUsers = await User.find({}).select('name email role isActive createdAt');
    console.log(`📊 Total de usuários encontrados: ${allUsers.length}`);

    if (allUsers.length === 0) {
      console.log('❌ Nenhum usuário encontrado no sistema');
      return;
    }

    console.log('\n🔍 Analisando permissões de cada usuário...');
    console.log('='.repeat(80));

    let usersWithIssues = [];
    let totalActiveUsers = 0;
    let totalInactiveUsers = 0;

    for (const user of allUsers) {
      const isActive = user.isActive ? '✅' : '❌';
      console.log(`\n👤 ${user.name} (${user.email})`);
      console.log(`   🆔 ID: ${user._id}`);
      console.log(`   👑 Role: ${user.role}`);
      console.log(`   ${isActive} Ativo: ${user.isActive}`);
      console.log(`   📅 Criado: ${user.createdAt.toLocaleDateString('pt-BR')}`);

      if (user.isActive) {
        totalActiveUsers++;
      } else {
        totalInactiveUsers++;
      }

      // Check UserPermissions for this user
      const userPermissions = await UserPermission.find({ user: user._id });
      console.log(`   🔑 UserPermissions: ${userPermissions.length}`);

      // Check if user has permissions in their object but no UserPermissions
      const hasObjectPermissions = user.role === 'Admin' || 
        (user.permissions && Object.keys(user.permissions).length > 0);
      
      if (hasObjectPermissions && userPermissions.length === 0 && user.isActive) {
        console.log(`   ⚠️  PROBLEMA: Usuário ativo com permissões no objeto mas sem UserPermissions`);
        usersWithIssues.push({
          user: user,
          issue: 'Sem UserPermissions mas com permissões no objeto',
          userPermissionsCount: userPermissions.length
        });
      } else if (userPermissions.length === 0 && user.isActive && user.role !== 'Funcionario') {
        console.log(`   ⚠️  AVISO: Usuário ativo sem UserPermissions`);
        usersWithIssues.push({
          user: user,
          issue: 'Usuário ativo sem UserPermissions',
          userPermissionsCount: userPermissions.length
        });
      } else if (userPermissions.length > 0) {
        console.log(`   ✅ UserPermissions OK`);
      }

      console.log('   ' + '-'.repeat(60));
    }

    // Summary
    console.log('\n' + '='.repeat(80));
    console.log('📊 RESUMO GERAL:');
    console.log(`   👥 Total de usuários: ${allUsers.length}`);
    console.log(`   ✅ Usuários ativos: ${totalActiveUsers}`);
    console.log(`   ❌ Usuários inativos: ${totalInactiveUsers}`);
    console.log(`   ⚠️  Usuários com problemas: ${usersWithIssues.length}`);

    if (usersWithIssues.length > 0) {
      console.log('\n🚨 USUÁRIOS COM PROBLEMAS DE PERMISSÃO:');
      usersWithIssues.forEach((item, index) => {
        console.log(`\n   ${index + 1}. ${item.user.name} (${item.user.email})`);
        console.log(`      👑 Role: ${item.user.role}`);
        console.log(`      🔑 UserPermissions: ${item.userPermissionsCount}`);
        console.log(`      ⚠️  Problema: ${item.issue}`);
      });

      console.log('\n💡 RECOMENDAÇÕES:');
      console.log('   1. Usuários Admin devem ter UserPermissions sincronizadas');
      console.log('   2. Usuários Supervisor podem precisar de UserPermissions específicas');
      console.log('   3. Usuários Funcionario podem funcionar apenas com permissões do objeto');
    } else {
      console.log('\n🎉 Todos os usuários ativos têm permissões adequadas!');
    }

    console.log('='.repeat(80));

  } catch (error) {
    console.error('❌ Erro ao verificar permissões dos usuários:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do banco de dados');
  }
}

// Execute the check
checkAllUsersPermissions();