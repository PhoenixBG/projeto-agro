import mongoose from 'mongoose';
import Product from '../models/Product.js';

/**
 * Script para verificar produtos duplicados com nome 'framboesa Organica Standar'
 * Conecta ao banco agro_system e busca produtos com nome similar
 */

const MONGODB_URI = 'mongodb://localhost:27017/agro_system';

async function checkDuplicateFramboesa() {
  try {
    console.log('🔌 Conectando ao MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado ao banco agro_system');

    // Buscar produtos com nome similar a 'framboesa Organica Standar'
    console.log('\n🔍 Buscando produtos com nome "framboesa Organica Standar"...');
    
    const products = await Product.find({
      name: { $regex: /framboesa.*organica.*standar/i }
    }).select('_id name type category currentStock isActive createdAt');

    console.log(`\n📦 Encontrados ${products.length} produtos:`);
    
    if (products.length === 0) {
      console.log('❌ Nenhum produto encontrado com esse nome');
    } else {
      products.forEach((product, index) => {
        console.log(`\n${index + 1}. Produto:`);
        console.log(`   ID: ${product._id}`);
        console.log(`   Nome: ${product.name}`);
        console.log(`   Tipo: ${product.type}`);
        console.log(`   Categoria: ${product.category}`);
        console.log(`   Estoque: ${product.currentStock}`);
        console.log(`   Ativo: ${product.isActive}`);
        console.log(`   Criado em: ${product.createdAt}`);
      });
    }

    // Buscar especificamente o produto com ID 68cdc1d405e39a18060f98b4
    console.log('\n🎯 Buscando produto específico com ID 68cdc1d405e39a18060f98b4...');
    
    const specificProduct = await Product.findById('68cdc1d405e39a18060f98b4');
    
    if (specificProduct) {
      console.log('\n📋 Produto específico encontrado:');
      console.log(`   ID: ${specificProduct._id}`);
      console.log(`   Nome: ${specificProduct.name}`);
      console.log(`   Tipo: ${specificProduct.type}`);
      console.log(`   Categoria: ${specificProduct.category}`);
      console.log(`   Estoque: ${specificProduct.currentStock}`);
      console.log(`   Ativo: ${specificProduct.isActive}`);
    } else {
      console.log('❌ Produto com ID 68cdc1d405e39a18060f98b4 não encontrado');
    }

    // Verificar se há outros produtos com mesmo nome e tipo (excluindo o ID específico)
    if (specificProduct) {
      console.log('\n🔍 Verificando duplicatas (excluindo o produto específico)...');
      
      const duplicates = await Product.find({
        name: { $regex: new RegExp(`^${specificProduct.name.trim()}$`, 'i') },
        type: specificProduct.type,
        _id: { $ne: specificProduct._id }
      });

      console.log(`\n🔄 Encontradas ${duplicates.length} duplicatas:`);
      
      if (duplicates.length === 0) {
        console.log('✅ Nenhuma duplicata encontrada - produto pode ser atualizado');
      } else {
        duplicates.forEach((duplicate, index) => {
          console.log(`\n${index + 1}. Duplicata:`);
          console.log(`   ID: ${duplicate._id}`);
          console.log(`   Nome: ${duplicate.name}`);
          console.log(`   Tipo: ${duplicate.type}`);
          console.log(`   Categoria: ${duplicate.category}`);
          console.log(`   Ativo: ${duplicate.isActive}`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Erro ao verificar duplicatas:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
  }
}

// Executar o script
checkDuplicateFramboesa();