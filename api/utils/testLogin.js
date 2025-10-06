import dotenv from 'dotenv';
import axios from 'axios';

// Configurar dotenv
dotenv.config();

/**
 * Script para testar apenas o login via API
 * Este script:
 * 1. Faz login via API
 * 2. Verifica se o token é retornado
 * 3. Testa se o token é válido
 */
async function testLogin() {
  try {
    console.log('🔐 Testando login via API...');
    
    // Fazer login via API
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@sistema.com',
      password: 'admin123'
    });

    console.log('✅ Login realizado com sucesso!');
    console.log('📋 Resposta do login:', {
      success: loginResponse.data.success,
      message: loginResponse.data.message,
      hasToken: !!loginResponse.data.data?.token,
      tokenLength: loginResponse.data.data?.token?.length,
      userRole: loginResponse.data.data?.user?.role,
      userEmail: loginResponse.data.data?.user?.email
    });

    const token = loginResponse.data.data?.token;
    if (!token) {
      console.log('❌ Token não foi retornado');
      return;
    }

    console.log('🔑 Token obtido:', token.substring(0, 20) + '...');

    // Testar se o token é válido fazendo uma requisição autenticada
    console.log('🧪 Testando token com requisição autenticada...');
    
    const testResponse = await axios.get('http://localhost:3001/api/products', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Token válido! Produtos obtidos:', testResponse.data.products?.length || 0);

  } catch (error) {
    console.log('💥 Erro durante teste:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      code: error.code
    });
  }
}

// Executar o teste
testLogin();