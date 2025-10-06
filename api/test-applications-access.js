/**
 * Script para testar o acesso completo à página de aplicações
 * Verifica login, permissões e acesso à API de aplicações
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5001/api';

// Função para fazer login
const login = async () => {
  try {
    console.log('🔐 Fazendo login...');
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@sistema.com',
        password: 'admin123'
      })
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Login realizado com sucesso');
      console.log('👤 Usuário:', data.data.user.name);
      
      // Verificar permissões de applications
      const permissions = data.data.user.permissions;
      if (permissions && permissions.applications) {
        console.log('\n✅ Permissões de applications encontradas:');
        console.log('   - view:', permissions.applications.view);
        console.log('   - create:', permissions.applications.create);
        console.log('   - edit:', permissions.applications.edit);
        console.log('   - delete:', permissions.applications.delete);
      } else {
        console.log('\n❌ Permissões de applications NÃO encontradas');
      }
      
      return data.data.token;
    } else {
      console.log('❌ Erro no login:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Erro ao fazer login:', error.message);
    return null;
  }
};

// Função para testar acesso à API de aplicações
const testApplicationsAPI = async (token) => {
  try {
    console.log('\n🔍 Testando acesso à API de aplicações...');
    const response = await fetch(`${BASE_URL}/applications`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Acesso à API de aplicações bem-sucedido');
      console.log('📊 Número de aplicações encontradas:', data.data ? data.data.length : 0);
      return true;
    } else {
      console.log('❌ Erro ao acessar API de aplicações:', data.message);
      console.log('🔍 Status da resposta:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Erro ao testar API de aplicações:', error.message);
    return false;
  }
};

// Função para verificar perfil do usuário
const checkUserProfile = async (token) => {
  try {
    console.log('\n👤 Verificando perfil do usuário...');
    const response = await fetch(`${BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Perfil do usuário obtido com sucesso');
      
      // Verificar se há permissões de applications no perfil
      const user = data.data.user;
      let hasApplicationsPermission = false;
      
      if (Array.isArray(user.permissions)) {
        // Verificar no array de permissões
        const applicationsPerms = user.permissions.filter(p => 
          p.permission && p.permission.module === 'Applications'
        );
        
        if (applicationsPerms.length > 0) {
          console.log('✅ Permissões de applications encontradas no perfil:');
          applicationsPerms.forEach(perm => {
            console.log(`   - ${perm.permission.action}: ${perm.isGranted ? '✅' : '❌'}`);
            if (perm.permission.action === 'view' && perm.isGranted) {
              hasApplicationsPermission = true;
            }
          });
        } else {
          console.log('❌ Nenhuma permissão de applications encontrada no perfil');
        }
      } else {
        console.log('⚠️ Estrutura de permissões não é um array');
      }
      
      return hasApplicationsPermission;
    } else {
      console.log('❌ Erro ao obter perfil:', data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Erro ao verificar perfil:', error.message);
    return false;
  }
};

// Função principal
const main = async () => {
  console.log('🚀 Iniciando teste completo de acesso às aplicações...');
  
  // 1. Fazer login
  const token = await login();
  if (!token) {
    console.log('\n❌ Teste falhou: não foi possível fazer login');
    return;
  }
  
  // 2. Verificar perfil do usuário
  const hasPermission = await checkUserProfile(token);
  
  // 3. Testar acesso à API de aplicações
  const apiAccess = await testApplicationsAPI(token);
  
  // 4. Resultado final
  console.log('\n📋 RESULTADO FINAL:');
  console.log('   - Login:', '✅ Sucesso');
  console.log('   - Permissão applications.view:', hasPermission ? '✅ Presente' : '❌ Ausente');
  console.log('   - Acesso à API:', apiAccess ? '✅ Permitido' : '❌ Negado');
  
  if (hasPermission && apiAccess) {
    console.log('\n🎉 TESTE COMPLETO: SUCESSO! O acesso às aplicações está funcionando.');
  } else {
    console.log('\n⚠️ TESTE COMPLETO: FALHA! Ainda há problemas com o acesso às aplicações.');
  }
};

// Executar teste
main();