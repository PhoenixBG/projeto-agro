// Servidor simples para teste
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5001;

// Middleware básico
app.use(cors());
app.use(express.json());

// Rota de teste
app.get('/health', (req, res) => {
  console.log('✅ Health check acessado');
  res.json({
    success: true,
    message: 'Servidor funcionando',
    timestamp: new Date().toISOString()
  });
});

// Rota para receitas (mock)
app.get('/api/agronomic-recipes', (req, res) => {
  console.log('📋 Rota de receitas acessada');
  res.json({
    success: true,
    data: [
      {
        _id: '1',
        name: 'Receita Teste',
        status: 'pendente',
        description: 'Receita de teste'
      }
    ]
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor simples rodando na porta ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 Receitas: http://localhost:${PORT}/api/agronomic-recipes`);
});

// Tratamento de erros
process.on('uncaughtException', (error) => {
  console.error('❌ Erro não capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise rejeitada:', reason)