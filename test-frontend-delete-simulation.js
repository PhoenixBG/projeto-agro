import axios from 'axios';

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';
let authToken = null;

// Simular localStorage
const localStorage = {
    storage: {},
    getItem: function(key) {
        return this.storage[key] || null;
    },
    setItem: function(key, value) {
        this.storage[key] = value;
    },
    removeItem: function(key) {
        delete this.storage[key];
    }
};

// Simular a configuração do axios como no frontend
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptador para adicionar token (igual ao frontend)
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        console.log('🔍 Token do localStorage:', token ? token.substring(0, 20) + '...' : 'null');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('✅ Header Authorization adicionado');
        } else {
            console.log('❌ Nenhum token encontrado no localStorage');
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Função de login
async function login() {
    try {
        console.log('🔐 Fazendo login...');
        const response = await api.post('/auth/login', {
            email: 'admin@sistema.com',
            password: 'admin123'
        });
        
        console.log('🔍 Resposta completa do login:', JSON.stringify(response.data, null, 2));
        
        // Tentar diferentes estruturas para o token
        authToken = response.data.token || response.data.accessToken || response.data.data?.token;
        console.log('🔍 Token recebido:', authToken ? authToken.substring(0, 20) + '...' : 'null');
        
        // Simular o armazenamento no localStorage como no frontend
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        
        console.log('✅ Login realizado com sucesso');
        console.log('💾 Token armazenado no localStorage simulado');
        
        // Verificar se o token foi realmente armazenado
        const storedToken = localStorage.getItem('authToken');
        console.log('🔍 Token armazenado:', storedToken ? storedToken.substring(0, 20) + '...' : 'null');
        console.log('🔍 localStorage.storage:', JSON.stringify(localStorage.storage));
        
        return true;
    } catch (error) {
        console.error('❌ Erro no login:', error.response?.data || error.message);
        return false;
    }
}

// Simular a função usersApi.delete do frontend
const usersApi = {
    delete: async (id) => {
        console.log('🗑️ usersApi.delete chamado com ID:', id);
        console.log('🔗 URL completa:', `${API_BASE_URL}/users/${id}`);
        
        try {
            const response = await api.delete(`/users/${id}`);
            console.log('📥 Resposta da API:', response.data);
            return response;
        } catch (error) {
            console.error('❌ Erro na API delete:', error.response?.data || error.message);
            throw error;
        }
    }
};

// Simular a função confirmDelete do ConfirmationModal
async function simulateConfirmDelete(userId) {
    try {
        console.log('\n🎯 SIMULANDO CONFIRMDELETE DO FRONTEND');
        console.log('=====================================');
        console.log('👤 ID do usuário a ser excluído:', userId);
        
        // Simular exatamente o que acontece no ConfirmationModal
        console.log('📞 Chamando usersApi.delete...');
        const response = await usersApi.delete(userId);
        
        console.log('✅ Resposta recebida:', response.data);
        
        // Simular verificação de sucesso
        if (response.data?.success) {
            console.log('✅ SUCCESS: Exclusão confirmada pelo backend');
            console.log('📝 Mensagem:', response.data.message);
        } else {
            console.log('⚠️ WARNING: Backend não retornou success=true');
        }
        
        return response;
        
    } catch (error) {
        console.error('💥 ERRO na simulação do confirmDelete:');
        console.error('- Tipo:', error.constructor.name);
        console.error('- Mensagem:', error.message);
        console.error('- Status:', error.response?.status);
        console.error('- Data:', error.response?.data);
        throw error;
    }
}

// Função principal de teste
async function testFrontendDeleteSimulation() {
    try {
        console.log('🚀 TESTE DE SIMULAÇÃO DO FRONTEND');
        console.log('==================================');
        
        // 1. Login
        const loginSuccess = await login();
        if (!loginSuccess) {
            throw new Error('Falha no login');
        }

        // Aguardar um pouco para garantir que o token foi armazenado
        console.log('⏳ Aguardando token ser processado...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 2. Criar usuário de teste
        console.log('\n👤 Criando usuário de teste...');
        const testEmail = `teste-frontend-${Date.now()}@teste.com`;
        
        try {
            const createResponse = await api.post('/users', {
                name: 'Teste Frontend Delete',
                email: testEmail,
                password: 'teste123',
                role: 'Funcionario',
                permissions: {
                    users: { read: true, write: false, delete: false },
                    products: { read: true, write: false, delete: false },
                    clients: { read: true, write: false, delete: false }
                }
            });
            
            const testUserId = createResponse.data.data.user.id;
            console.log('✅ Usuário criado com ID:', testUserId);
            
            // 3. Aguardar um pouco
            console.log('\n⏳ Aguardando 1 segundo...');
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // 4. Simular a exclusão como no frontend
            await simulateConfirmDelete(testUserId);
            
        } catch (createError) {
             console.error('❌ Erro ao criar usuário de teste:');
             console.error('- Status:', createError.response?.status);
             console.error('- Data:', createError.response?.data);
             console.error('- Headers enviados:', createError.config?.headers);
             throw createError;
         }
        
        console.log('\n✅ TESTE CONCLUÍDO COM SUCESSO!');
        
    } catch (error) {
        console.error('\n💥 ERRO DURANTE O TESTE:');
        console.error(error.message);
        console.error('\nStack trace:', error.stack);
    }
}

// Executar o teste
testFrontendDeleteSimulation();