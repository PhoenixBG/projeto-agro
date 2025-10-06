import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Script para verificar produto específico que está causando erro
 */
async function checkSpecificProduct() {
  try {
    console.log('🔍 Verificando produto específico...');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Buscar o produto específico
    const productId = '68cd8b5200e93b3358658a4d';
    const product = await Product.findById(productId);
    
    if (product) {
      console.log('📦 Produto encontrado:');
      console.log('ID:', product._id);
      console.log('Nome:', product.name);
      console.log('Type:', product.type);
      console.log('Category:', product.category);
      console.log('IsActive:', product.isActive);
      console.log('\n📋 Produto completo:', JSON.stringify(product, null, 2));
    } else {
      console.log('❌ Produto não encontrado');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Conexão fechada');
  }
}

checkSpecificProduct();