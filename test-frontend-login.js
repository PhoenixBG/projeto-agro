/**
 * Script para testar o login no frontend e verificar se os relatórios carregam
 * Testa a integração completa frontend-backend após a migração dos dados
 */

import puppeteer from 'puppeteer';

async function testFrontendLogin() {
  let browser;
  
  try {
    console.log('🚀 Iniciando teste de login no frontend...');
    
    // Iniciar navegador
    browser = await puppeteer.launch({ 
      headless: false, // Mostrar navegador para debug
      defaultViewport: { width: 1280, height: 720 }
    });
    
    const page = await browser.newPage();
    
    // Interceptar logs do console
    page.on('console', msg => {
      const type = msg.type();
      if (type === 'error') {
        console.log('❌ Console Error:', msg.text());
      } else if (type === 'warn') {
        console.log('⚠️ Console Warning:', msg.text());
      } else if (msg.text().includes('Error loading report data')) {
        console.log('🔍 Erro encontrado:', msg.text());
      }
    });
    
    // Navegar para a aplicação
    console.log('🌐 Navegando para http://localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    
    // Aguardar a página carregar
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Verificar se está na página de login
    const isLoginPage = await page.$('input[type="email"]');
    if (!isLoginPage) {
      console.log('❌ Página de login não encontrada');
      return;
    }
    
    console.log('✅ Página de login carregada');
    
    // Fazer login
    console.log('🔐 Fazendo login com admin@framboesas.com...');
    await page.type('input[type="email"]', 'admin@framboesas.com');
    await page.type('input[type="password"]', 'admin123');
    
    // Clicar no botão de login
    await page.click('button[type="submit"]');
    
    // Aguardar redirecionamento
    console.log('⏳ Aguardando login...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Verificar se o login foi bem-sucedido
    const currentUrl = page.url();
    console.log('📍 URL atual:', currentUrl);
    
    if (currentUrl.includes('/dashboard') || currentUrl.includes('/home')) {
      console.log('✅ Login realizado com sucesso!');
      
      // Navegar para a página de relatórios
      console.log('📊 Navegando para a página de relatórios...');
      
      // Procurar link de relatórios no menu
      const reportsLink = await page.$('a[href*="reports"], a[href*="relatorios"]');
      if (reportsLink) {
        await reportsLink.click();
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        console.log('📈 Página de relatórios carregada');
        console.log('📍 URL dos relatórios:', page.url());
        
        // Verificar se há erros na página
        const errorElements = await page.$$('[class*="error"], [class*="Error"]');
        if (errorElements.length > 0) {
          console.log('❌ Erros encontrados na página de relatórios');
          for (const element of errorElements) {
            const text = await element.textContent();
            console.log('   -', text);
          }
        } else {
          console.log('✅ Nenhum erro visível na página de relatórios');
        }
        
        // Aguardar um pouco mais para ver se os dados carregam
        console.log('⏳ Aguardando carregamento dos dados...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        
      } else {
        console.log('⚠️ Link de relatórios não encontrado no menu');
        
        // Tentar navegar diretamente
        console.log('🔄 Tentando navegar diretamente para /reports...');
        await page.goto('http://localhost:5173/reports', { waitUntil: 'networkidle0' });
        await new Promise(resolve => setTimeout(resolve, 3000));
        console.log('📍 URL após navegação direta:', page.url());
      }
      
    } else {
      console.log('❌ Login falhou - ainda na página de login');
      
      // Verificar se há mensagens de erro
      const errorMessages = await page.$$eval('[class*="error"], [class*="Error"]', 
        elements => elements.map(el => el.textContent)
      );
      
      if (errorMessages.length > 0) {
        console.log('📋 Mensagens de erro encontradas:');
        errorMessages.forEach(msg => console.log('   -', msg));
      }
    }
    
    // Manter navegador aberto por um tempo para inspeção manual
    console.log('🔍 Mantendo navegador aberto por 10 segundos para inspeção...');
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
testFrontendLogin();