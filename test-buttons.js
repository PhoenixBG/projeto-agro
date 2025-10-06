// Script de teste para verificar botões de editar e excluir
console.log('🧪 Iniciando teste dos botões...');

// Verificar se os botões existem
const editButtons = document.querySelectorAll('[data-testid="edit-product-btn"]');
const deleteButtons = document.querySelectorAll('[data-testid="delete-product-btn"]');

console.log('📝 Botões de editar encontrados:', editButtons.length);
console.log('🗑️ Botões de excluir encontrados:', deleteButtons.length);

// Testar se os botões são clicáveis
if (editButtons.length > 0) {
  console.log('✅ Botões de editar estão presentes');
  // Simular hover no primeiro botão
  editButtons[0].dispatchEvent(new MouseEvent('mouseenter'));
  console.log('🎯 Hover simulado no primeiro botão de editar');
} else {
  console.log('❌ Nenhum botão de editar encontrado');
}

if (deleteButtons.length > 0) {
  console.log('✅ Botões de excluir estão presentes');
  // Simular hover no primeiro botão
  deleteButtons[0].dispatchEvent(new MouseEvent('mouseenter'));
  console.log('🎯 Hover simulado no primeiro botão de excluir');
} else {
  console.log('❌ Nenhum botão de excluir encontrado');
}

// Verificar se a tabela de produtos está carregada
const productRows = document.querySelectorAll('table tbody tr');
console.log('📊 Linhas de produtos na tabela:', productRows.length);

console.log('🏁 Teste concluído!');