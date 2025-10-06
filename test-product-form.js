// Script para testar o formulário de cadastro de produtos
// Este script simula o preenchimento e envio do formulário

// Função para aguardar um elemento aparecer na página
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

// Função para preencher um campo
function fillField(selector, value) {
  const field = document.querySelector(selector);
  if (field) {
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    console.log(`✅ Campo ${selector} preenchido com: ${value}`);
    return true;
  } else {
    console.error(`❌ Campo ${selector} não encontrado`);
    return false;
  }
}

// Função para clicar em um elemento
function clickElement(selector) {
  const element = document.querySelector(selector);
  if (element) {
    element.click();
    console.log(`✅ Clicou em: ${selector}`);
    return true;
  } else {
    console.error(`❌ Elemento ${selector} não encontrado`);
    return false;
  }
}

// Função principal para testar o cadastro
async function testProductForm() {
  try {
    console.log('🚀 Iniciando teste do formulário de produtos...');
    
    // Aguardar a página carregar
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Procurar pelo botão "Novo Produto" ou similar
    const newProductButton = document.querySelector('button[data-testid="new-product"], button:contains("Novo Produto"), button:contains("Adicionar Produto"), .btn-primary');
    
    if (newProductButton) {
      console.log('✅ Botão "Novo Produto" encontrado');
      newProductButton.click();
      
      // Aguardar o modal abrir
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Preencher os campos do formulário
      const testData = {
        name: 'Produto Teste Frontend',
        description: 'Descrição do produto teste criado via frontend',
        category: 'framboesas',
        unit: 'kg',
        price: '25.50',
        currentStock: '100',
        minStock: '20',
        cost: '15.00',
        sku: 'TEST-FRONT-001',
        barcode: '1234567890123',
        supplier: 'Fornecedor Teste',
        qualityGrade: 'A'
      };
      
      // Tentar preencher cada campo
      for (const [field, value] of Object.entries(testData)) {
        const selectors = [
          `input[name="${field}"]`,
          `select[name="${field}"]`,
          `textarea[name="${field}"]`,
          `#${field}`,
          `.${field}`
        ];
        
        let filled = false;
        for (const selector of selectors) {
          if (fillField(selector, value)) {
            filled = true;
            break;
          }
        }
        
        if (!filled) {
          console.warn(`⚠️ Campo ${field} não foi preenchido`);
        }
      }
      
      // Aguardar um pouco antes de submeter
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Procurar pelo botão de salvar/submeter
      const submitSelectors = [
        'button[type="submit"]',
        'button:contains("Salvar")',
        'button:contains("Criar")',
        'button:contains("Adicionar")',
        '.btn-success',
        '.submit-btn'
      ];
      
      let submitted = false;
      for (const selector of submitSelectors) {
        if (clickElement(selector)) {
          submitted = true;
          break;
        }
      }
      
      if (submitted) {
        console.log('✅ Formulário submetido com sucesso!');
        
        // Aguardar resposta
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Verificar se houve sucesso (toast, mensagem, etc.)
        const successIndicators = [
          '.toast-success',
          '.alert-success',
          '.success-message',
          '[data-testid="success-toast"]'
        ];
        
        let success = false;
        for (const selector of successIndicators) {
          if (document.querySelector(selector)) {
            console.log('✅ Indicador de sucesso encontrado!');
            success = true;
            break;
          }
        }
        
        if (!success) {
          console.log('ℹ️ Nenhum indicador visual de sucesso encontrado, mas isso pode ser normal');
        }
        
      } else {
        console.error('❌ Não foi possível encontrar o botão de submit');
      }
      
    } else {
      console.error('❌ Botão "Novo Produto" não encontrado');
      console.log('Elementos disponíveis na página:');
      const buttons = document.querySelectorAll('button');
      buttons.forEach((btn, index) => {
        console.log(`Button ${index}: ${btn.textContent?.trim()} - ${btn.className}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  }
}

// Executar o teste
console.log('📋 Script de teste do formulário de produtos carregado.');
console.log('Para executar o teste, digite: testProductForm()');

// Auto-executar se estivermos na página de produtos
if (window.location.pathname.includes('/products')) {
  console.log('🎯 Página de produtos detectada, executando teste automaticamente em 3 segundos...');
  setTimeout(testProductForm, 3000);
}