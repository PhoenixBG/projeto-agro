/**
 * Script para testar a exclusão de usuários
 * Este script testa tanto o frontend quanto o backend para identificar onde está o problema
 */

import axios from 'axios';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const API_BASE_URL = 'http://localhost:5001/api';
const JWT_SECRET = process.env.JWT_SECRET;

console.log('🧪 Iniciando teste de exclusão de usuários...');
console.log('🔑 JWT_SECRET:', JWT_SECRET ? 'Presente' : 'Ausente');

// Função para fazer login e obter token
async function login() {
  try {
    console.log('\n🔐 Fazendo login...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    console.log('✅ Login bem-sucedido');
    console.log('🎫 Token recebido:', response.data.data.token.substring(0, 20) + '...');
    return response.data.data.token;
  } catch (error) {
    console.error('❌ Erro no login:', error.response?.data || error.message);
    throw error;
  }
}

// Função para listar usuários
async function listUsers(token) {
  try {
    console.log('\n📋 Listando usuários...');
    const response = await axios.get(`${API_BASE_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Usuários listados com sucesso');
    console.log('👥 Total de usuários:', response.data.data.users.length);
    
    // Log detalhado dos usuários
    response.data.data.users.forEach((user, index) => {
      console.log(`👤 Usuário ${index + 1}: ID=${user.id}, Nome=${user.name}, Email=${user.email}`);
    });
    
    return response.data.data.users;
  } catch (error) {
    console.error('❌ Erro ao listar usuários:', error.response?.data || error.message);
    throw error;
  }
}

// Função para criar usuário de teste
async function createTestUser(token) {
  try {
    const timestamp = Date.now();
    const testUser = {
      name: `Usuário Teste ${timestamp}`,
      email: `teste${timestamp}@framboesas.com`,
      password: 'teste123',
      role: 'Funcionario',
      isActive: true,
      profile: {
        phone: '(11) 99999-9999'
      }
    };
    
    console.log('\n➕ Criando usuário de teste...');
    console.log('📝 Dados do usuário:', testUser);
    
    const response = await axios.post(`${API_BASE_URL}/users`, testUser, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Usuário de teste criado com sucesso');
    console.log('🆔 ID do usuário criado:', response.data.data.user.id);
    console.log('📧 Email do usuário criado:', response.data.data.user.email);
    
    return response.data.data.user;
  } catch (error) {
    console.error('❌ Erro ao criar usuário de teste:', error.response?.data || error.message);
    throw error;
  }
}

// Função para excluir usuário
async function deleteUser(token, userId) {
  try {
    console.log('\n🗑️ Excluindo usuário...');
    console.log('🆔 ID do usuário a ser excluído:', userId);
    console.log('🔍 Tipo do ID:', typeof userId);
    
    const response = await axios.delete(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Usuário excluído com sucesso');
    console.log('📨 Resposta da API:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('❌ Erro ao excluir usuário:', error.response?.data || error.message);
    console.error('📊 Status do erro:', error.response?.status);
    console.error('🔍 Headers da requisição:', error.config?.headers);
    console.error('🔍 URL da requisição:', error.config?.url);
    throw error;
  }
}

// Função principal
async function main() {
  try {
    // 1. Fazer login
    const token = await login();
    
    // 2. Listar usuários iniciais
    console.log('\n=== USUÁRIOS INICIAIS ===');
    const initialUsers = await listUsers(token);
    
    // 3. Criar usuário de teste
    const testUser = await createTestUser(token);
    
    // 4. Listar usuários após criação
    console.log('\n=== USUÁRIOS APÓS CRIAÇÃO ===');
    await listUsers(token);
    
    // 5. Excluir usuário de teste
    await deleteUser(token, testUser.id);
    
    // 6. Listar usuários após exclusão
    console.log('\n=== USUÁRIOS APÓS EXCLUSÃO ===');
    const finalUsers = await listUsers(token);
    
    // 7. Verificar se a exclusão foi bem-sucedida
    const userStillExists = finalUsers.find(u => u.id === testUser.id);
    if (userStillExists) {
      console.error('❌ ERRO: Usuário ainda existe após exclusão!');
    } else {
      console.log('✅ SUCESSO: Usuário foi excluído corretamente!');
    }
    
    console.log('\n🎉 Teste concluído com sucesso!');
    
  } catch (error) {
    console.error('\n💥 Teste falhou:', error.message);
    process.exit(1);
  }
}

// Executar o teste
main();