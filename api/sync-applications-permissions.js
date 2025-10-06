/**
 * Script para sincronizar as permissões de applications do sistema UserPermission
 * para o sistema unificado de permissões do User
 * 
 * Este script:
 * 1. Conecta ao banco de dados MongoDB
 * 2. Busca o usuário administrador
 * 3. Adiciona as permissões de applications ao sistema unificado
 * 4. Salva as alterações no banco de dados
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

// Carregar variáveis de ambiente
dotenv.config();

// Configuração da conexão com MongoDB
const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = 'agro_system';

async function syncApplicationsPermissions() {
  try {
    console.log('🔄 Iniciando sincronização das permissões de applications...');
    
    // Conectar ao MongoDB
    await mongoose.connect(MONGO_URI, {
      dbName: DB_NAME,
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Conectado ao MongoDB:', DB_NAME);
    
    // Buscar o usuário administrador
    const adminUser = await User.findOne({ 
      $or: [
        { email: 'admin@admin.com' },
        { role: 'Admin' }
      ]
    });
    
    if (!adminUser) {
      console.log('❌ Usuário administrador não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', adminUser.name, '(' + adminUser.email + ')');
    
    // Verificar se já tem permissões de applications
    if (adminUser.permissions.applications) {
      console.log('📋 Permissões atuais de applications:');
      console.log('  - view:', adminUser.permissions.applications.view);
      console.log('  - create:', adminUser.permissions.applications.create);
      console.log('  - edit:', adminUser.permissions.applications.edit);
      console.log('  - delete:', adminUser.permissions.applications.delete);
    } else {
      console.log('⚠️  Módulo applications não encontrado nas permissões');
    }
    
    // Adicionar/atualizar permissões de applications
    if (!adminUser.permissions.applications) {
      adminUser.permissions.applications = {};
    }
    
    // Conceder todas as permissões de applications para o admin
    adminUser.permissions.applications.view = true;
    adminUser.permissions.applications.create = true;
    adminUser.permissions.applications.edit = true;
    adminUser.permissions.applications.delete = true;
    
    // Marcar o documento como modificado para garantir que seja salvo
    adminUser.markModified('permissions');
    
    // Salvar as alterações
    await adminUser.save();
    
    console.log('✅ Permissões de applications sincronizadas com sucesso!');
    console.log('📋 Novas permissões de applications:');
    console.log('  - view:', adminUser.permissions.applications.view);
    console.log('  - create:', adminUser.permissions.applications.create);
    console.log('  - edit:', adminUser.permissions.applications.edit);
    console.log('  - delete:', adminUser.permissions.applications.delete);
    
  } catch (error) {
    console.error('❌ Erro ao sincronizar permissões:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    // Fechar conexão
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
}

// Executar o script
syncApplicationsPermissions();