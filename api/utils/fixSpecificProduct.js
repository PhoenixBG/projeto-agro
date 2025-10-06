import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Script para corrigir produto específico com valores enum inválidos
 * Corrige diretamente no banco sem validação do Mongoose
 */
async function fixSpecificProduct() {
  try {
    console.log('🔧 Corrigindo produto específico com valores inválidos...');
    
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    const db = mongoose.connection.db;
    const collection = db.collection('products');
    
    // ID do produto problemático
    const productId = new mongoose.Types.ObjectId('68cd8b5200e93b3358658a4d');
    
    // Verificar se o produto existe
    const product = await collection.findOne({ _id: productId });
    
    if (product) {
      console.log('📦 Produto encontrado:');
      console.log('Nome:', product.name);
      console.log('Type atual:', product.type);
      console.log('Category atual:', product.category);
      
      // Corrigir valores inválidos
      const updates = {};
      
      // Corrigir type se inválido
      const validTypes = ['framboesa', 'insumo', 'embalagem', 'outros'];
      if (!validTypes.includes(product.type)) {
        updates.type = 'outros'; // Mapear 'Produzido' para 'outros'
        console.log(`🔄 Corrigindo type: '${product.type}' -> 'outros'`);
      }
      
      // Corrigir category se inválida
      const validCategories = ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'];
      if (!validCategories.includes(product.category)) {
        updates.category = 'insumos'; // Mapear 'Outros' para 'insumos'
        console.log(`🔄 Corrigindo category: '${product.category}' -> 'insumos'`);
      }
      
      if (Object.keys(updates).length > 0) {
        // Atualizar diretamente no banco
        const result = await collection.updateOne(
          { _id: productId },
          { $set: updates }
        );
        
        if (result.modifiedCount > 0) {
          console.log('✅ Produto corrigido com sucesso!');
        } else {
          console.log('⚠️ Nenhuma modificação foi feita');
        }
      } else {
        console.log('✅ Produto já está com valores válidos');
      }
      
      // Verificar o produto após a correção
      const updatedProduct = await collection.findOne({ _id: productId });
      console.log('\n📋 Produto após correção:');
      console.log('Type:', updatedProduct.type);
      console.log('Category:', updatedProduct.category);
      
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

fixSpecificProduct();