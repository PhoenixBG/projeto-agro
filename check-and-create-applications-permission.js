import mongoose from 'mongoose';
import Permission from './api/models/Permission.js';
import User from './api/models/User.js';
import UserPermission from './api/models/UserPermission.js';

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
  console.log('✅ Conectado ao banco de dados agro_system');
  } catch (error) {
    console.error('❌ Erro ao conectar ao banco:', error);
    process.exit(1);
  }
};

const checkAndCreateApplicationsPermission = async () => {
  try {
    // Verificar se a permissão 'applications' existe
    let applicationsPermission = await Permission.findOne({ name: 'applications' });
    
    if (!applicationsPermission) {
      console.log('🔍 Permissão "applications" não encontrada. Criando...');
      
      // Criar a permissão 'applications'
      applicationsPermission = new Permission({
        name: 'applications',
        description: 'Permite acessar página de aplicações',
        module: 'Aplicações',
        action: 'view',
        isActive: true
      });
      
      await applicationsPermission.save();
      console.log('✅ Permissão "applications" criada com sucesso:', applicationsPermission._id);
    } else {
      console.log('✅ Permissão "applications" já existe:', applicationsPermission._id);
    }
    
    // Buscar o usuário admin
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!adminUser) {
      console.log('❌ Usuário admin não encontrado');
      return;
    }
    
    console.log('✅ Usuário admin encontrado:', adminUser.email);
    
    // Verificar se o usuário admin já tem a permissão 'applications'
    const existingUserPermission = await UserPermission.findOne({
      user: adminUser._id,
      permission: applicationsPermission._id
    });
    
    if (!existingUserPermission) {
      console.log('🔍 Usuário admin não tem a permissão "applications". Adicionando...');
      
      // Criar a UserPermission para o admin
      const userPermission = new UserPermission({
        user: adminUser._id,
        permission: applicationsPermission._id,
        assignedBy: adminUser._id,
        assignedAt: new Date(),
        isGranted: true,
        notes: 'Permissão de applications adicionada automaticamente'
      });
      
      await userPermission.save();
      console.log('✅ Permissão "applications" adicionada ao usuário admin');
    } else {
      console.log('✅ Usuário admin já possui a permissão "applications"');
    }
    
    // Verificar todas as permissões do usuário admin
    const adminPermissions = await UserPermission.find({ user: adminUser._id })
      .populate('permission')
      .exec();
    
    console.log('\n📋 Todas as permissões do usuário admin:');
    adminPermissions.forEach(up => {
      console.log(`  - ${up.permission.name} (${up.permission.module}.${up.permission.action})`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao verificar/criar permissão applications:', error);
  }
};

const main = async () => {
  await connectDB();
  await checkAndCreateApplicationsPermission();
  await mongoose.disconnect();
  console.log('\n✅ Desconectado do banco de dados');
};

main().catch(console.error);