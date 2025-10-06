// Script para testar navegação e carregamento de produtos na página de inventário
console.log('🧪 Teste: Navegando para página de inventário...');
window.location.href = 'http://localhost:5173/inventory';

// Aguardar um pouco e verificar se os logs de carregamento aparecem
setTimeout(() => {
  console.log('🔍 Teste: Verificando se a página de inventário carregou...');
  console.log('📍 Teste: URL atual:', window.location.href);
  console.log('📄 Teste: Título da página:', document.title);
}, 2000);