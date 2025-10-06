import axios from 'axios';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const API_BASE_URL = 'http://localhost:5001/api';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * Script para debugar o problema de exclusão de usuários
 * Verifica permissões, autenticação e processo completo de exclusão
 */
async function debugUserDeletion() {
  try {
    console.log('🔍 === DEBUG: EXCLUSÃO DE USUÁRIOS ===\n');

    // 1. Login como admin
    console.log('🔐 Fazendo login como admin...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });

    if (!loginResponse.data.success) {
      throw new Error('Falha no login: ' + loginResponse.data.message);
    }

    const token = loginResponse.data.data.token;
    const loggedUser = loginResponse.data.data.user;
    console.log('✅ Login realizado com sucesso');
    console.log('👤 Usuário logado:', {
      id: loggedUser.id,
      name: loggedUser.name,
      role: loggedUser.role,
      permissions: loggedUser.permissions
    });
    console.log();

    // 2. Verificar permissões do usuário
    console.log('🔍 Verificando permissões do usuário...');
    const hasUsersDelete = loggedUser.permissions?.usuarios?.delete || loggedUser.role === 'Admin';
    console.log('🔑 Permissão usuarios.delete:', hasUsersDelete);
    console.log('👑 É Admin:', loggedUser.role === 'Admin');
    console.log();

    // 3. Listar usuários antes da criação
    console.log('📋 Listando usuários antes da criação...');
    const initialUsersResponse = await axios.get(`${API_BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const initialUsers = initialUsersResponse.data.data.users;
    console.log('👥 Total de usuários iniciais:', initialUsers.length);
    console.log();

    // 4. Criar um usuário de teste
    console.log('➕ Criando usuário de teste...');
    const timestamp = Date.now();
    const testUser = {
      name: `Debug User ${timestamp}`,
      email: `debug${timestamp}@test.com`,
      password: 'debug123',
      role: 'Funcionario'
    };

    const createResponse = await axios.post(`${API_BASE_URL}/users`, testUser, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!createResponse.data.success) {
      throw new Error('Falha na criação: ' + createResponse.data.message);
    }

    const createdUser = createResponse.data.data.user;
    console.log('✅ Usuário criado com sucesso');
    console.log('🆔 ID do usuário criado:', createdUser.id);
    console.log('📧 Email:', createdUser.email);
    console.log();

    // 5. Verificar se o usuário foi realmente criado
    console.log('🔍 Verificando se o usuário foi criado...');
    const afterCreateResponse = await axios.get(`${API_BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const afterCreateUsers = afterCreateResponse.data.data.users;
    const foundUser = afterCreateUsers.find(u => u.id === createdUser.id);
    console.log('👤 Usuário encontrado na lista:', !!foundUser);
    if (foundUser) {
      console.log('📊 Dados do usuário encontrado:', {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        status: foundUser.status,
        isActive: foundUser.isActive
      });
    }
    console.log();

    // 6. Tentar excluir o usuário
    console.log('🗑️ Tentando excluir o usuário...');
    console.log('🆔 ID para exclusão:', createdUser.id);
    console.log('🔗 URL da requisição:', `${API_BASE_URL}/users/${createdUser.id}`);
    console.log('🔑 Token de autorização:', token.substring(0, 20) + '...');
    console.log();

    try {
      const deleteResponse = await axios.delete(`${API_BASE_URL}/users/${createdUser.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('✅ Resposta da exclusão recebida');
      console.log('📊 Status da resposta:', deleteResponse.status);
      console.log('📨 Dados da resposta:', deleteResponse.data);
      console.log();

      // 7. Verificar se o usuário foi realmente excluído
      console.log('🔍 Verificando se o usuário foi excluído...');
      const afterDeleteResponse = await axios.get(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const afterDeleteUsers = afterDeleteResponse.data.data.users;
      const stillExists = afterDeleteUsers.find(u => u.id === createdUser.id);
      
      console.log('👥 Total de usuários após exclusão:', afterDeleteUsers.length);
      console.log('❌ Usuário ainda existe:', !!stillExists);
      
      if (stillExists) {
        console.log('⚠️ PROBLEMA: Usuário ainda existe após exclusão!');
        console.log('📊 Dados do usuário que deveria ter sido excluído:', {
          id: stillExists.id,
          name: stillExists.name,
          email: stillExists.email,
          status: stillExists.status,
          isActive: stillExists.isActive
        });
      } else {
        console.log('✅ SUCESSO: Usuário foi excluído corretamente!');
      }

    } catch (deleteError) {
      console.log('❌ Erro durante a exclusão:');
      console.log('📊 Status do erro:', deleteError.response?.status);
      console.log('📨 Mensagem do erro:', deleteError.response?.data);
      console.log('🔍 Erro completo:', deleteError.message);
    }

  } catch (error) {
    console.error('❌ Erro no debug:', error.message);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📨 Dados:', error.response.data);
    }
  }
}

// Executar o debug
debugUserDeletion();