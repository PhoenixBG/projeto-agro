import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import UserPermission from '../models/UserPermission.js';
import Permission from '../models/Permission.js';

// Load environment variables from project root
dotenv.config({ path: '../../.env' });

/**
 * Script to test admin access after permission sync
 * Verifies that admin@sistema.com now has all necessary permissions
 */
async function testAdminAccess() {
  try {
    console.log('🔍 Conectando ao banco de dados...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao banco:', mongoose.connection.db.databaseName);

    // Find admin@sistema.com
    console.log('\n👤 Buscando admin@sistema.com...');
    const admin = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!admin) {
      console.log('❌ admin@sistema.com não encontrado');
      return;
    }

    console.log('✅ Usuário encontrado:', admin.name);
    console.log('📧 Email:', admin.email);
    console.log('🆔 ID:', admin._id);
    console.log('👑 Role:', admin.role);

    // Test UserPermissions count
    console.log('\n🔍 Verificando UserPermissions...');
    const userPermissions = await UserPermission.find({ user: admin._id });
    console.log(`📊 Total de UserPermissions: ${userPermissions.length}`);

    if (userPermissions.length === 0) {
      console.log('❌ PROBLEMA: Nenhuma UserPermission encontrada!');
      return;
    }

    // Test specific permissions using the user's hasPermission method
    console.log('\n🧪 Testando permissões específicas...');
    const testPermissions = [
      { module: 'dashboard', action: 'view' },
      { module: 'producao', action: 'view' },
      { module: 'estoque', action: 'view' },
      { module: 'pedidos', action: 'view' },
      { module: 'relatorios', action: 'view' },
      { module: 'usuarios', action: 'view' },
      { module: 'cadastros', action: 'view' },
      { module: 'applications', action: 'view' }
    ];

    let allPermissionsOk = true;
    for (const perm of testPermissions) {
      const hasPermission = admin.hasPermission(perm.module, perm.action);
      const status = hasPermission ? '✅' : '❌';
      console.log(`   ${status} ${perm.module}.${perm.action}: ${hasPermission}`);
      if (!hasPermission) {
        allPermissionsOk = false;
      }
    }

    // Test UserPermissions lookup (simulating what the authController does)
    console.log('\n🔍 Testando consulta de UserPermissions (como no authController)...');
    const foundUserPermissions = await UserPermission.find({ user: admin._id });
    console.log(`📊 UserPermissions encontradas na consulta: ${foundUserPermissions.length}`);

    if (foundUserPermissions.length > 0) {
      console.log('✅ UserPermissions encontradas com sucesso!');
      console.log('📋 Primeiras 3 permissões:');
      for (let i = 0; i < Math.min(3, foundUserPermissions.length); i++) {
        const up = foundUserPermissions[i];
        console.log(`   ${i + 1}. Permission: ${up.permission}`);
        console.log(`      Concedida: ${up.isGranted}`);
        console.log(`      Atribuída em: ${up.assignedAt}`);
      }
    } else {
      console.log('❌ PROBLEMA: Consulta de UserPermissions retornou 0 resultados!');
      allPermissionsOk = false;
    }

    // Final result
    console.log('\n' + '='.repeat(60));
    if (allPermissionsOk && foundUserPermissions.length > 0) {
      console.log('🎉 SUCESSO: Todas as permissões estão funcionando!');
      console.log('💡 O usuário admin@sistema.com deve conseguir acessar todas as abas.');
      console.log('🔓 Problema de "Acesso Negado" deve estar resolvido.');
    } else {
      console.log('❌ PROBLEMA: Ainda existem issues com as permissões.');
      console.log('🔍 Verifique os logs acima para identificar o problema.');
    }
    console.log('='.repeat(60));

  } catch (error) {
    console.error('❌ Erro ao testar acesso do admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do banco de dados');
  }
}

// Execute the test
testAdminAccess();