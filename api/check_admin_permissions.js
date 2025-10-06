import mongoose from 'mongoose';
import UserPermission from './models/UserPermission.js';
import User from './models/User.js';
import Permission from './models/Permission.js';

async function checkAdminPermissions() {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    
    // Buscar usuário admin
    const user = await User.findOne({email: 'admin@sistema.com'});
    if (!user) {
      console.log('Usuário admin@sistema.com não encontrado');
      process.exit(1);
    }
    
    console.log('Usuário encontrado:', user.email, user._id);
    
    // Buscar permissões do usuário
    const permissions = await UserPermission.getUserPermissions(user._id);
    console.log('Total de permissões do admin:', permissions.length);
    
    // Filtrar permissões de applications
    const appPermissions = permissions.filter(p => 
      p.permission && p.permission.name && p.permission.name.includes('applications')
    );
    
    console.log('Permissões de applications:');
    appPermissions.forEach(p => {
      console.log('-', p.permission.name, '(', p.permission.description, ')');
    });
    
    if (appPermissions.length === 0) {
      console.log('PROBLEMA: Usuário admin não tem permissões de applications!');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Erro:', error.message);
    process.exit(1);
  }
}

checkAdminPermissions();