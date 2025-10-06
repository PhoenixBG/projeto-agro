/**
 * Script para criar um produto de teste com valores válidos
 * para testar a exclusão sem problemas de enum
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

dotenv.config();

async function createTestProduct() {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');

    // Criar produto de teste com valores válidos
    const testProduct = new Product({
      name: 'Produto Teste Exclusão',
      description: 'Produto criado especificamente para testar exclusão',
      type: 'outros', // Valor válido do enum
      category: 'insumos', // Valor válido do enum
      currentStock: 10,
      minStock: 5,
      maxStock: 100,
      unit: 'unidade',
      price: 25.50,
      cost: 15.00,
      isActive: true
    });

    const savedProduct = await testProduct.save();
    
    console.log('✅ Produto de teste criado com sucesso!');
    console.log('📦 Dados do produto:', {
      id: savedProduct._id,
      name: savedProduct.name,
      type: savedProduct.type,
      category: savedProduct.category,
      isActive: savedProduct.isActive
    });

    console.log('🎯 Use este ID para testar exclusão:', savedProduct._id);

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão fechada');
  }
}

createTestProduct();