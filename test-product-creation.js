// Script para testar criação de produto
console.log('🧪 Iniciando teste de criação de produto');

// Função para aguardar elemento aparecer
function waitForElement(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const element = document.querySelector(selector);
    if (element) {
      resolve(element);
      return;
    }
    
    const observer = new MutationObserver(() => {
      const element = document.querySelector(selector);
      if (element) {
        observer.disconnect();
        resolve(element);
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Elemento ${selector} não encontrado em ${timeout}ms`));
    }, timeout);
  });
}

// Função para preencher campo
function fillField(selector, value) {
  const field = document.querySelector(selector);
  if (field) {
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    console.log(`✅ Campo ${selector} preenchido com: ${value}`);
    return true;
  }
  console.log(`❌ Campo ${selector} não encontrado`);
  return false;
}

// Função principal de teste
async function testProductCreation() {
  try {
    console.log('🔍 Procurando botão de adicionar produto...');
    
    // Procurar botão de adicionar
    const addButton = document.querySelector('[data-testid="add-product-btn"]') || 
                     document.querySelector('button:contains("Adicionar")') ||
                     document.querySelector('button:contains("Novo")');
    
    if (!addButton) {
      console.log('❌ Botão de adicionar não encontrado');
      return;
    }
    
    console.log('✅ Botão encontrado, clicando...');
    addButton.click();
    
    // Aguardar modal aparecer
    console.log('⏳ Aguardando modal aparecer...');
    await waitForElement('form', 3000);
    
    console.log('✅ Modal aberto, preenchendo formulário...');
    
    // Dados de teste
    const testProduct = {
      name: 'Framboesa Teste ' + Date.now(),
      description: 'Produto de teste criado automaticamente',
      category: 'framboesas',
      type: 'framboesa',
      unit: 'kg',
      price: '25.50',
      currentStock: '100',
      minStock: '10',
      cost: '15.00',
      supplier: 'Teste Supplier',
      sku: 'TEST-' + Date.now(),
      barcode: '123456789' + Date.now().toString().slice(-3),
      qualityGrade: 'A',
      storageConditions: 'Refrigerado 2-4°C',
      notes: 'Produto de teste'
    };
    
    // Preencher campos
    fillField('input[name="name"]', testProduct.name);
    fillField('textarea[name="description"]', testProduct.description);
    fillField('select[name="category"]', testProduct.category);
    fillField('select[name="type"]', testProduct.type);
    fillField('select[name="unit"]', testProduct.unit);
    fillField('input[name="price"]', testProduct.price);
    fillField('input[name="currentStock"]', testProduct.currentStock);
    fillField('input[name="minStock"]', testProduct.minStock);
    fillField('input[name="cost"]', testProduct.cost);
    fillField('input[name="supplier"]', testProduct.supplier);
    fillField('input[name="sku"]', testProduct.sku);
    fillField('input[name="barcode"]', testProduct.barcode);
    fillField('select[name="qualityGrade"]', testProduct.qualityGrade);
    fillField('input[name="storageConditions"]', testProduct.storageConditions);
    fillField('textarea[name="notes"]', testProduct.notes);
    
    // Marcar como orgânico
    const organicCheckbox = document.querySelector('input[name="organicCertified"]');
    if (organicCheckbox && !organicCheckbox.checked) {
      organicCheckbox.click();
      console.log('✅ Checkbox orgânico marcado');
    }
    
    console.log('📝 Formulário preenchido, aguardando 2 segundos...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Procurar botão de salvar
    const saveButton = document.querySelector('button[type="submit"]') ||
                      document.querySelector('button:contains("Salvar")') ||
                      document.querySelector('button:contains("Criar")');
    
    if (!saveButton) {
      console.log('❌ Botão de salvar não encontrado');
      return;
    }
    
    console.log('💾 Enviando formulário...');
    saveButton.click();
    
    console.log('✅ Teste de criação de produto concluído!');
    console.log('📊 Dados enviados:', testProduct);
    
  } catch (error) {
    console.error('❌ Erro no teste:', error);
  }
}

// Executar teste
testProductCreation();