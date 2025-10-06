import mongoose from 'mongoose';
import Product from '../models/Product.js';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Script para listar todos os produtos ativos
 * Mostra informações básicas de cada produto
 */
async function listProducts() {
  try {
    console.log('🔗 Conectando ao MongoDB...');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro-system');
    console.log('✅ Conectado ao MongoDB');
    
    console.log('📦 Listando produtos ativos...');
    
    // Buscar todos os produtos ativos
    const products = await Product.find({ isActive: true }).limit(10);
    
    console.log(`📊 Encontrados ${products.length} produtos ativos:`);
    
    products.forEach((product, index) => {
      console.log(`\n${index + 1}. 📦 ${product.name}`);
      console.log(`   ID: ${product._id}`);
      console.log(`   Type: ${product.type}`);
      console.log(`   Category: ${product.category}`);
      console.log(`   Stock: ${product.currentStock}`);
      console.log(`   Active: ${product.isActive}`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao listar produtos:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
    process.exit(0);
  }
}

listProducts();