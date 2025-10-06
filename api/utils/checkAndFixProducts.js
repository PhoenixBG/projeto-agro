import mongoose from 'mongoose';
import Product from '../models/Product.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Check and fix all products in the database
 */
const checkAndFixProducts = async () => {
  try {
    console.log('🔍 Verificando todos os produtos...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro-system');
    console.log('✅ Conectado ao MongoDB');
    
    // Get all products
    const allProducts = await Product.find({}).lean();
    console.log(`📊 Total de produtos encontrados: ${allProducts.length}`);
    
    // Check each product for invalid values
    const validTypes = ['framboesa', 'insumo', 'embalagem', 'outros'];
    const validCategories = ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'];
    
    let fixedCount = 0;
    
    for (const product of allProducts) {
      let needsUpdate = false;
      const updates = {};
      
      // Check type
      if (!validTypes.includes(product.type)) {
        console.log(`❌ Produto "${product.name}" tem type inválido: "${product.type}"`);
        
        // Map to valid type
        switch (product.type?.toLowerCase()) {
          case 'produzido':
            updates.type = 'framboesa';
            break;
          case 'comprado':
            updates.type = 'insumo';
            break;
          default:
            updates.type = 'outros';
        }
        
        needsUpdate = true;
        console.log(`🔄 Será corrigido para: "${updates.type}"`);
      }
      
      // Check category
      if (!validCategories.includes(product.category)) {
        console.log(`❌ Produto "${product.name}" tem category inválida: "${product.category}"`);
        
        // Map to valid category
        switch (product.category?.toLowerCase()) {
          case 'framboesa':
            updates.category = 'framboesas';
            break;
          case 'insumo':
            updates.category = 'insumos';
            break;
          case 'outros':
            updates.category = 'processados';
            break;
          default:
            updates.category = 'framboesas';
        }
        
        needsUpdate = true;
        console.log(`🔄 Será corrigido para: "${updates.category}"`);
      }
      
      // Update if needed
      if (needsUpdate) {
        try {
          await Product.updateOne(
            { _id: product._id },
            { $set: updates }
          );
          console.log(`✅ Produto "${product.name}" corrigido com sucesso`);
          fixedCount++;
        } catch (error) {
          console.error(`❌ Erro ao corrigir produto "${product.name}":`, error.message);
        }
      }
    }
    
    console.log(`\n📊 Resumo:`);
    console.log(`- Total de produtos: ${allProducts.length}`);
    console.log(`- Produtos corrigidos: ${fixedCount}`);
    
    if (fixedCount === 0) {
      console.log('🎉 Todos os produtos já estão com valores válidos!');
    } else {
      console.log('✅ Correções aplicadas com sucesso!');
    }
    
  } catch (error) {
    console.error('❌ Erro durante a verificação:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
    process.exit(0);
  }
};

// Run the check
checkAndFixProducts();