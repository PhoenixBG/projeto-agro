// Script para testar os selects da página de Produção
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: null,
    args: ['--start-maximized']
  });
  
  const page = await browser.newPage();
  
  // Capturar logs do console
  const consoleMessages = [];
  page.on('console', msg => {
    const message = `${msg.type()}: ${msg.text()}`;
    consoleMessages.push(message);
    console.log('🖥️ Console:', message);
  });
  
  // Capturar erros
  page.on('pageerror', error => {
    console.error('❌ Erro na página:', error.message);
  });
  
  try {
    console.log('🚀 Navegando para a aplicação...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    
    // Aguardar um pouco para o carregamento inicial
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('🔍 Navegando diretamente para a página de Produção...');
    
    // Navegar diretamente para a página de produção
    await page.goto('http://localhost:5173/production', { waitUntil: 'networkidle0' });
    
    // Aguardar carregamento da página
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    console.log('🔍 Procurando botão "Nova Produção"...');
    
    // Procurar e clicar no botão "Nova Produção" usando XPath
    const newProductionButton = await page.$x('//button[contains(text(), "Nova Produção") or contains(text(), "Adicionar")]');
    
    if (newProductionButton.length > 0) {
      console.log('✅ Botão "Nova Produção" encontrado, clicando...');
      await newProductionButton[0].click();
      
      // Aguardar modal abrir
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('🔍 Verificando selects no modal...');
      
      // Verificar select de produtos
      const productSelect = await page.$('select[name="productId"]');
      if (productSelect) {
        const productOptions = await page.$$eval('select[name="productId"] option', options => 
          options.map(option => ({ value: option.value, text: option.textContent }))
        );
        console.log('📦 Opções do select de produtos:', productOptions);
      } else {
        console.log('❌ Select de produtos não encontrado');
      }
      
      // Verificar select de funcionários
      const userSelect = await page.$('select[name="harvestedBy"]');
      if (userSelect) {
        const userOptions = await page.$$eval('select[name="harvestedBy"] option', options => 
          options.map(option => ({ value: option.value, text: option.textContent }))
        );
        console.log('👥 Opções do select de funcionários:', userOptions);
      } else {
        console.log('❌ Select de funcionários não encontrado');
      }
      
    } else {
      console.log('❌ Botão "Nova Produção" não encontrado');
    }
    
    // Aguardar mais um pouco para capturar todos os logs
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('\n📊 Resumo dos logs capturados:');
    const productionLogs = consoleMessages.filter(msg => msg.includes('Production.tsx'));
    productionLogs.forEach(log => console.log('  ', log));
    
    console.log('\n✅ Teste concluído! Verifique os logs acima.');
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  }
  
  // Manter o navegador aberto por 30 segundos para inspeção manual
  console.log('🔍 Mantendo navegador aberto por 30 segundos para inspeção manual...');
  await new Promise(resolve => setTimeout(resolve, 30000));
  
  await browser.close();
})();