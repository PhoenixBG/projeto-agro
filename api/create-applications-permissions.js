/**
 * Script para criar as permissões relacionadas ao módulo Applications
 * Este script adiciona as permissões necessárias para o funcionamento da página de aplicações
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Permission from './models/Permission.js';
import UserPermission from './models/UserPermission.js';
import User from './models/User.js';

// Carregar variáveis de ambiente
dotenv.config();

const createApplicationsPermissions = async () => {
  try {
    // Conectar ao MongoDB usando o banco agro_system conforme solicitado
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/agro_system';
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado ao MongoDB');

    // Definir as permissões do módulo Applications
    const applicationsPermissions = [
      {
        name: 'applications.view',
        description: 'Visualizar aplicações agronômicas',
        module: 'Aplicações',
        action: 'view',
        isActive: true
      },
      {
        name: 'applications.create',
        description: 'Criar novas aplicações agronômicas',
        module: 'Aplicações',
        action: 'create',
        isActive: true
      },
      {
        name: 'applications.edit',
        description: 'Editar aplicações agronômicas existentes',
        module: 'Aplicações',
        action: 'edit',
        isActive: true
      },
      {
        name: 'applications.delete',
        description: 'Excluir aplicações agronômicas',
        module: 'Aplicações',
        action: 'delete',
        isActive: true
      }
    ];

    console.log('🔄 Criando permissões do módulo Applications...');

    // Criar ou atualizar cada permissão
    for (const permData of applicationsPermissions) {
      const existingPermission = await Permission.findOne({ name: permData.name });
      
      if (existingPermission) {
        console.log(`⚠️  Permissão '${permData.name}' já existe - atualizando...`);
        await Permission.findByIdAndUpdate(existingPermission._id, permData);
      } else {
        console.log(`➕ Criando permissão '${permData.name}'...`);
        await Permission.create(permData);
      }
    }

    // Buscar o usuário administrador
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('❌ Usuário administrador não encontrado');
      return;
    }

    console.log(`👤 Usuário administrador encontrado: ${adminUser.name} (${adminUser._id})`);

    // Conceder todas as permissões de applications ao administrador
    console.log('🔄 Concedendo permissões ao usuário administrador...');
    
    for (const permData of applicationsPermissions) {
      const permission = await Permission.findOne({ name: permData.name });
      if (!permission) {
        console.log(`❌ Permissão '${permData.name}' não encontrada`);
        continue;
      }

      // Verificar se o usuário já tem essa permissão
      const existingUserPermission = await UserPermission.findOne({
        user: adminUser._id,
        permission: permission._id
      });

      if (existingUserPermission) {
        console.log(`⚠️  Usuário já possui a permissão '${permData.name}'`);
      } else {
        console.log(`➕ Concedendo permissão '${permData.name}' ao administrador...`);
        await UserPermission.create({
          user: adminUser._id,
          permission: permission._id,
          isGranted: true,
          assignedBy: adminUser._id,
          assignedAt: new Date()
        });
      }
    }

    console.log('✅ Permissões do módulo Applications criadas e concedidas com sucesso!');
    
    // Verificar as permissões criadas
    const createdPermissions = await Permission.find({ module: 'Aplicações' });
    console.log(`📊 Total de permissões do módulo Applications: ${createdPermissions.length}`);
    
    createdPermissions.forEach(perm => {
      console.log(`   - ${perm.name}: ${perm.description}`);
    });

  } catch (error) {
    console.error('❌ Erro ao criar permissões:', error);
  } finally {
    // Fechar conexão
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
};

// Executar o script
createApplicationsPermissions();