import mongoose from 'mongoose';
import Product from '../models/Product.js';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Script para verificar produtos com valores inválidos nos enums
 * Identifica produtos que têm valores não permitidos nos campos type e category
 */
async function checkInvalidProducts() {
  try {
    console.log('🔗 Conectando ao MongoDB...');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro-system');
    console.log('✅ Conectado ao MongoDB');
    
    console.log('🔍 Verificando produtos com valores inválidos...');
    
    // Valores válidos dos enums
    const validTypes = ['framboesa', 'insumo', 'embalagem', 'outros'];
    const validCategories = ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'];
    
    // Buscar produtos com valores inválidos
    const invalidProducts = await Product.find({
      $or: [
        { type: { $nin: validTypes } },
        { category: { $nin: validCategories } }
      ]
    });
    
    console.log(`📊 Encontrados ${invalidProducts.length} produtos com valores inválidos:`);
    
    invalidProducts.forEach(product => {
      console.log(`\n📦 Produto: ${product.name}`);
      console.log(`   ID: ${product._id}`);
      console.log(`   Type: ${product.type} ${validTypes.includes(product.type) ? '✅' : '❌'}`);
      console.log(`   Category: ${product.category} ${validCategories.includes(product.category) ? '✅' : '❌'}`);
    });
    
    console.log('\n📋 Valores válidos:');
    console.log('   Types:', validTypes);
    console.log('   Categories:', validCategories);
    
  } catch (error) {
    console.error('❌ Erro ao verificar produtos:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
    process.exit(0);
  }
}

checkInvalidProducts();