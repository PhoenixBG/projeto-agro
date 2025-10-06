/**
 * Teste específico para simular o fluxo completo do ConfirmationModal
 * Este script testa exatamente o que acontece quando:
 * 1. Usuário clica no botão "Excluir"
 * 2. Modal de confirmação é aberto
 * 3. Usuário clica em "Confirmar"
 * 4. Função confirmDelete é executada
 */

const axios = require('axios');

// Configuração da API (igual ao frontend)
const api = axios.create({
  baseURL: 'http://localhost:5001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Log de debug para requisições
api.interceptors.request.use(
  (config) => {
    console.log('📤 Fazendo requisição:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`
    });
    return config;
  },
  (error) => {
    console.error('❌ Erro na requisição:', error);
    return Promise.reject(error);
  }
);

// Log de debug para respostas
api.interceptors.response.use(
  (response) => {
    console.log('📥 Resposta recebida:', {
      status: response.status,
      url: response.config.url,
      success: response.data?.success
    });
    return response;
  },
  (error) => {
    console.error('❌ Erro na resposta:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.message
    });
    return Promise.reject(error);
  }
);

// Interceptor para adicionar token (igual ao frontend) - movido para depois dos logs
api.interceptors.request.use(
  (config) => {
    const token = global.authToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Token adicionado à requisição');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Simular toast (igual ao frontend)
const toast = {
  success: (message) => console.log('🎉 TOAST SUCCESS:', message),
  error: (message) => console.log('❌ TOAST ERROR:', message)
};

// Simular estado dos usuários (como no componente React)
let users = [];
let showConfirmationModal = false;
let confirmationModalConfig = {};
let createdUserId = null;

// Simular usersApi (igual ao frontend)
const usersApi = {
  delete: async (id) => {
    console.log('🔥 usersApi.delete chamado com ID:', id);
    const response = await api.delete(`/api/users/${id}`);
    return response.data;
  },
  
  getAll: async () => {
    console.log('📋 usersApi.getAll chamado');
    const response = await api.get('/api/users');
    const usersList = response.data?.data?.users || [];
    console.log('✅ loadUsers: Lista recarregada com sucesso, total:', usersList.length);
    users = usersList; // Atualizar a lista local
    return response.data;
  },
  
  create: async (userData) => {
    console.log('➕ usersApi.create chamado com dados:', userData);
    const response = await api.post('/api/users', userData);
    const userId = response.data?.data?.user?.id || response.data?.data?.user?._id;
    console.log('✅ Usuário criado com ID:', userId);
    createdUserId = userId; // Armazenar o ID para uso posterior
    return response.data;
  }
};

// Simular função loadUsers (igual ao frontend)
const loadUsers = async () => {
  console.log('🔄 loadUsers: Recarregando lista de usuários...');
  try {
    const response = await usersApi.getAll();
    console.log('✅ loadUsers: Lista recarregada com sucesso, total:', response.data?.length || 0);
    return response.data || [];
  } catch (error) {
    console.error('❌ loadUsers: Erro ao recarregar lista:', error.message);
    throw error;
  }
};

// Simular função handleDelete (igual ao frontend)
const handleDelete = (userId) => {
  console.log('\n🎯 === SIMULANDO CLIQUE NO BOTÃO EXCLUIR ===');
  console.log('👆 handleDelete chamado com userId:', userId);
  
  // Garantir que users é um array
  if (!Array.isArray(users)) {
    console.log('⚠️ users não é um array, convertendo...');
    users = [];
  }
  
  // Encontrar o usuário para mostrar o nome no modal
  const userToDelete = users.find(u => u.id === userId || u._id === userId);
  if (!userToDelete) {
    console.log('❌ Usuário não encontrado na lista. Total de usuários:', users.length);
    console.log('📋 IDs disponíveis:', users.map(u => u.id || u._id));
    return;
  }
  const userName = userToDelete?.name || 'usuário';
  
  console.log('👤 Usuário encontrado:', userToDelete?.name);
  
  // Configurar os dados do modal de confirmação (igual ao frontend)
  const confirmationModalData = {
    title: 'Confirmar Exclusão Permanente',
    message: `⚠️ ATENÇÃO: Tem certeza que deseja excluir PERMANENTEMENTE o usuário "${userName}"?\n\nEsta ação irá:\n• Remover completamente o cadastro do usuário\n• Não poderá ser desfeita\n• Dados relacionados serão atualizados para "usuário excluído"\n\nDeseja continuar?`,
    variant: 'danger',
    onConfirm: () => confirmDelete(userId)
  };
  
  console.log('📋 Modal de confirmação configurado:');
  console.log('   - Título:', confirmationModalData.title);
  console.log('   - Usuário:', userName);
  console.log('   - Função onConfirm definida para userId:', userId);
  
  // Simular abertura do modal
  console.log('\n🔓 === MODAL DE CONFIRMAÇÃO ABERTO ===');
  console.log('💭 Usuário visualiza a mensagem de confirmação...');
  
  // Simular clique em "Confirmar" após 1 segundo
  setTimeout(() => {
    console.log('\n✅ === USUÁRIO CLICOU EM CONFIRMAR ===');
    console.log('🎯 Executando onConfirm...');
    confirmationModalData.onConfirm();
  }, 1000);
};

// Simular função confirmDelete (igual ao frontend)
const confirmDelete = async (userId) => {
  console.log('\n🗑️ === EXECUTANDO CONFIRMDELETE ===');
  
  if (!userId) {
    console.error('❌ confirmDelete: userId é null ou undefined');
    return;
  }

  console.log('🗑️ Iniciando exclusão do usuário:', {
    id: userId,
    type: typeof userId
  });

  try {
    console.log('📞 Chamando usersApi.delete com ID:', userId);
    
    // Simular fechamento do modal (igual ao frontend)
    console.log('🔒 Modal de confirmação fechado');
    
    const response = await usersApi.delete(userId);
    
    console.log('✅ Resposta da API recebida:', {
      success: response.success,
      message: response.message,
      data: response.data
    });
    
    if (response.success) {
      console.log('🎉 Exclusão bem-sucedida, exibindo toast de sucesso');
      toast.success('Usuário excluído com sucesso!');
      
      console.log('📋 Recarregando lista de usuários');
      await loadUsers();
      
      console.log('✅ Processo de exclusão concluído com sucesso');
    } else {
      console.error('❌ API retornou success: false');
      toast.error(response.message || 'Erro ao excluir usuário');
    }
    
  } catch (error) {
    console.error('💥 Erro durante exclusão:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      stack: error.stack
    });
    
    const errorMessage = error.response?.data?.message || 'Erro ao excluir usuário';
    console.error('🚨 Exibindo toast de erro:', errorMessage);
    toast.error(errorMessage);
  }
};

// Função principal de teste
const runTest = async () => {
  console.log('🚀 === INICIANDO TESTE DO FLUXO COMPLETO DO CONFIRMATIONMODAL ===\n');
  
  try {
    // 1. Login como administrador
    console.log('🔐 1. Fazendo login como administrador...');
    console.log('📡 Enviando requisição para: http://localhost:5001/api/auth/login');
    console.log('🔑 Usando credenciais: admin@sistema.com / admin123');
    
    const loginResponse = await api.post('/api/auth/login', {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    console.log('📥 Resposta do login recebida:', {
      status: loginResponse.status,
      success: loginResponse.data?.success,
      hasData: !!loginResponse.data?.data,
      hasToken: !!loginResponse.data?.data?.token
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Falha no login: ' + loginResponse.data.message);
    }
    
    // Armazenar token globalmente
    global.authToken = loginResponse.data.data.token;
    console.log('✅ Login realizado com sucesso');
    
    // 2. Criar usuário de teste
    console.log('\n👤 2. Criando usuário de teste...');
    const timestamp = Date.now();
    const testUser = {
      name: 'Usuário Teste Modal',
      email: `teste.modal.${timestamp}@test.com`,
      phone: '(11) 99999-9999',
      password: 'teste123',
      role: 'Funcionario',
      status: 'active'
    };
    
    const createResponse = await usersApi.create(testUser);
    if (!createResponse.success) {
      throw new Error('Falha ao criar usuário: ' + createResponse.message);
    }
    
    const actualUserId = createResponse.data?.user?.id || createResponse.data?.user?._id;
    console.log('✅ Usuário criado com ID:', actualUserId);
    
    if (!actualUserId) {
      console.error('❌ Erro: ID do usuário não foi capturado corretamente');
      console.log('📋 Estrutura da resposta:', JSON.stringify(createResponse, null, 2));
      throw new Error('ID do usuário não foi capturado');
    }
    
    createdUserId = actualUserId; // Garantir que o ID seja capturado
    
    // 3. Listar usuários para simular o estado do frontend
    console.log('\n📋 3. Carregando lista de usuários...');
    const usersData = await loadUsers();
    
    // 4. Simular clique no botão "Excluir"
    console.log('\n🎯 4. Simulando clique no botão Excluir...');
    console.log('🎯 ID do usuário a ser excluído:', actualUserId);
    handleDelete(actualUserId);
    
    // Aguardar conclusão do teste
    setTimeout(() => {
      console.log('\n🏁 === TESTE CONCLUÍDO ===');
      process.exit(0);
    }, 5000);
    
  } catch (error) {
    console.error('💥 Erro no teste:');
    console.error('   - Message:', error.message);
    console.error('   - Status:', error.response?.status);
    console.error('   - Data:', error.response?.data);
    console.error('   - Code:', error.code);
    console.error('   - Stack:', error.stack);
    
    if (error.response) {
      console.error('📡 Detalhes da resposta HTTP:');
      console.error('   - Status:', error.response.status);
      console.error('   - Headers:', error.response.headers);
      console.error('   - Data:', error.response.data);
    }
    
    if (error.request) {
      console.error('📡 Detalhes da requisição:');
      console.error('   - URL:', error.config?.url);
      console.error('   - Method:', error.config?.method);
      console.error('   - BaseURL:', error.config?.baseURL);
    }
    
    process.exit(1);
  }
};

// Executar o teste
runTest();