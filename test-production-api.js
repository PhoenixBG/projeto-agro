// Script de teste para verificar a API de produção
import axios from 'axios';

// Configuração da API
const API_BASE_URL = 'http://localhost:3001/api';
const LOGIN_CREDENTIALS = {
  email: 'admin@framboesas.com',
  password: 'admin123'
};

// Configure axios defaults
axios.defaults.timeout = 10000;
axios.defaults.headers.post['Content-Type'] = 'application/json';

// Função para fazer login e obter token
async function login() {
  try {
    console.log('🔐 Tentando fazer login...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com', // Email padrão do admin
      password: 'admin123' // Senha padrão do admin
    });
    
    if (response.data.success) {
      console.log('✅ Login realizado com sucesso!');
      console.log('Token:', response.data.data.token.substring(0, 20) + '...');
      return response.data.data.token;
    } else {
      console.log('❌ Falha no login:', response.data.message);
      return null;
    }
  } catch (error) {
    console.log('❌ Erro no login:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    }
    return null;
  }
}

// Função para buscar produtos
async function getProducts(token) {
  try {
    console.log('\n📦 Buscando produtos...');
    const response = await axios.get(`${API_BASE_URL}/products`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.data.success && response.data.data.products) {
      console.log('✅ Produtos encontrados:', response.data.data.products.length);
      return response.data.data.products;
    } else {
      console.log('❌ Nenhum produto encontrado');
      return [];
    }
  } catch (error) {
    console.log('❌ Erro ao buscar produtos:', error.response?.data?.message || error.message);
    return [];
  }
}

// Função para buscar usuários
async function getUsers(token) {
  try {
    console.log('\n👥 Buscando usuários...');
    const response = await axios.get(`${API_BASE_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.data.success && response.data.data.users) {
      console.log('✅ Usuários encontrados:', response.data.data.users.length);
      console.log('Estrutura do primeiro usuário:', JSON.stringify(response.data.data.users[0], null, 2));
      return response.data.data.users;
    } else {
      console.log('❌ Nenhum usuário encontrado');
      console.log('Resposta completa:', JSON.stringify(response.data, null, 2));
      return [];
    }
  } catch (error) {
    console.log('❌ Erro ao buscar usuários:', error.response?.data?.message || error.message);
    return [];
  }
}

// Função para testar criação de produção
async function testCreateProduction(token, products, users) {
  try {
    if (products.length === 0 || users.length === 0) {
      console.log('❌ Não é possível testar criação sem produtos ou usuários');
      return;
    }
    
    const productionData = {
      product: products[0]._id, // Usar o primeiro produto
      quantity: 10,
      unit: 'kg',
      quality: 'Boa',
      date: new Date().toISOString().split('T')[0], // Data de hoje
      harvestedBy: users[0].id, // Usar o primeiro usuário
      weather: 'Ensolarado',
      harvestArea: 'Campo A'
    };
    
    console.log('Produto selecionado:', products[0].name, '- ID:', products[0]._id);
    console.log('Usuário selecionado:', users[0].name, '- ID:', users[0].id);
    
    console.log('\n🌱 Testando criação de produção...');
    console.log('Dados enviados:', JSON.stringify(productionData, null, 2));
    console.log('Headers da requisição:', {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
    
    const response = await axios.post(`${API_BASE_URL}/production`, productionData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.data.success) {
      console.log('✅ Produção criada com sucesso!');
      console.log('Resposta:', JSON.stringify(response.data, null, 2));
    } else {
      console.log('❌ Falha na criação:', response.data.message);
    }
  } catch (error) {
    console.log('❌ Erro na criação de produção:');
    console.log('Status:', error.response?.status);
    console.log('Mensagem:', error.response?.data?.message || error.message);
    console.log('Dados completos do erro:', JSON.stringify(error.response?.data, null, 2));
  }
}

// Função principal
async function main() {
  console.log('🚀 Iniciando teste da API de produção...');
  
  // 1. Fazer login
  const token = await login();
  if (!token) {
    console.log('❌ Não foi possível obter token de autenticação');
    return;
  }
  
  // 2. Buscar produtos
  const products = await getProducts(token);
  
  // 3. Buscar usuários
  const users = await getUsers(token);
  
  // 4. Testar criação de produção
  await testCreateProduction(token, products, users);
  
  console.log('\n🏁 Teste concluído!');
}

// Executar o teste
main().catch(console.error);