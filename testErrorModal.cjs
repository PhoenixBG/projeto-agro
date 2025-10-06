/**
 * Script para testar o ErrorModal no frontend
 * Este script simula um erro 500 e verifica se o modal é exibido corretamente
 */

const axios = require('axios');

// Configuração da API
const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Testa o ErrorModal fazendo uma requisição que deve gerar erro 500
 * Simula a exclusão de um produto inexistente para forçar um erro
 */
async function testErrorModal() {
  console.log('🧪 Iniciando teste do ErrorModal...');
  
  try {
    // Primeiro, fazer login para obter token
    console.log('🔐 Fazendo login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@sistema.com',
      password: 'admin123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Falha no login: ' + loginResponse.data.message);
    }
    
    const token = loginResponse.data.token;
    console.log('✅ Login realizado com sucesso');
    
    // Tentar excluir um produto com ID inválido para forçar erro 500
    console.log('🗑️ Tentando excluir produto com ID inválido...');
    
    try {
      const deleteResponse = await axios.delete(`${API_BASE_URL}/products/invalid-id-that-should-cause-error`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('⚠️ Inesperado: A exclusão não gerou erro');
      console.log('Response:', deleteResponse.data);
      
    } catch (deleteError) {
      console.log('\n📊 Resultado do teste:');
      console.log('Status do erro:', deleteError.response?.status);
      console.log('Mensagem:', deleteError.response?.data?.message || deleteError.message);
      
      if (deleteError.response?.status === 500) {
        console.log('✅ Erro 500 gerado com sucesso!');
        console.log('🎯 O ErrorModal deve ser exibido no frontend com:');
        console.log('   - Título: "Erro no Servidor"');
        console.log('   - Mensagem: Explicação sobre indisponibilidade temporária');
        console.log('   - Código: "500"');
        console.log('   - Botão de retry disponível');
        
        console.log('\n📝 Para verificar no navegador:');
        console.log('   1. Abra http://localhost:5173');
        console.log('   2. Vá para a página de Inventário');
        console.log('   3. Tente excluir um produto');
        console.log('   4. Verifique se o ErrorModal aparece com as informações corretas');
        
      } else if (deleteError.response?.status === 401) {
        console.log('🔒 Erro 401 (Autenticação) - Comportamento esperado');
        console.log('   O ErrorModal não deve aparecer para erros 401');
        
      } else if (deleteError.response?.status === 404) {
        console.log('🔍 Erro 404 (Não encontrado) - Comportamento esperado');
        console.log('   O ErrorModal não deve aparecer para erros 404');
        
      } else {
        console.log('❓ Erro inesperado:', deleteError.response?.status);
      }
    }
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n🚨 Servidor backend não está rodando!');
      console.log('   Execute: npm start no diretório /api');
    }
  }
}

// Executar o teste
testErrorModal().then(() => {
  console.log('\n🏁 Teste concluído');
}).catch(error => {
  console.error('💥 Erro fatal no teste:', error);
});