/**
 * Teste simples para verificar se a página de relatórios carrega após login
 * Navega diretamente para /reports após fazer login
 */

import puppeteer from 'puppeteer';

async function testReportsPage() {
  let browser;
  
  try {
    console.log('🚀 Testando página de relatórios...');
    
    browser = await puppeteer.launch({ 
      headless: false,
      defaultViewport: { width: 1280, height: 720 }
    });
    
    const page = await browser.newPage();
    
    // Interceptar erros específicos de relatórios
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('Error loading report data') || text.includes('erro') || text.includes('Error')) {
        console.log('🔍 Mensagem relevante:', text);
      }
    });
    
    // Fazer login
    console.log('🌐 Fazendo login...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    await page.type('input[type="email"]', 'admin@framboesas.com');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    
    // Aguardar login
    await new Promise(resolve => setTimeout(resolve, 3000));
    console.log('✅ Login realizado');
    
    // Navegar diretamente para relatórios
    console.log('📊 Navegando para /reports...');
    await page.goto('http://localhost:5173/reports', { waitUntil: 'networkidle0' });
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    console.log('📍 URL atual:', page.url());
    
    // Verificar se há elementos de relatório na página
    const reportElements = await page.$$('[class*="report"], [class*="chart"], [class*="dashboard"]');
    console.log(`📈 Elementos de relatório encontrados: ${reportElements.length}`);
    
    // Verificar se há mensagens de erro visíveis
    const errorElements = await page.$$eval(
      '[class*="error"], [class*="Error"], .error, .Error',
      elements => elements.map(el => el.textContent?.trim()).filter(text => text)
    );
    
    if (errorElements.length > 0) {
      console.log('❌ Erros encontrados na página:');
      errorElements.forEach(error => console.log('   -', error));
    } else {
      console.log('✅ Nenhum erro visível na página');
    }
    
    // Verificar se há dados carregando
    const loadingElements = await page.$$('[class*="loading"], [class*="Loading"], .loading, .Loading');
    console.log(`⏳ Elementos de carregamento: ${loadingElements.length}`);
    
    // Aguardar mais um pouco para ver se os dados carregam
    console.log('⏳ Aguardando carregamento final...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Verificar novamente após aguardar
    const finalErrorElements = await page.$$eval(
      '[class*="error"], [class*="Error"], .error, .Error',
      elements => elements.map(el => el.textContent?.trim()).filter(text => text)
    );
    
    if (finalErrorElements.length > 0) {
      console.log('❌ Erros finais encontrados:');
      finalErrorElements.forEach(error => console.log('   -', error));
    } else {
      console.log('✅ Página de relatórios carregou sem erros visíveis');
    }
    
    console.log('🔍 Teste concluído - mantendo navegador aberto por 10 segundos...');
    await new Promise(resolve => setTimeout(resolve, 10000));
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
  } finally {
    if (browser) {
      await browser.close();
      console.log('🔌 Navegador fechado');
    }
  }
}

// Executar teste
testReportsPage();