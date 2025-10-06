// Script para listar todas as permissões do usuário admin
import mongoose from 'mongoose';
import User from './models/User.js';
import UserPermission from './models/UserPermission.js';
import Permission from './models/Permission.js';

// Conectar ao banco de dados agro_system
mongoose.connect('mongodb://localhost:27017/agro_system', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function listUserPermissions() {
  try {
    console.log('Conectado ao banco de dados agro_system');
    
    // Buscar o usuário admin
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('Usuário admin não encontrado');
      return;
    }
    
    console.log(`\nUsuário encontrado: ${adminUser.name} (${adminUser.email})`);
    
    // Buscar todas as permissões do usuário
    const userPermissions = await UserPermission.find({ user: adminUser._id })
      .populate('permission')
      .sort({ 'permission.name': 1 });
    
    console.log(`\nPermissões do usuário (${userPermissions.length} total):`);
    userPermissions.forEach((up, index) => {
      console.log(`${index + 1}. ${up.permission.name} (${up.permission.module}.${up.permission.action}) - Concedida: ${up.isGranted}`);
    });
    
    // Verificar especificamente a permissão 'applications'
    const applicationsPermission = userPermissions.find(up => up.permission.name === 'applications');
    if (applicationsPermission) {
      console.log('\n✅ Permissão "applications" encontrada:');
      console.log(`   - Nome: ${applicationsPermission.permission.name}`);
      console.log(`   - Módulo: ${applicationsPermission.permission.module}`);
      console.log(`   - Ação: ${applicationsPermission.permission.action}`);
      console.log(`   - Concedida: ${applicationsPermission.isGranted}`);
      console.log(`   - Ativa: ${applicationsPermission.permission.isActive}`);
    } else {
      console.log('\n❌ Permissão "applications" NÃO encontrada nas permissões do usuário');
    }
    
  } catch (error) {
    console.error('Erro ao listar permissões:', error);
  } finally {
    mongoose.connection.close();
  }
}

listUserPermissions();