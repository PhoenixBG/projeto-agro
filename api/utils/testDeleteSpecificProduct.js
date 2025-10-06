import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';
import User from '../models/User.js';
import Product from '../models/Product.js';

// Configurar dotenv
dotenv.config();

/**
 * Script para testar a exclusão de um produto específico via API
 * Este script:
 * 1. Conecta ao MongoDB
 * 2. Verifica se o usuário admin existe
 * 3. Faz login via API para obter token
 * 4. Tenta excluir o produto de teste específico
 * 5. Verifica se a exclusão foi bem-sucedida
 */
async function testDeleteSpecificProduct() {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');

    // ID do produto de teste criado
    const testProductId = '68d44855670f179fdd63f39c';

    // Verificar se o produto existe
    const product = await Product.findById(testProductId);
    if (!product) {
      console.log('❌ Produto de teste não encontrado');
      return;
    }

    console.log('📦 Produto encontrado:', {
      id: product._id,
      name: product.name,
      type: product.type,
      category: product.category,
      isActive: product.isActive
    });

    // Verificar se usuário admin existe
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('❌ Usuário admin não encontrado');
      return;
    }

    console.log('👤 Usuário admin encontrado:', adminUser.email);

    // Fazer login via API
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@sistema.com',
      password: 'admin123'
    });

    console.log('🔐 Login realizado com sucesso');
    const token = loginResponse.data.token;

    // Tentar excluir o produto específico
    console.log(`🗑️ Tentando excluir produto ${testProductId}...`);
    
    const deleteResponse = await axios.delete(
      `http://localhost:3001/api/products/${testProductId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Produto excluído com sucesso!');
    console.log('📋 Resposta da API:', deleteResponse.data);

    // Verificar se o produto foi marcado como inativo
    const updatedProduct = await Product.findById(testProductId);
    if (updatedProduct) {
      console.log('📦 Status do produto após exclusão:', {
        id: updatedProduct._id,
        name: updatedProduct.name,
        isActive: updatedProduct.isActive,
        deletedAt: updatedProduct.deletedAt
      });
    } else {
      console.log('❌ Produto não encontrado após exclusão');
    }

  } catch (error) {
    console.log('💥 Erro durante teste de exclusão:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      stack: error.stack
    });
  } finally {
    // Fechar conexão
    await mongoose.connection.close();
    console.log('🔌 Conexão fechada');
  }
}

// Executar o teste
testDeleteSpecificProduct();