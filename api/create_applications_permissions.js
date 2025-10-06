/**
 * Script para criar permissões do módulo 'applications' e sincronizar para o usuário admin
 */

import mongoose from 'mongoose';
import User from './models/User.js';
import Permission from './models/Permission.js';
import UserPermission from './models/UserPermission.js';

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

// Permissões do módulo applications
const applicationsPermissions = [
  {
    name: 'applications.view',
    description: 'Visualizar aplicações agronômicas',
    module: 'Aplicações',
    action: 'view'
  },
  {
    name: 'applications.create',
    description: 'Criar aplicações agronômicas',
    module: 'Aplicações',
    action: 'create'
  },
  {
    name: 'applications.edit',
    description: 'Editar aplicações agronômicas',
    module: 'Aplicações',
    action: 'edit'
  },
  {
    name: 'applications.delete',
    description: 'Excluir aplicações agronômicas',
    module: 'Aplicações',
    action: 'delete'
  },
  {
    name: 'applications.manage',
    description: 'Gerenciar aplicações agronômicas (aprovar/rejeitar)',
    module: 'Aplicações',
    action: 'manage'
  }
];

const createApplicationsPermissions = async () => {
  try {
    console.log('🔄 Criando permissões do módulo APPLICATIONS...');
    
    // Criar as permissões no banco
    const createdPermissions = [];
    
    for (const permData of applicationsPermissions) {
      // Verificar se a permissão já existe
      let permission = await Permission.findOne({ name: permData.name });
      
      if (!permission) {
        // Criar nova permissão
        permission = new Permission(permData);
        await permission.save();
        console.log(`✅ Permissão criada: ${permData.name}`);
      } else {
        console.log(`ℹ️  Permissão já existe: ${permData.name}`);
      }
      
      createdPermissions.push(permission);
    }
    
    return createdPermissions;
  } catch (error) {
    console.error('❌ Erro ao criar permissões:', error);
    throw error;
  }
};

const syncPermissionsToAdmin = async (permissions) => {
  try {
    console.log('🔄 Sincronizando permissões para o usuário admin...');
    
    // Buscar o usuário admin
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('❌ Usuário admin não encontrado');
      return;
    }
    
    console.log(`👤 Usuário admin encontrado: ${adminUser.name} (${adminUser.email})`);
    
    // Sincronizar cada permissão
    for (const permission of permissions) {
      // Verificar se a permissão já está associada ao usuário
      const existingUserPermission = await UserPermission.findOne({
        user: adminUser._id,
        permission: permission._id
      });
      
      if (!existingUserPermission) {
        // Criar nova associação usuário-permissão
        const userPermission = new UserPermission({
          user: adminUser._id,
          permission: permission._id,
          assignedBy: adminUser._id, // Admin atribui para si mesmo
          notes: 'Permissão criada automaticamente pelo sistema'
        });
        
        await userPermission.save();
        console.log(`✅ Permissão ${permission.name} sincronizada para admin`);
      } else {
        console.log(`ℹ️  Permissão ${permission.name} já sincronizada para admin`);
      }
    }
    
    // Atualizar as permissões do usuário usando o método do modelo
    await User.updateUserPermissions(adminUser._id);
    console.log('✅ Permissões do usuário admin atualizadas');
    
  } catch (error) {
    console.error('❌ Erro ao sincronizar permissões:', error);
    throw error;
  }
};

const verifyPermissions = async () => {
  try {
    console.log('🔍 Verificando permissões do usuário admin...');
    
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('❌ Usuário admin não encontrado');
      return;
    }
    
    console.log('📋 Permissões do usuário admin:');
    console.log(JSON.stringify(adminUser.permissions, null, 2));
    
    // Verificar especificamente as permissões de applications
    if (adminUser.permissions && adminUser.permissions.applications) {
      console.log('✅ Módulo applications encontrado nas permissões do admin');
      console.log('📋 Permissões de applications:', adminUser.permissions.applications);
    } else {
      console.log('❌ Módulo applications não encontrado nas permissões do admin');
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar permissões:', error);
  }
};

const main = async () => {
  try {
    await connectDB();
    
    console.log('🚀 Iniciando criação e sincronização de permissões do módulo APPLICATIONS...');
    
    // 1. Criar as permissões
    const permissions = await createApplicationsPermissions();
    
    // 2. Sincronizar para o usuário admin
    await syncPermissionsToAdmin(permissions);
    
    // 3. Verificar se as permissões foram aplicadas corretamente
    await verifyPermissions();
    
    console.log('✅ Processo concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no processo:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
};

// Executar o script
main();