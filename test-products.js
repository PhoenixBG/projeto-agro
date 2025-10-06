import Product from './api/models/Product.js';
import mongoose from 'mongoose';

async function testProducts() {
  try {
    await mongoose.connect('mongodb://localhost:27017/raspberry-farm');
    
    const products = await Product.find({});
    console.log('Produtos encontrados:', products.length);
    
    if (products.length > 0) {
      console.log('Primeiros 3 produtos:');
      products.slice(0, 3).forEach(p => {
        console.log(`- ${p.name} (${p.type}) - Estoque: ${p.currentStock} ${p.unit}`);
      });
    } else {
      console.log('Nenhum produto encontrado no banco de dados');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Erro:', error);
    process.exit(1);
  }
}

testProducts();