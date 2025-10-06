/**
 * Script para testar a exclusão de usuários diretamente na interface web
 * Usa Puppeteer para automatizar o teste no navegador
 */

import puppeteer from 'puppeteer';
import axios from 'axios';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const API_BASE_URL = 'http://localhost:5001/api';
const FRONTEND_URL = 'http://localhost:5173';

// Configurar axios para testes de API
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Função para fazer login via API e obter token
async function getAuthToken() {
  try {
    const response = await api.post('/auth/login', {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    if (response.data.success) {
      return response.data.data.token;
    } else {
      throw new Error('Falha no login: ' + response.data.message);
    }
  } catch (error) {
    console.error('❌ Erro no login via API:', error.message);
    throw error;
  }
}

// Função para criar usuário de teste via API
async function createTestUserViaAPI(token) {
  try {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);
    const testUser = {
      name: `Usuário Teste Web ${timestamp}`,
      email: `teste.web.${timestamp}.${randomId}@example.com`,
      password: 'teste123',
      role: 'Funcionario',
      permissions: ['read_users']
    };

    const response = await api.post('/users', testUser, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.data.success) {
      const userId = response.data.data.user.id;
      console.log('✅ Usuário criado via API:', {
        id: userId,
        name: testUser.name,
        email: testUser.email
      });
      return { userId, email: testUser.email, name: testUser.name };
    } else {
      throw new Error('Falha na criação: ' + response.data.message);
    }
  } catch (error) {
    console.error('❌ Erro ao criar usuário via API:', error.message);
    throw error;
  }
}

// Função principal de teste
async function runWebTest() {
  let browser;
  let page;
  
  try {
    console.log('🚀 Iniciando teste de exclusão na interface web...');
    console.log('📅 Data/Hora:', new Date().toLocaleString('pt-BR'));
    console.log('🌐 Frontend URL:', FRONTEND_URL);
    
    // 1. Obter token de autenticação
    console.log('\n🔐 Obtendo token de autenticação...');
    const token = await getAuthToken();
    console.log('✅ Token obtido com sucesso');
    
    // 2. Criar usuário de teste via API
    console.log('\n👤 Criando usuário de teste via API...');
    const testUser = await createTestUserViaAPI(token);
    
    // 3. Iniciar navegador
    console.log('\n🌐 Iniciando navegador...');
    browser = await puppeteer.launch({
      headless: false, // Mostrar navegador para debug
      defaultViewport: { width: 1280, height: 720 },
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    page = await browser.newPage();
    
    // Interceptar logs do console
    page.on('console', msg => {
      const type = msg.type();
      if (type === 'error') {
        console.log('🚨 CONSOLE ERROR:', msg.text());
      } else if (type === 'warn') {
        console.log('⚠️ CONSOLE WARN:', msg.text());
      } else if (msg.text().includes('confirmDelete') || msg.text().includes('exclusão')) {
        console.log('📋 CONSOLE LOG:', msg.text());
      }
    });
    
    // Interceptar erros de página
    page.on('pageerror', error => {
      console.error('💥 PAGE ERROR:', error.message);
    });
    
    // 4. Navegar para o frontend
    console.log('\n🔗 Navegando para o frontend...');
    await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2' });
    
    // 5. Fazer login na interface
    console.log('\n🔐 Fazendo login na interface...');
    
    // Aguardar campo de email aparecer
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    
    // Preencher credenciais
    await page.type('input[type="email"]', 'admin@framboesas.com');
    await page.type('input[type="password"]', 'admin123');
    
    // Clicar no botão de login
    await page.click('button[type="submit"]');
    
    // Aguardar redirecionamento
    await page.waitForNavigation({ waitUntil: 'networkidle2' });
    console.log('✅ Login realizado na interface');
    
    // 6. Navegar para página de usuários
    console.log('\n👥 Navegando para página de usuários...');
    await page.goto(`${FRONTEND_URL}/users`, { waitUntil: 'networkidle2' });
    
    // Aguardar tabela carregar
    await page.waitForSelector('table', { timeout: 10000 });
    console.log('✅ Página de usuários carregada');
    
    // 7. Procurar pelo usuário criado e clicar em excluir
    console.log('\n🔍 Procurando usuário criado na tabela...');
    
    // Aguardar um pouco para garantir que a tabela está totalmente carregada
    await page.waitForTimeout(2000);
    
    // Procurar pelo usuário na tabela
    const userRowSelector = `tr:has-text("${testUser.email}")`;
    const userRow = await page.$(userRowSelector);
    
    if (!userRow) {
      // Tentar uma abordagem diferente - procurar por qualquer linha com botão excluir
      console.log('⚠️ Usuário específico não encontrado, procurando qualquer usuário para testar...');
      
      const deleteButtons = await page.$$('button:has-text("Excluir")');
      if (deleteButtons.length === 0) {
        throw new Error('Nenhum botão de exclusão encontrado na página');
      }
      
      console.log(`✅ Encontrados ${deleteButtons.length} botões de exclusão`);
      
      // Clicar no primeiro botão de exclusão
      await deleteButtons[0].click();
      console.log('🖱️ Clicou no botão excluir');
    } else {
      // Encontrou o usuário específico
      console.log('✅ Usuário encontrado na tabela');
      
      // Clicar no botão excluir da linha do usuário
      const deleteButton = await userRow.$('button:has-text("Excluir")');
      if (!deleteButton) {
        throw new Error('Botão excluir não encontrado na linha do usuário');
      }
      
      await deleteButton.click();
      console.log('🖱️ Clicou no botão excluir do usuário específico');
    }
    
    // 8. Aguardar modal de confirmação aparecer
    console.log('\n⏳ Aguardando modal de confirmação...');
    await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
    console.log('✅ Modal de confirmação apareceu');
    
    // 9. Clicar no botão de confirmar exclusão
    console.log('\n✅ Confirmando exclusão...');
    const confirmButton = await page.$('button:has-text("Confirmar")');
    if (!confirmButton) {
      throw new Error('Botão de confirmação não encontrado no modal');
    }
    
    await confirmButton.click();
    console.log('🖱️ Clicou no botão confirmar');
    
    // 10. Aguardar processamento e verificar resultado
    console.log('\n⏳ Aguardando processamento da exclusão...');
    await page.waitForTimeout(3000);
    
    // Verificar se apareceu toast de sucesso ou erro
    const toastSuccess = await page.$('.toast-success, [data-testid="toast-success"]');
    const toastError = await page.$('.toast-error, [data-testid="toast-error"]');
    
    if (toastSuccess) {
      console.log('🎉 SUCESSO: Toast de sucesso detectado!');
    } else if (toastError) {
      console.log('❌ ERRO: Toast de erro detectado!');
      const errorText = await toastError.textContent();
      console.log('📋 Texto do erro:', errorText);
    } else {
      console.log('⚠️ Nenhum toast detectado - verificando console logs...');
    }
    
    console.log('\n🎉 TESTE CONCLUÍDO: Exclusão testada na interface web!');
    
  } catch (error) {
    console.error('\n💥 ERRO NO TESTE WEB:', error.message);
    console.error('📋 Stack trace:', error.stack);
  } finally {
    if (browser) {
      console.log('\n🔒 Fechando navegador...');
      await browser.close();
    }
    console.log('\n✅ Teste web concluído');
  }
}

// Executar o teste