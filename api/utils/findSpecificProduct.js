/**
 * Script para encontrar o produto específico que está causando erro
 * Busca pelo nome 'Adubo Orgânico' que aparece no teste
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

dotenv.config();

async function findSpecificProduct() {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');

    // Buscar produto por nome
    const product = await Product.findOne({ name: 'Adubo Orgânico' });
    
    if (!product) {
      console.log('❌ Produto "Adubo Orgânico" não encontrado');
      
      // Listar todos os produtos para debug
      const allProducts = await Product.find({}).limit(10);
      console.log('📦 Primeiros 10 produtos no banco:');
      allProducts.forEach((p, index) => {
        console.log(`${index + 1}. ${p.name} (ID: ${p._id}) - Type: ${p.type}, Category: ${p.category}`);
      });
      return;
    }

    console.log('📦 Produto encontrado:', {
      id: product._id,
      name: product.name,
      type: product.type,
      category: product.category,
      isActive: product.isActive
    });

    // Verificar se tem valores inválidos
    const validTypes = ['framboesa', 'insumo', 'embalagem', 'outros'];
    const validCategories = ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'];
    
    const hasInvalidType = !validTypes.includes(product.type);
    const hasInvalidCategory = !validCategories.includes(product.category);
    
    if (hasInvalidType || hasInvalidCategory) {
      console.log('❌ Produto tem valores inválidos!');
      if (hasInvalidType) console.log(`   Type inválido: ${product.type}`);
      if (hasInvalidCategory) console.log(`   Category inválida: ${product.category}`);
      
      // Corrigir os valores
      const newType = hasInvalidType ? 'insumo' : product.type;
      const newCategory = hasInvalidCategory ? 'insumos' : product.category;
      
      console.log('🔧 Corrigindo valores...');
      const updateResult = await Product.updateOne(
        { _id: product._id },
        {
          $set: {
            type: newType,
            category: newCategory
          }
        },
        { runValidators: false }
      );
      
      console.log('✅ Produto corrigido:', updateResult);
      
      // Verificar correção
      const updatedProduct = await Product.findById(product._id);
      console.log('📦 Produto após correção:', {
        id: updatedProduct._id,
        name: updatedProduct.name,
        type: updatedProduct.type,
        category: updatedProduct.category
      });
    } else {
      console.log('✅ Produto tem valores válidos');
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão fechada');
  }
}

findSpecificProduct();