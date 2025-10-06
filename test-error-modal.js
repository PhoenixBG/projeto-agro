/**
 * Script de teste para verificar o ErrorModal
 * Este script simula uma requisição DELETE que resultará em erro 500
 */

const testErrorModal = async () => {
  try {
    console.log('🧪 Testando ErrorModal com erro 500...');
    
    // Simular uma requisição que vai gerar erro 500
    const response = await fetch('http://localhost:3001/api/products/test-id', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer fake-token' // Token fake para teste
      }
    });
    
    console.log('Status:', response.status);
    const data = await response.json();
    console.log('Response:', data);
    
  } catch (error) {
    console.error('Erro capturado:', error);
  }
};

// Executar o teste quando a página carregar
if (typeof window !== 'undefined') {
  window.testErrorModal = testErrorModal;
  console.log('✅ Função testErrorModal disponível no console');
  console.log('💡 Execute: testErrorModal() para testar o erro 500');
}

export default testErrorModal;