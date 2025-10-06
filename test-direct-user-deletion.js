/**
 * Script para testar exclusão de usuários diretamente na interface
 * Reproduz o erro e captura logs detalhados
 */

import axios from 'axios';

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';
let authToken = null;

// Função para fazer login e obter token
async function login() {
    try {
        console.log('🔐 Fazendo login...');
        console.log('📤 URL:', `${API_BASE_URL}/auth/login`);
        console.log('📤 Dados:', { email: 'admin@sistema.com', password: 'admin123' });
        
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: 'admin@sistema.com',
            password: 'admin123'
        });
        
        console.log('📥 Resposta completa do login:', response.data);
        
        // Verificar diferentes possíveis estruturas do token
        authToken = response.data.token || response.data.accessToken || response.data.data?.token;
        
        console.log('✅ Login realizado com sucesso');
        console.log('🔑 Token obtido:', authToken ? authToken.substring(0, 20) + '...' : 'null');
        
        if (!authToken) {
            console.error('❌ Token não encontrado na resposta!');
            return false;
        }
        return true;
    } catch (error) {
        console.error('❌ ERRO DETALHADO NO LOGIN:');
        console.error('- Status:', error.response?.status);
        console.error('- Data:', error.response?.data);
        console.error('- Message:', error.message);
        console.error('- Code:', error.code);
        
        if (error.response) {
            console.error('- Response Headers:', error.response.headers);
        }
        
        return false;
    }
}

