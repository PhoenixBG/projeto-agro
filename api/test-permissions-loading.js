/**
 * Script para testar o carregamento de permissões durante o login
 * Simula exatamente o que acontece na função de login
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';

// Carregar variáveis de ambiente
dotenv.config();

async function testPermissionsLoading() {
  try {
    console.log('🚀 Testando carregamento de permissões...');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Listar todos os usuários para debug
    const allUsers = await User.find({}).select('email name role');
    console.log('👥 Usuários encontrados no banco:', allUsers.length);
    allUsers.forEach(u => {
      console.log(`   - ${u.email} (${u.name}) - Role: ${u.role}`);
    });
    
    // Buscar o usuário admin
    const user = await User.findOne({ email: 'admin@sistema.com' });
    if (!user) {
      console.log('❌ Usuário admin@sistema.com não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', user.email);
    console.log('🔍 ID do usuário:', user._id.toString());
    
    // Testar import dinâmico do UserPermission
    console.log('📦 Importando UserPermission...');
    const UserPermission = (await import('./models/UserPermission.js')).default;
    console.log('✅ UserPermission importado com sucesso');
    
    // Buscar permissões do usuário
    console.log('🔍 Buscando permissões do usuário...');
    const userPermissions = await UserPermission.find({ user: user._id })
      .populate('permission')
      .exec();
    
    console.log('📊 UserPermissions encontradas:', userPermissions.length);
    userPermissions.forEach(up => {
      console.log(`   - ${up.permission?.name} (${up.permission?.module}.${up.permission?.action}) - Concedida: ${up.isGranted}`);
    });
    
    // Obter permissões base do usuário
    const basePermissions = user.permissions || {};
    console.log('📋 Permissões base do usuário:', basePermissions);
    
    // Combinar permissões
    const combinedPermissions = { ...basePermissions };
    
    // Aplicar overrides do UserPermission
    userPermissions.forEach(up => {
      if (up.permission && up.isGranted) {
        const module = up.permission.module.toLowerCase();
        const action = up.permission.action;
        
        console.log(`🔧 Aplicando permissão: ${module}.${action} = true`);
        
        if (!combinedPermissions[module]) {
          combinedPermissions[module] = {};
        }
        combinedPermissions[module][action] = true;
      }
    });
    
    console.log('🎯 Permissões combinadas finais:', combinedPermissions);
    console.log('📊 Módulos de permissão:', Object.keys(combinedPermissions));
    
    // Verificar especificamente as permissões de applications
    if (combinedPermissions.applications) {
      console.log('✅ Permissões de applications encontradas:', combinedPermissions.applications);
    } else {
      console.log('❌ Permissões de applications não encontradas');
    }
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Desconectado do MongoDB');
  }
}

// Executar o teste
testPermissionsLoading();