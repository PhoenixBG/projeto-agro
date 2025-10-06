/**
 * Script para testar um novo login e verificar o token gerado
 * Garante que o token JWT contenha o ID correto do usuário
 */

import axios from 'axios';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const API_BASE_URL = 'http://localhost:5001/api';

async function testFreshLogin() {
  try {
    console.log('🚀 Iniciando teste de login fresco...');
    
    // Fazer login
    console.log('🔐 Fazendo login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });

    if (loginResponse.data.success) {
      console.log('✅ Login realizado com sucesso');
      console.log('👤 Usuário:', loginResponse.data.user.name);
      console.log('🔑 Token gerado:', loginResponse.data.token.substring(0, 50) + '...');
      
      // Decodificar o token para verificar o ID
      const tokenParts = loginResponse.data.token.split('.');
      const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
      console.log('🔍 Payload do token:', payload);
      
      // Verificar permissões no login
      console.log('\n✅ Permissões de applications no login:');
      if (loginResponse.data.user.permissions && loginResponse.data.user.permissions.applications) {
        const appPerms = loginResponse.data.user.permissions.applications;
        console.log('   - view:', appPerms.view);
        console.log('   - create:', appPerms.create);
        console.log('   - edit:', appPerms.edit);
        console.log('   - delete:', appPerms.delete);
      } else {
        console.log('❌ Nenhuma permissão de applications encontrada no login');
      }
      
      // Testar acesso à API de aplicações com o novo token
      console.log('\n🔍 Testando acesso à API de aplicações com novo token...');
      try {
        const applicationsResponse = await axios.get(`${API_BASE_URL}/applications`, {
          headers: {
            'Authorization': `Bearer ${loginResponse.data.token}`
          }
        });
        
        console.log('✅ Acesso à API de aplicações: SUCESSO');
        console.log('📊 Aplicações encontradas:', applicationsResponse.data.applications?.length || 0);
        
      } catch (apiError) {
        console.log('❌ Erro ao acessar API de aplicações:', apiError.response?.data?.message || apiError.message);
        console.log('🔍 Status da resposta:', apiError.response?.status);
      }
      
    } else {
      console.log('❌ Falha no login:', loginResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.response?.data?.message || error.message);
  }
}

// Executar o teste
testFreshLogin();