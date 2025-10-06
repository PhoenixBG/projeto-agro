import mongoose from 'mongoose';
import Product from '../models/Product.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Fix products with invalid enum values
 * This script corrects products that have invalid type or category values
 * that don't match the schema enums
 */
const fixInvalidProducts = async () => {
  try {
    console.log('🔧 Iniciando correção de produtos com valores inválidos...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro-system');
    console.log('✅ Conectado ao MongoDB');
    
    // Find products with invalid type values
    const invalidTypeProducts = await Product.find({
      type: { $nin: ['framboesa', 'insumo', 'embalagem', 'outros'] }
    });
    
    console.log(`📊 Encontrados ${invalidTypeProducts.length} produtos com type inválido`);
    
    // Fix invalid type values
    for (const product of invalidTypeProducts) {
      let newType = 'outros'; // default
      
      // Map invalid values to valid ones
      switch (product.type?.toLowerCase()) {
        case 'produzido':
        case 'framboesa':
          newType = 'framboesa';
          break;
        case 'comprado':
        case 'insumo':
          newType = 'insumo';
          break;
        case 'embalagem':
          newType = 'embalagem';
          break;
        default:
          newType = 'outros';
      }
      
      console.log(`🔄 Corrigindo produto "${product.name}": type "${product.type}" -> "${newType}"`);
      
      // Update without triggering validation on other fields
      await Product.updateOne(
        { _id: product._id },
        { $set: { type: newType } }
      );
    }
    
    // Find products with invalid category values
    const invalidCategoryProducts = await Product.find({
      category: { $nin: ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'] }
    });
    
    console.log(`📊 Encontrados ${invalidCategoryProducts.length} produtos com category inválida`);
    
    // Fix invalid category values
    for (const product of invalidCategoryProducts) {
      let newCategory = 'framboesas'; // default
      
      // Map invalid values to valid ones
      switch (product.category?.toLowerCase()) {
        case 'framboesa':
        case 'framboesas':
          newCategory = 'framboesas';
          break;
        case 'insumo':
        case 'insumos':
          newCategory = 'insumos';
          break;
        case 'outros':
        case 'processado':
          newCategory = 'processados';
          break;
        case 'congelado':
          newCategory = 'congelados';
          break;
        case 'geleia':
          newCategory = 'geleias';
          break;
        case 'suco':
          newCategory = 'sucos';
          break;
        case 'muda':
          newCategory = 'mudas';
          break;
        case 'semente':
          newCategory = 'sementes';
          break;
        default:
          newCategory = 'framboesas';
      }
      
      console.log(`🔄 Corrigindo produto "${product.name}": category "${product.category}" -> "${newCategory}"`);
      
      // Update without triggering validation on other fields
      await Product.updateOne(
        { _id: product._id },
        { $set: { category: newCategory } }
      );
    }
    
    console.log('✅ Correção de produtos concluída com sucesso!');
    
    // Verify the fixes
    const remainingInvalidType = await Product.countDocuments({
      type: { $nin: ['framboesa', 'insumo', 'embalagem', 'outros'] }
    });
    
    const remainingInvalidCategory = await Product.countDocuments({
      category: { $nin: ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'] }
    });
    
    console.log(`📊 Produtos restantes com type inválido: ${remainingInvalidType}`);
    console.log(`📊 Produtos restantes com category inválida: ${remainingInvalidCategory}`);
    
    if (remainingInvalidType === 0 && remainingInvalidCategory === 0) {
      console.log('🎉 Todos os produtos foram corrigidos com sucesso!');
    }
    
  } catch (error) {
    console.error('❌ Erro durante a correção:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
    process.exit(0);
  }
};

// Run the fix
fixInvalidProducts();