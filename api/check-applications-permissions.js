/**
 * Script para verificar e corrigir permissões de aplicações do usuário administrador
 * Verifica se as permissões de 'applications' estão configuradas corretamente
 * e as adiciona se necessário
 */

import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Conecta ao banco de dados MongoDB
 */
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

/**
 * Verifica e corrige as permissões do usuário administrador
 */
const checkAndFixApplicationsPermissions = async () => {
  try {
    console.log('\n🔍 Verificando permissões de aplicações...');
    
    // Buscar o usuário administrador
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!adminUser) {
      console.log('❌ Usuário administrador não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', {
      id: adminUser._id.toString(),
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive
    });
    
    console.log('\n📋 Permissões atuais:');
    console.log('- Dashboard:', adminUser.permissions?.dashboard || 'undefined');
    console.log('- Produção:', adminUser.permissions?.producao || 'undefined');
    console.log('- Estoque:', adminUser.permissions?.estoque || 'undefined');
    console.log('- Pedidos:', adminUser.permissions?.pedidos || 'undefined');
    console.log('- Relatórios:', adminUser.permissions?.relatorios || 'undefined');
    console.log('- Usuários:', adminUser.permissions?.usuarios || 'undefined');
    console.log('- Cadastros:', adminUser.permissions?.cadastros || 'undefined');
    console.log('- Applications:', adminUser.permissions?.applications || 'undefined');
    
    // Verificar se as permissões de applications existem e estão corretas
    const currentApplicationsPermissions = adminUser.permissions?.applications;
    
    if (!currentApplicationsPermissions || 
        !currentApplicationsPermissions.view || 
        !currentApplicationsPermissions.create || 
        !currentApplicationsPermissions.edit || 
        !currentApplicationsPermissions.delete) {
      
      console.log('\n⚠️  Permissões de applications estão incorretas ou ausentes');
      console.log('🔧 Corrigindo permissões...');
      
      // Definir permissões completas para administrador
      const fullAdminPermissions = {
        dashboard: { view: true, export: true },
        producao: { view: true, create: true, edit: true, delete: true },
        estoque: { view: true, create: true, edit: true, delete: true, manage: true },
        pedidos: { view: true, create: true, edit: true, delete: true, manage: true },
        relatorios: { view: true, export: true, print: true },
        usuarios: { view: true, create: true, edit: true, delete: true, manage: true },
        cadastros: { view: true, create: true, edit: true, delete: true },
        applications: { view: true, create: true, edit: true, delete: true, manage: true }
      };
      
      // Atualizar as permissões do usuário
      adminUser.permissions = fullAdminPermissions;
      await adminUser.save();
      
      console.log('✅ Permissões atualizadas com sucesso!');
      
      // Verificar as permissões após a atualização
      const updatedUser = await User.findById(adminUser._id);
      console.log('\n📋 Permissões após atualização:');
      console.log('- Applications:', updatedUser.permissions?.applications);
      
    } else {
      console.log('\n✅ Permissões de applications já estão corretas');
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar permissões:', error);
  }
};

/**
 * Testa o acesso às aplicações com o token do usuário
 */
const testApplicationsAccess = async () => {
  try {
    console.log('\n🧪 Testando acesso às aplicações...');
    
    // Fazer login para obter token
    const loginResponse = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@sistema.com',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    
    if (!loginData.success) {
      console.log('❌ Falha no login:', loginData.message);
      return;
    }
    
    console.log('✅ Login realizado com sucesso');
    console.log('🔑 Token obtido');
    
    // Verificar permissões na resposta do login
    const applicationsPermissions = loginData.data.user.permissions?.applications;
    console.log('📋 Permissões de applications no login:', applicationsPermissions);
    
    // Testar acesso à API de applications
    const applicationsResponse = await fetch('http://localhost:5001/api/applications', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${loginData.data.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('🌐 Status da requisição /api/applications:', applicationsResponse.status);
    
    if (applicationsResponse.ok) {
      const applicationsData = await applicationsResponse.json();
      console.log('✅ Acesso às aplicações bem-sucedido!');
      console.log('📊 Dados recebidos:', applicationsData.data?.length || 0, 'aplicações');
    } else {
      const errorData = await applicationsResponse.json();
      console.log('❌ Acesso negado às aplicações:', errorData.message);
    }
    
  } catch (error) {
    console.error('❌ Erro ao testar acesso:', error.message);
  }
};

/**
 * Função principal
 */
const main = async () => {
  try {
    console.log('🚀 Iniciando verificação de permissões de aplicações...');
    
    await connectDB();
    await checkAndFixApplicationsPermissions();
    await testApplicationsAccess();
    
    console.log('\n🎉 Verificação concluída!');
    
  } catch (error) {
    console.error('❌ Erro na execução:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Desconectado do MongoDB');
  }
};

// Executar o script
main();