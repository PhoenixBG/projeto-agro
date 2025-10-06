/**
 * Script de teste para verificar a funcionalidade de exclusão de usuários
 * Este script testa se a exclusão está funcionando corretamente no backend
 */

import axios from 'axios';

// Configuração da API
const API_BASE_URL = 'http://localhost:5001/api';

// Função para fazer login e obter token
async function login() {
  try {
    console.log('🔐 Fazendo login...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    if (response.data.success) {
      console.log('✅ Login realizado com sucesso');
      return response.data.data.token;
    } else {
      throw new Error('Falha no login');
    }
  } catch (error) {
    console.error('❌ Erro no login:', error.response?.data || error.message);
    throw error;
  }
}

// Função para listar usuários
async function listarUsuarios(token) {
  try {
    console.log('📋 Listando usuários...');
    const response = await axios.get(`${API_BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      const usuarios = Array.isArray(response.data.data) ? response.data.data : [];
      console.log(`✅ Encontrados ${usuarios.length} usuários ativos`);
      console.log('🔧 DEBUG: Estrutura da resposta:', JSON.stringify(response.data, null, 2));
      
      // Mostrar apenas usuários que não são admin principal e preferencialmente funcionários
      const usuariosExcluiveis = usuarios.filter(u => 
        u.email !== 'admin@framboesas.com' && 
        (u.role === 'Funcionario' || u.email === 'teste@teste.com' || u.email === 'teste@email.com')
      );
      console.log('👥 Usuários que podem ser excluídos:');
      usuariosExcluiveis.forEach(u => {
        console.log(`   - ID: ${u.id}, Nome: ${u.name}, Email: ${u.email}, Status: ${u.isActive ? 'Ativo' : 'Inativo'}`);
      });
      
      return usuariosExcluiveis;
    } else {
      throw new Error('Falha ao listar usuários');
    }
  } catch (error) {
    console.error('❌ Erro ao listar usuários:', error.response?.data || error.message);
    throw error;
  }
}

// Função para excluir usuário
async function excluirUsuario(token, userId) {
  try {
    console.log(`🗑️ Excluindo usuário ${userId}...`);
    const response = await axios.delete(`${API_BASE_URL}/users/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      console.log('✅ Usuário excluído com sucesso');
      return true;
    } else {
      console.error('❌ Falha na exclusão:', response.data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Erro ao excluir usuário:', error.response?.data || error.message);
    return false;
  }
}

// Função principal de teste
async function testarExclusao() {
  try {
    console.log('🧪 === INICIANDO TESTE DE EXCLUSÃO DE USUÁRIOS ===\n');
    
    // 1. Fazer login
    const token = await login();
    console.log('');
    
    // 2. Listar usuários antes da exclusão
    console.log('📊 ANTES DA EXCLUSÃO:');
    const usuariosAntes = await listarUsuarios(token);
    console.log('');
    
    if (usuariosAntes.length === 0) {
      console.log('⚠️ Não há usuários disponíveis para exclusão (além do admin principal)');
      return;
    }
    
    // 3. Selecionar o primeiro usuário para exclusão
    const usuarioParaExcluir = usuariosAntes[0];
    console.log(`🎯 Selecionado para exclusão: ${usuarioParaExcluir.name} (${usuarioParaExcluir.email})`);
    console.log('');
    
    // 4. Excluir o usuário
    const exclusaoSucesso = await excluirUsuario(token, usuarioParaExcluir.id);
    console.log('');
    
    if (!exclusaoSucesso) {
      console.log('❌ Teste falhou: Não foi possível excluir o usuário');
      return;
    }
    
    // 5. Listar usuários após a exclusão
    console.log('📊 APÓS A EXCLUSÃO:');
    const usuariosDepois = await listarUsuarios(token);
    console.log('');
    
    // 6. Verificar se a exclusão foi efetiva
    const usuarioAindaExiste = usuariosDepois.find(u => u.id === usuarioParaExcluir.id);
    
    if (usuarioAindaExiste) {
      console.log('❌ TESTE FALHOU: O usuário ainda aparece na lista após exclusão!');
      console.log(`   Usuário: ${usuarioAindaExiste.name} (${usuarioAindaExiste.email})`);
      console.log(`   Status: ${usuarioAindaExiste.isActive ? 'Ativo' : 'Inativo'}`);
    } else {
      console.log('✅ TESTE PASSOU: O usuário foi removido da lista com sucesso!');
      console.log(`   Usuários antes: ${usuariosAntes.length}`);
      console.log(`   Usuários depois: ${usuariosDepois.length}`);
    }
    
    console.log('\n🏁 === TESTE CONCLUÍDO ===');
    
  } catch (error) {
    console.error('💥 Erro durante o teste:', error.message);
  }
}

// Executar o teste
testarExclusao();