// Script para testar login e navegação automática
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();
  
  // Capturar erros do console
  const consoleMessages = [];
  page.on('console', msg => {
    consoleMessages.push(`${msg.type()}: ${msg.text()}`);
  });
  
  page.on('pageerror', error => {
    console.log('❌ Erro na página:', error.message);
  });
  
  try {
    // Navegar para a página de login
    await page.goto('http://localhost:5173/login');
    await page.waitForSelector('input[type="email"]');
    
    // Preencher credenciais
    await page.type('input[type="email"]', 'admin@framboesas.com');
    await page.type('input[type="password"]', 'admin123');
    
    // Fazer login
    console.log('Fazendo login...');
    await page.click('button[type="submit"]');
    
    // Aguardar redirecionamento ou resposta
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Verificar URL atual
    const currentUrl = page.url();
    console.log('URL atual após login:', currentUrl);
    
    // Verificar se há token no localStorage
    const token = await page.evaluate(() => localStorage.getItem('authToken'));
    console.log('Token no localStorage:', token ? 'Presente' : 'Ausente');
    
    // Verificar dados do usuário
    const userData = await page.evaluate(() => localStorage.getItem('userData'));
    console.log('Dados do usuário:', userData ? 'Presentes' : 'Ausentes');
    
    // Navegar para página de usuários
    await page.goto('http://localhost:5173/users');
    
    // Aguardar a página carregar completamente
    await new Promise(resolve => setTimeout(resolve, 8000));
    
    // Aguardar especificamente pelo carregamento do React
    try {
      await page.waitForSelector('[data-testid="users-page"], .users-container, h1', { timeout: 10000 });
      console.log('✅ Página React carregada');
    } catch (e) {
      console.log('⚠️ Timeout aguardando elementos React');
    }
    
    // Capturar o conteúdo da página
    const pageContent = await page.content();
    console.log('Conteúdo da página Users:', pageContent.substring(0, 1000));
    
    // Verificar se há mensagem de "Nenhum dado encontrado"
    const noDataMessage = await page.$('text=Nenhum dado encontrado');
    if (noDataMessage) {
      console.log('❌ Encontrada mensagem "Nenhum dado encontrado"');
    }
    
    // Verificar se há tabela
    const table = await page.$('table');
    if (table) {
      console.log('✅ Tabela encontrada');
      const tableRows = await page.$$('tbody tr');
      console.log(`Encontradas ${tableRows.length} linhas na tabela de usuários`);
    } else {
      console.log('❌ Tabela não encontrada');
    }
    
    // Exibir mensagens do console capturadas
    console.log('\n📋 Mensagens do console:');
    consoleMessages.forEach(msg => console.log(msg));
    
    // Verificar se há erros específicos
    const errors = consoleMessages.filter(msg => msg.includes('error') || msg.includes('Error'));
    if (errors.length > 0) {
      console.log('\n❌ Erros encontrados:');
      errors.forEach(error => console.log(error));
    }
    
    // Aguardar um pouco para ver o resultado
    await new Promise(resolve => setTimeout(resolve, 5000));
    
  } catch (error) {
    console.error('Erro no teste:', error);
  } finally {
    await browser.close();
  }
})();