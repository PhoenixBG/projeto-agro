/**
 * Script para testar as permissões do módulo Applications
 * Verifica se o usuário administrador tem acesso às permissões necessárias
 */

import fetch from 'node-fetch';

const testApplicationsPermissions = async () => {
  try {
    console.log('🔄 Testando permissões do módulo Applications...');
    
    // Fazer login para obter o token
    console.log('🔐 Fazendo login...');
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

    if (!loginResponse.ok) {
      console.error('❌ Erro no login:', loginResponse.status, loginResponse.statusText);
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login realizado com sucesso');
    
    if (!loginData.data || !loginData.data.user || !loginData.data.token) {
      console.error('❌ Dados de login inválidos');
      console.log('📋 Estrutura recebida:', JSON.stringify(loginData, null, 2));
      return;
    }
    
    console.log(`👤 Usuário: ${loginData.data.user.name}`);
    const token = loginData.data.token;
    const userPermissions = loginData.data.user.permissions;
    
    // Verificar se há permissões de applications
    console.log('\n🔍 Verificando permissões no login...');
    if (userPermissions.applications) {
      console.log('✅ Permissões de applications encontradas no login:');
      Object.keys(userPermissions.applications).forEach(action => {
        console.log(`   - applications.${action}: ${userPermissions.applications[action]}`);
      });
    } else {
      console.log('❌ Permissões de applications NÃO encontradas no login');
    }

    // Testar a API /auth/me para verificar as permissões
    console.log('\n🔍 Verificando permissões do usuário...');
    const meResponse = await fetch('http://localhost:5001/api/auth/me', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!meResponse.ok) {
      console.error('❌ Erro ao buscar dados do usuário:', meResponse.status, meResponse.statusText);
      return;
    }

    const userData = await meResponse.json();
    console.log(`✅ Dados do usuário obtidos com sucesso`);
    
    // Verificar se userData tem a estrutura esperada
    if (!userData.data || !userData.data.user) {
      console.log('❌ Estrutura de dados inesperada na API /auth/me');
      console.log('📋 Dados recebidos:', JSON.stringify(userData, null, 2));
      return;
    }
    
    const userFromMe = userData.data.user;
    const permissionsFromMe = userFromMe.permissions;
    
    console.log('\n🔍 Verificando permissões na API /auth/me...');
    if (permissionsFromMe && permissionsFromMe.applications) {
      console.log('✅ Permissões de applications encontradas na API /auth/me:');
      Object.keys(permissionsFromMe.applications).forEach(action => {
        console.log(`   - applications.${action}: ${permissionsFromMe.applications[action]}`);
      });
      
      // Verificar especificamente a permissão applications.view
      if (permissionsFromMe.applications.view === true) {
        console.log('\n🎉 Permissão "applications.view" está ATIVA! O usuário deve ter acesso à página de aplicações.');
      } else {
        console.log('\n❌ Permissão "applications.view" está INATIVA! O usuário não terá acesso à página de aplicações.');
      }
    } else {
      console.log('❌ Permissões de applications NÃO encontradas na API /auth/me');
    }

  } catch (error) {
    console.error('❌ Erro durante o teste:', error.message);
  }
};

// Executar o teste
testApplicationsPermissions();