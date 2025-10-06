// Servidor HTTP ultra simples para debug - Sistema Agronômico
// Testando captura de logs

console.log('=== INICIANDO SERVIDOR DE TESTE ===');
console.log('Timestamp:', new Date().toISOString());
console.log('Diretório atual:', process.cwd());
console.log('Versão Node.js:', process.version);

import http from 'http';
import url from 'url';

console.log('✅ Imports realizados com sucesso');

const PORT = 5001;
console.log(`🔧 Configurando servidor na porta ${PORT}`);

// Dados mock simples
const mockRecipes = [
  {
    _id: '507f1f77bcf86cd799439011',
    name: 'Receita Fungicida Tomate',
    description: 'Controle preventivo de míldio em tomateiro',
    targetPest: 'Míldio',
    crop: 'Tomate',
    status: 'pendente',
    createdAt: new Date('2024-01-15')
  },
  {
    _id: '507f1f77bcf86cd799439014',
    name: 'Receita Inseticida Milho',
    description: 'Controle de lagarta do cartucho em milho',
    targetPest: 'Lagarta do cartucho',
    crop: 'Milho',
    status: 'pendente',
    createdAt: new Date('2024-01-16')
  }
];

console.log(`📋 ${mockRecipes.length} receitas mock carregadas`);

// Função para adicionar headers CORS
function addCorsHeaders(res) {
  console.log('🔧 Adicionando headers CORS');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

// Função para enviar resposta JSON
function sendJsonResponse(res, statusCode, data) {
  console.log(`📤 Enviando resposta: ${statusCode}`);
  addCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
  console.log('✅ Resposta enviada');
}

console.log('🔧 Criando servidor HTTP...');

// Criar servidor HTTP
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method;
  
  console.log('\n' + '='.repeat(50));
  console.log(`📥 NOVA REQUISIÇÃO: ${method} ${path}`);
  console.log(`🕐 Timestamp: ${new Date().toISOString()}`);
  console.log(`🌐 User-Agent: ${req.headers['user-agent'] || 'N/A'}`);
  console.log(`🔗 Origin: ${req.headers.origin || 'N/A'}`);
  console.log('='.repeat(50));
  
  // Tratar OPTIONS (preflight CORS)
  if (method === 'OPTIONS') {
    console.log('🔄 Requisição OPTIONS (CORS preflight)');
    addCorsHeaders(res);
    res.writeHead(200);
    res.end();
    console.log('✅ OPTIONS respondido');
    return;
  }
  
  // Rota de health check
  if (path === '/health' && method === 'GET') {
    console.log('💚 Health check solicitado');
    sendJsonResponse(res, 200, {
      status: 'OK',
      message: 'Servidor HTTP simples funcionando',
      timestamp: new Date(),
      port: PORT
    });
    return;
  }
  
  // Rota de login automático
  if (path === '/api/auth/login' && method === 'POST') {
    console.log('🔐 LOGIN AUTOMÁTICO SOLICITADO!');
    console.log('🎯 Esta é a rota que o frontend está tentando acessar');
    
    const mockUser = {
      _id: '507f1f77bcf86cd799439013',
      name: 'João Silva',
      email: 'joao@agro.com',
      role: 'tecnico',
      permissions: ['read_recipes', 'create_recipes', 'approve_recipes']
    };
    
    const mockToken = 'mock-jwt-token-12345';
    
    console.log('👤 Usuário mock:', mockUser.name);
    console.log('🎫 Token mock:', mockToken);
    
    sendJsonResponse(res, 200, {
      success: true,
      message: 'Login automático realizado com sucesso',
      user: mockUser,
      token: mockToken
    });
    
    console.log('✅ Login automático respondido com sucesso!');
    return;
  }
  
  // Rota para listar receitas
  if (path === '/api/recipes' && method === 'GET') {
    console.log('📋 Listagem de receitas solicitada');
    
    const { status } = parsedUrl.query;
    console.log(`🔍 Filtro de status: ${status || 'todos'}`);
    
    let filteredRecipes = mockRecipes;
    
    if (status) {
      filteredRecipes = mockRecipes.filter(recipe => recipe.status === status);
      console.log(`📊 Receitas filtradas: ${filteredRecipes.length}/${mockRecipes.length}`);
    }
    
    sendJsonResponse(res, 200, {
      success: true,
      recipes: filteredRecipes,
      total: filteredRecipes.length
    });
    return;
  }
  
  // Rota não encontrada
  console.log(`❓ ROTA NÃO ENCONTRADA: ${method} ${path}`);
  sendJsonResponse(res, 404, {
    success: false,
    message: 'Rota não encontrada',
    path: path,
    method: method
  });
});

console.log('🔧 Servidor criado, iniciando listen...');

// Iniciar servidor
server.listen(PORT, () => {
  console.log('\n' + '🚀'.repeat(20));
  console.log(`🚀 SERVIDOR INICIADO COM SUCESSO!`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`💚 Health: http://localhost:${PORT}/health`);
  console.log(`🔐 Login: http://localhost:${PORT}/api/auth/login`);
  console.log(`📋 Receitas: http://localhost:${PORT}/api/recipes`);
  console.log(`🔍 Receitas pendentes: http://localhost:${PORT}/api/recipes?status=pendente`);
  console.log('🚀'.repeat(20));
  console.log('🎯 SERVIDOR PRONTO PARA RECEBER REQUISIÇÕES!');
  console.log('⏰ Aguardando conexões...');
});

// Tratamento de erros
server.on('error', (err) => {
  console.error('❌ ERRO NO SERVIDOR:', err);
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Porta ${PORT} já está em uso!`);
  }
});

// Tratamento de sinais
process.on('SIGINT', () => {
  console.log('\n🛑 Recebido SIGINT, encerrando servidor...');
  server.close(() => {
    console.log('🛑 Servidor encerrado.');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Recebido SIGTERM, encerrando servidor...');
  server.close(() => {
    console.log('🛑 Servidor encerrado.');
    process.exit(0);
  });
});

// Tratamento de erros não capturados
process.on('uncaughtException', (err) => {
  console.error('❌ ERRO NÃO CAPTURADO:', err);
  console.error('Stack:', err.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ PROMISE REJEITADA NÃO TRATADA:', reason);
  console.error('Promise:', promise);
  process.exit(1);
});

console.log('🔄 Script carregado, aguardando inicialização do servidor...');
console.log('📦 Usando apenas módulos nativos do Node.js');
console.log('🎯 Logs detalhados ativados!');