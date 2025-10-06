// Script para testar os botões de editar e excluir na página de inventário
console.log('🧪 Testando botões de ação na página de inventário...');

// Procurar pelos botões de editar e excluir
const editBtns = document.querySelectorAll('[data-testid="edit-product-btn"]');
const deleteBtns = document.querySelectorAll('[data-testid="delete-product-btn"]');

console.log('✅ Botões de editar encontrados:', editBtns.length);
console.log('✅ Botões de excluir encontrados:', deleteBtns.length);

// Testar se há produtos na tabela
const tableRows = document.querySelectorAll('table tbody tr');
console.log('📊 Linhas da tabela encontradas:', tableRows.length);

// Se há botões de editar, testar o primeiro
if (editBtns.length > 0) {
  console.log('🔧 Testando clique no primeiro botão de editar...');
  editBtns[0].click();
  
  // Verificar se o modal abriu após um pequeno delay
  setTimeout(() => {
    const modal = document.querySelector('[role="dialog"]') || document.querySelector('.modal');
    console.log('📋 Modal de edição aberto?', !!modal);
    
    if (modal) {
      console.log('✅ Modal de edição funcionando corretamente!');
      // Fechar o modal clicando no botão de cancelar ou ESC
      const cancelBtn = modal.querySelector('button[type="button"]');
      if (cancelBtn) {
        cancelBtn.click();
        console.log('🔄 Modal fechado');
      }
    } else {
      console.log('❌ Modal de edição não abriu');
    }
  }, 1000);
} else {
  console.log('❌ Nenhum botão de editar encontrado');
}

// Verificar se há dados de produtos carregados
const productCells = document.querySelectorAll('table tbody td');
console.log('📦 Células de dados encontradas:', productCells.length);

if (productCells.length === 0) {
  console.log('⚠️ Nenhum produto carregado na tabela');
} else {
  console.log('✅ Produtos carregados na tabela');
}

console.log('🏁 Teste de botões concluído!');