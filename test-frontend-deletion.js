/**
 * Teste para reproduzir o erro de exclusão no frontend
 * Este script simula a interação do usuário com a interface
 */

import axios from 'axios';
import dotenv from 'dotenv';

// Carrega variáveis de ambiente
dotenv.config();

const API_BASE_URL = 'http://localhost:5001/api';

/**
 * Simula o fluxo completo de exclusão do frontend
 */
const testFrontendDeletion = async () => {
  try {
    console.log('🔍 === TESTE: EXCLUSÃO FRONTEND ===\n');

    // 1. Login como admin
    console.log('🔐 Fazendo login como admin...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });

    if (!loginResponse.data.success) {
      throw new Error('Falha no login: ' + loginResponse.data.message);
    }

    const token = loginResponse.data.data?.token || loginResponse.data.token;
    console.log('✅ Login realizado com sucesso');
    console.log('🔑 Token obtido:', token ? token.substring(0, 20) + '...' : 'Token não encontrado');
    
    if (!token) {
      console.error('❌ Token não encontrado na resposta:', JSON.stringify(loginResponse.data, null, 2));
      throw new Error('Token não encontrado na resposta de login');
    }

    // Configurar headers para as próximas requisições
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    // 2. Criar um usuário de teste
    console.log('\n➕ Criando usuário de teste...');
    const timestamp = Date.now();
    const testUser = {
      name: `Teste Frontend ${timestamp}`,
      email: `teste.frontend.${timestamp}@example.com`,
      password: 'teste123',
      role: 'Funcionario',
      phone: '(11) 99999-9999'
    };

    const createResponse = await axios.post(`${API_BASE_URL}/users`, testUser, { headers });
    
    if (!createResponse.data.success) {
      throw new Error('Falha na criação: ' + createResponse.data.message);
    }

    console.log('✅ Usuário criado com sucesso');
    console.log('📨 Resposta completa da criação:', JSON.stringify(createResponse.data, null, 2));
    
    const createdUserId = createResponse.data.data?.id || createResponse.data.data?.user?.id || createResponse.data.id;
    console.log('🆔 ID do usuário:', createdUserId);
    console.log('📧 Email:', testUser.email);
    
    if (!createdUserId) {
      throw new Error('ID do usuário não encontrado na resposta de criação');
    }

    // 3. Listar usuários para confirmar criação
    console.log('\n📋 Listando usuários para confirmar criação...');
    const listResponse = await axios.get(`${API_BASE_URL}/users`, { headers });
    
    if (!listResponse.data.success) {
      throw new Error('Falha na listagem: ' + listResponse.data.message);
    }

    const userExists = listResponse.data.data.users.some(u => u.id === createdUserId);
    console.log('👤 Usuário encontrado na lista:', userExists);
    
    if (!userExists) {
      throw new Error('Usuário não encontrado na lista após criação');
    }

    // 4. Simular a exclusão como feita no frontend
    console.log('\n🗑️ Simulando exclusão do frontend...');
    console.log('🆔 ID para exclusão:', createdUserId);
    console.log('🔗 URL da requisição:', `${API_BASE_URL}/users/${createdUserId}`);
    console.log('🔑 Token de autorização:', token.substring(0, 20) + '...');

    // Simular exatamente como o frontend faz a requisição
    const deleteResponse = await axios.delete(`${API_BASE_URL}/users/${createdUserId}`, { headers });
    
    console.log('\n✅ Resposta da exclusão recebida');
    console.log('📊 Status da resposta:', deleteResponse.status);
    console.log('📨 Dados da resposta:', JSON.stringify(deleteResponse.data, null, 2));

    // 5. Verificar se a exclusão foi bem-sucedida
    if (deleteResponse.data && deleteResponse.data.success) {
      console.log('✅ Exclusão reportada como bem-sucedida pelo backend');
      
      // 6. Verificar se o usuário realmente foi excluído
      console.log('\n🔍 Verificando se o usuário foi realmente excluído...');
      const finalListResponse = await axios.get(`${API_BASE_URL}/users`, { headers });
      
      if (!finalListResponse.data.success) {
        throw new Error('Falha na verificação final: ' + finalListResponse.data.message);
      }

      const userStillExists = finalListResponse.data.data.users.some(u => u.id === createdUserId);
      console.log('👤 Usuário ainda existe:', userStillExists);
      
      if (userStillExists) {
        console.error('❌ ERRO: Usuário ainda existe após exclusão!');
        console.error('🔍 Dados do usuário que deveria ter sido excluído:');
        const remainingUser = finalListResponse.data.data.users.find(u => u.id === createdUserId);
        console.error(JSON.stringify(remainingUser, null, 2));
        throw new Error('Usuário não foi excluído corretamente');
      } else {
        console.log('✅ SUCESSO: Usuário foi excluído corretamente!');
      }
    } else {
      console.error('❌ Exclusão falhou no backend');
      console.error('📨 Resposta:', JSON.stringify(deleteResponse.data, null, 2));
      throw new Error('Exclusão falhou: ' + (deleteResponse.data?.message || 'Erro desconhecido'));
    }

    console.log('\n🎉 Teste concluído com sucesso!');

  } catch (error) {
    console.error('\n❌ Erro no teste:', error.message);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📨 Dados:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
};

// Executar o teste
testFrontendDeletion();