// Função para criar usuário de teste
async function createTestUser() {
    try {
        const randomId = Math.floor(Math.random() * 10000);
        const testUser = {
            name: `Usuário Teste ${randomId}`,
            email: `teste${randomId}@teste.com`,
            password: 'teste123',
            role: 'Funcionario',
            permissions: ['read_users']
        };
        
        console.log('👤 Criando usuário de teste:', testUser.email);
        
        const response = await axios.post(`${API_BASE_URL}/users`, testUser, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('✅ Usuário de teste criado:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Erro ao criar usuário de teste:', error.response?.data || error.message);
        throw error;
    }
}

// Função para listar todos os usuários
async function getAllUsers() {
    try {
        console.log('📋 Buscando todos os usuários...');
        
        const response = await axios.get(`${API_BASE_URL}/users`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        console.log('📥 Resposta completa da API users:', response.data);
        
        // Verificar diferentes estruturas possíveis
        let users = response.data;
        if (response.data?.data?.users) {
            users = response.data.data.users;
        } else if (response.data?.data) {
            users = response.data.data;
        } else if (response.data?.users) {
            users = response.data.users;
        }
        
        console.log('✅ Usuários processados:', users?.length || 0);
        console.log('📊 Tipo dos dados:', typeof users, Array.isArray(users));
        
        return users;
    } catch (error) {
        console.error('❌ Erro ao buscar usuários:', error.response?.data || error.message);
        throw error;
    }
}

// Função para excluir usuário (simulando o frontend)
async function deleteUser(userId) {
    try {
        console.log(`🗑️ Tentando excluir usuário ID: ${userId}`);
        
        // Log detalhado da requisição
        console.log('📤 Dados da requisição:');
        console.log('- URL:', `${API_BASE_URL}/users/${userId}`);
        console.log('- Method: DELETE');
        console.log('- Headers:', {
            'Authorization': `Bearer ${authToken ? authToken.substring(0, 20) + '...' : 'null'}`
        });
        
        const response = await axios.delete(`${API_BASE_URL}/users/${userId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        console.log('📥 Resposta da API:');
        console.log('- Status:', response.status);
        console.log('- Data:', response.data);
        
        return response.data;
    } catch (error) {
        console.error('❌ ERRO NA EXCLUSÃO:');
        console.error('- Status:', error.response?.status);
        console.error('- Data:', error.response?.data);
        console.error('- Message:', error.message);
        
        // Log detalhado do erro
        if (error.response) {
            console.error('- Response Headers:', error.response.headers);
            console.error('- Config:', {
                url: error.config?.url,
                method: error.config?.method,
                headers: error.config?.headers
            });
        }
        
        throw error;
    }
}

// Função principal de teste
async function testUserDeletion() {
    console.log('🚀 INICIANDO TESTE DE EXCLUSÃO DE USUÁRIOS');
    console.log('=' .repeat(50));
    
    try {
        // 1. Fazer login
        const loginSuccess = await login();
        if (!loginSuccess) {
            throw new Error('Falha no login');
        }
        
        // 2. Listar usuários antes
        const usersBefore = await getAllUsers();
        console.log(`📊 Total de usuários antes: ${usersBefore?.length || 0}`);
        
        // 3. Criar usuário de teste
        const createResponse = await createTestUser();
        const testUserId = createResponse.data.user.id;
        console.log('🆔 ID do usuário de teste:', testUserId);
        
        if (!testUserId) {
            throw new Error('ID do usuário de teste não foi encontrado');
        }
        
        // 4. Listar usuários após criação
        const usersAfterCreate = await getAllUsers();
        console.log(`📊 Total de usuários após criação: ${usersAfterCreate?.length || 0}`);
        
        // 5. Aguardar um pouco (simular comportamento real)
        console.log('⏳ Aguardando 2 segundos...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // 6. Tentar excluir o usuário
        console.log('\n🗑️ INICIANDO PROCESSO DE EXCLUSÃO');
        console.log('-'.repeat(30));
        
        const deleteResult = await deleteUser(testUserId);
        console.log('✅ Exclusão retornou sucesso:', deleteResult);
        
        // 7. Verificar se o usuário foi realmente excluído
        console.log('\n🔍 VERIFICANDO SE O USUÁRIO FOI EXCLUÍDO');
        console.log('-'.repeat(30));
        
        await new Promise(resolve => setTimeout(resolve, 1000)); // Aguardar um pouco
        
        const usersAfterDelete = await getAllUsers();
        console.log(`📊 Total de usuários após exclusão: ${usersAfterDelete?.length || 0}`);
        
        const userStillExists = usersAfterDelete?.some(user => user.id === testUserId);
        console.log(`🔍 Usuário ainda existe na lista: ${userStillExists}`);
        
        if (userStillExists) {
            console.warn('⚠️ AVISO: Usuário ainda existe após exclusão!');
        } else {
            console.log('✅ SUCESSO: Usuário foi excluído permanentemente!');
        }
        
        // 8. Resultado final
        console.log('\n📋 RESULTADO DO TESTE');
        console.log('=' .repeat(30));
        
        if (!userStillExists) {
            console.log('✅ TESTE PASSOU: Usuário foi excluído com sucesso!');
            console.log(`- Usuários antes: ${usersBefore?.length || 0}`);
            console.log(`- Usuários após criação: ${usersAfterCreate?.length || 0}`);
            console.log(`- Usuários após exclusão: ${usersAfterDelete?.length || 0}`);
        } else {
            console.log('❌ TESTE FALHOU: Usuário ainda existe após exclusão!');
            console.log('- A API retornou sucesso, mas o usuário não foi removido');
            console.log('- Isso indica um problema no backend');
        }
        
    } catch (error) {
        console.error('\n💥 ERRO DURANTE O TESTE:');
        console.error(error.message);
        
        if (error.response) {
            console.error('\n📥 Detalhes da resposta de erro:');
            console.error('- Status:', error.response.status);
            console.error('- Data:', error.response.data);
        }
    }
    
    console.log('\n🏁 TESTE FINALIZADO');
    console.log('=' .repeat(50));
}

// Executar o teste
testUserDeletion().catch(console.error);

export {
    testUserDeletion,
    login,
    createTestUser,
    deleteUser,
    getAllUsers
};