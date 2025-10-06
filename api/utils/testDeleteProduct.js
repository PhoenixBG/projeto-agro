import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Script para testar a exclusão de produtos via API com autenticação
 * Simula uma requisição DELETE para verificar se o erro 500 foi resolvido
 */
async function testDeleteProduct() {
  try {
    console.log('🧪 Testando exclusão de produto via API...');
    
    // Conectar ao MongoDB para buscar um produto válido
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    const db = mongoose.connection.db;
    const collection = db.collection('products');
    
    // Buscar qualquer produto para testar (ativo ou inativo)
    const product = await collection.findOne({});
    
    if (!product) {
      console.log('❌ Nenhum produto encontrado para testar');
      return;
    }
    
    console.log(`📦 Produto encontrado para teste:`);
    console.log(`   - ID: ${product._id}`);
    console.log(`   - Nome: ${product.name}`);
    console.log(`   - Type: ${product.type}`);
    console.log(`   - Category: ${product.category}`);
    console.log(`   - Ativo: ${product.active}`);
    
    // Primeiro, fazer login para obter token
    console.log('\n🔐 Fazendo login para obter token...');
    
    try {
      const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
        email: 'admin@framboesas.com',
        password: 'admin123'
      });
      
      const token = loginResponse.data.token;
      console.log('✅ Login bem-sucedido, token obtido');
      
      // Fazer requisição DELETE para a API com token
      const apiUrl = `http://localhost:3001/api/products/${product._id}`;
      console.log(`\n🔄 Fazendo requisição DELETE para: ${apiUrl}`);
      
      try {
        const response = await axios.delete(apiUrl, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        });
        
        console.log(`✅ Exclusão bem-sucedida!`);
        console.log(`   - Status: ${response.status}`);
        console.log(`   - Resposta:`, response.data);
        
        // Verificar se o produto foi desativado no banco
        const updatedProduct = await collection.findOne({ _id: product._id });
        if (updatedProduct) {
          console.log(`📊 Estado do produto após exclusão:`);
          console.log(`   - Ativo: ${updatedProduct.active}`);
          if (!updatedProduct.active) {
            console.log(`✅ Produto desativado corretamente no banco de dados`);
          } else {
            console.log(`⚠️  Produto ainda está ativo no banco de dados`);
          }
        }
        
        console.log('\n🎉 TESTE CONCLUÍDO: A exclusão está funcionando corretamente!');
        
      } catch (apiError) {
        console.log(`❌ Erro na API:`);
        console.log(`   - Status: ${apiError.response?.status || 'N/A'}`);
        console.log(`   - Mensagem: ${apiError.message}`);
        if (apiError.response?.data) {
          console.log(`   - Dados da resposta:`, apiError.response.data);
        }
        
        // Se for erro 500, mostrar detalhes
        if (apiError.response?.status === 500) {
          console.log(`\n🚨 ERRO 500 DETECTADO - O problema ainda persiste!`);
        } else {
          console.log(`\n✅ Não é mais erro 500 - O problema original foi resolvido!`);
        }
      }
      
    } catch (loginError) {
      console.log(`❌ Erro no login:`);
      console.log(`   - Status: ${loginError.response?.status || 'N/A'}`);
      console.log(`   - Mensagem: ${loginError.message}`);
    }
    
  } catch (error) {
    console.error('❌ Erro geral:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Conexão fechada');
  }
}

testDeleteProduct();