/**
 * Script para verificar produtos com duplicatas inativas
 * Identifica produtos que podem ter problemas de validação similares
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });

// Modelo do produto
const productSchema = new mongoose.Schema({
  name: String,
  type: String,
  isActive: Boolean
}, { collection: 'products' });

const Product = mongoose.model('Product', productSchema);

async function checkAllDuplicates() {
  try {
    console.log('🔍 === VERIFICAÇÃO DE DUPLICATAS EM TODOS OS PRODUTOS ===\n');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB\n');
    
    // Buscar todos os produtos ativos
    const activeProducts = await Product.find({ isActive: true }).select('_id name type');
    console.log(`📊 Total de produtos ativos: ${activeProducts.length}\n`);
    
    let problemsFound = 0;
    const problematicProducts = [];
    
    // Verificar cada produto ativo
    for (const product of activeProducts) {
      // Buscar duplicatas inativas com mesmo nome e tipo
      const inactiveDuplicates = await Product.find({
        name: { $regex: new RegExp(`^${product.name.trim()}$`, 'i') },
        type: product.type,
        _id: { $ne: product._id },
        isActive: false
      });
      
      if (inactiveDuplicates.length > 0) {
        problemsFound++;
        problematicProducts.push({
          activeProduct: {
            id: product._id,
            name: product.name,
            type: product.type
          },
          inactiveDuplicates: inactiveDuplicates.map(dup => ({
            id: dup._id,
            name: dup.name,
            type: dup.type
          }))
        });
        
        console.log(`⚠️  Produto com duplicatas inativas encontrado:`);
        console.log(`   Produto Ativo: ${product.name} (${product.type}) - ID: ${product._id}`);
        console.log(`   Duplicatas Inativas: ${inactiveDuplicates.length}`);
        inactiveDuplicates.forEach((dup, index) => {
          console.log(`     ${index + 1}. ${dup.name} (${dup.type}) - ID: ${dup._id}`);
        });
        console.log('');
      }
    }
    
    console.log('\n📋 === RESUMO DA VERIFICAÇÃO ===');
    console.log(`✅ Produtos ativos verificados: ${activeProducts.length}`);
    console.log(`⚠️  Produtos com duplicatas inativas: ${problemsFound}`);
    
    if (problemsFound === 0) {
      console.log('🎉 Nenhum problema de duplicata encontrado!');
    } else {
      console.log('\n🔧 Produtos que se beneficiariam da correção aplicada:');
      problematicProducts.forEach((item, index) => {
        console.log(`${index + 1}. ${item.activeProduct.name} (${item.activeProduct.type})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro na verificação:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
  }
}

// Executar verificação
checkAllDuplicates();