/**
 * Script para corrigir produto com valores inválidos nos enums
 * Corrige o produto com ID 68cb27b2480bf579e10cc045 que tem valores inválidos
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

dotenv.config();

async function fixInvalidProduct() {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');

    // Buscar produtos com valores inválidos nos enums
    console.log('🔍 Procurando produtos com valores inválidos...');
    
    const products = await Product.find({
      $or: [
        { type: 'Comprado' },
        { category: 'Insumo' }
      ]
    });
    
    console.log(`📦 Encontrados ${products.length} produtos com valores inválidos`);
    
    if (products.length === 0) {
      console.log('✅ Nenhum produto com valores inválidos encontrado');
      return;
    }
    
    // Processar cada produto encontrado
    for (const product of products) {
      console.log('📦 Produto encontrado:', {
        id: product._id,
        name: product.name,
        type: product.type,
        category: product.category
      });

      // Determinar os novos valores corretos
      let newType = product.type;
      let newCategory = product.category;
      
      // Corrigir tipo inválido
      if (product.type === 'Comprado') {
        newType = 'insumo'; // Tipo mais apropriado
      }
      
      // Corrigir categoria inválida
      if (product.category === 'Insumo') {
        newCategory = 'insumos'; // Categoria correta
      }

      // Atualizar o produto
      const updateResult = await Product.updateOne(
        { _id: product._id },
        {
          $set: {
            type: newType,
            category: newCategory
          }
        },
        { runValidators: false } // Não executar validações durante a correção
      );

      console.log('✅ Produto corrigido:', updateResult);

      // Verificar a correção
      const updatedProduct = await Product.findById(product._id);
      console.log('📦 Produto após correção:', {
        id: updatedProduct._id,
        name: updatedProduct.name,
        type: updatedProduct.type,
        category: updatedProduct.category
      });
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão fechada');
  }
}

fixInvalidProduct();