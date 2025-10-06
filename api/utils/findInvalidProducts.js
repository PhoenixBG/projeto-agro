import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Script para encontrar produtos com valores enum inválidos
 * Busca diretamente no MongoDB sem usar o modelo Mongoose
 */
async function findInvalidProducts() {
  try {
    console.log('🔍 Buscando produtos com valores enum inválidos...');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    const db = mongoose.connection.db;
    const collection = db.collection('products');
    
    // Valores válidos
    const validTypes = ['framboesa', 'insumo', 'embalagem', 'outros'];
    const validCategories = ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'];
    
    // Buscar produtos com type inválido
    const invalidTypeProducts = await collection.find({
      type: { $nin: validTypes }
    }).toArray();
    
    // Buscar produtos com category inválida
    const invalidCategoryProducts = await collection.find({
      category: { $nin: validCategories }
    }).toArray();
    
    console.log(`\n📊 Produtos com type inválido: ${invalidTypeProducts.length}`);
    invalidTypeProducts.forEach(product => {
      console.log(`  - ID: ${product._id}, Nome: ${product.name}, Type: '${product.type}'`);
    });
    
    console.log(`\n📊 Produtos com category inválida: ${invalidCategoryProducts.length}`);
    invalidCategoryProducts.forEach(product => {
      console.log(`  - ID: ${product._id}, Nome: ${product.name}, Category: '${product.category}'`);
    });
    
    // Corrigir produtos com valores inválidos
    if (invalidTypeProducts.length > 0 || invalidCategoryProducts.length > 0) {
      console.log('\n🔧 Corrigindo produtos com valores inválidos...');
      
      // Corrigir types inválidos
      for (const product of invalidTypeProducts) {
        const newType = 'outros'; // Mapear todos os types inválidos para 'outros'
        await collection.updateOne(
          { _id: product._id },
          { $set: { type: newType } }
        );
        console.log(`✅ Corrigido type: '${product.type}' -> '${newType}' (${product.name})`);
      }
      
      // Corrigir categories inválidas
      for (const product of invalidCategoryProducts) {
        const newCategory = 'insumos'; // Mapear todas as categories inválidas para 'insumos'
        await collection.updateOne(
          { _id: product._id },
          { $set: { category: newCategory } }
        );
        console.log(`✅ Corrigido category: '${product.category}' -> '${newCategory}' (${product.name})`);
      }
      
      console.log('\n🎉 Todos os produtos foram corrigidos!');
    } else {
      console.log('\n✅ Nenhum produto com valores inválidos encontrado');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Conexão fechada');
  }
}

findInvalidProducts();