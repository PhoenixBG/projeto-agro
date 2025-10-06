/**
 * Script para testar o endpoint de relatórios
 * Verifica se a API de relatórios está funcionando corretamente
 */

const axios = require('axios');
const mongoose = require('mongoose');

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';
const DB_URL = 'mongodb://localhost:27017/agro_system';

// Função para fazer login e obter token
async function login() {
  try {
    console.log('🔐 Fazendo login...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    if (response.data.success) {
      console.log('✅ Login realizado com sucesso');
      return response.data.data.token;
    } else {
      throw new Error('Falha no login');
    }
  } catch (error) {
    console.error('❌ Erro no login:', error.response?.data?.message || error.message);
    throw error;
  }
}

// Função para testar o endpoint de relatórios
async function testReportsEndpoint(token) {
  try {
    console.log('📊 Testando endpoint de relatórios...');
    
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
    
    // Teste básico sem filtros
    console.log('📈 Testando relatórios sem filtros...');
    const response1 = await axios.get(`${API_BASE_URL}/dashboard/reports`, config);
    console.log('✅ Relatórios básicos:', response1.data.success ? 'OK' : 'ERRO');
    
    if (response1.data.success) {
      console.log('📋 Dados recebidos:', {
        sales: response1.data.data.sales,
        production: response1.data.data.production,
        inventory: response1.data.data.inventory,
        clients: response1.data.data.clients
      });
    }
    
    // Teste com filtros
    console.log('📈 Testando relatórios com filtros...');
    const filters = {
      period: '30',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      category: 'framboesas'
    };
    
    const response2 = await axios.get(`${API_BASE_URL}/dashboard/reports`, {
      ...config,
      params: filters
    });
    
    console.log('✅ Relatórios com filtros:', response2.data.success ? 'OK' : 'ERRO');
    
    return true;
  } catch (error) {
    console.error('❌ Erro no endpoint de relatórios:', {
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      data: error.response?.data
    });
    return false;
  }
}

// Função para verificar conexão com banco de dados
async function checkDatabaseConnection() {
  try {
    console.log('🗄️  Verificando conexão com banco de dados agro_system...');
    await mongoose.connect(DB_URL);
    console.log('✅ Conectado ao banco de dados agro_system');
    
    // Verificar coleções existentes
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📚 Coleções encontradas:', collections.map(c => c.name).join(', '));
    
    return true;
  } catch (error) {
    console.error('❌ Erro na conexão com banco:', error.message);
    return false;
  }
}

// Função principal
async function main() {
  try {
    console.log('🚀 Iniciando teste do endpoint de relatórios...');
    console.log('=' .repeat(50));
    
    // Verificar conexão com banco
    const dbConnected = await checkDatabaseConnection();
    if (!dbConnected) {
      console.log('❌ Não foi possível conectar ao banco de dados');
      return;
    }
    
    // Fazer login
    const token = await login();
    
    // Testar endpoint de relatórios
    const reportsWorking = await testReportsEndpoint(token);
    
    console.log('=' .repeat(50));
    console.log('📋 RESUMO DOS TESTES:');
    console.log('🗄️  Banco de dados:', dbConnected ? '✅ OK' : '❌ ERRO');
    console.log('📊 Endpoint de relatórios:', reportsWorking ? '✅ OK' : '❌ ERRO');
    
    if (reportsWorking) {
      console.log('🎉 Todos os testes passaram! O endpoint de relatórios está funcionando.');
    } else {
      console.log('⚠️  Há problemas com o endpoint de relatórios que precisam ser corrigidos.');
    }
    
  } catch (error) {
    console.error('❌ Erro geral:', error.message);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('🔌 Conexão com banco de dados fechada');
    }
  }
}

// Executar o teste
main().catch(console.error);