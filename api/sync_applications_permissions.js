import mongoose from 'mongoose';
import UserPermission from './models/UserPermission.js';
import User from './models/User.js';
import Permission from './models/Permission.js';

async function syncApplicationsPermissions() {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    
    // Buscar usuário admin
    const adminUser = await User.findOne({email: 'admin@sistema.com'});
    if (!adminUser) {
      console.log('Usuário admin@sistema.com não encontrado');
      process.exit(1);
    }
    
    console.log('Usuário admin encontrado:', adminUser.email);
    
    // Buscar todas as permissões de applications
    const appPermissions = await Permission.find({
      name: { $regex: 'applications', $options: 'i' }
    });
    
    console.log('Permissões de applications encontradas:', appPermissions.length);
    appPermissions.forEach(p => {
      console.log('-', p.name, ':', p.description);
    });
    
    if (appPermissions.length === 0) {
      console.log('Nenhuma permissão de applications encontrada no sistema!');
      process.exit(1);
    }
    
    // Sincronizar permissões para o usuário admin
    console.log('\nSincronizando permissões de applications para o admin...');
    
    for (const permission of appPermissions) {
      try {
        await UserPermission.grantPermission(
          adminUser._id,
          permission._id,
          adminUser._id, // admin atribui para si mesmo
          'Sincronização automática de permissões de applications'
        );
        console.log('✓ Permissão concedida:', permission.name);
      } catch (error) {
        console.log('✗ Erro ao conceder permissão', permission.name, ':', error.message);
      }
    }
    
    // Verificar se as permissões foram aplicadas
    const updatedPermissions = await UserPermission.getUserPermissions(adminUser._id);
    const updatedAppPermissions = updatedPermissions.filter(p => 
      p.permission && p.permission.name && p.permission.name.includes('applications')
    );
    
    console.log('\nPermissões de applications após sincronização:', updatedAppPermissions.length);
    updatedAppPermissions.forEach(p => {
      console.log('-', p.permission.name);
    });
    
    console.log('\nSincronização concluída com sucesso!');
    process.exit(0);
    
  } catch (error) {
    console.error('Erro:', error.message);
    process.exit(1);
  }
}

syncApplicationsPermissions();