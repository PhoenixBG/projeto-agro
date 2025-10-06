/**
 * Script simples para testar a conexão com MongoDB
 */

const mongoose = require('mongoose');

// URI de conexão
const MONGODB_URI = 'mongodb://localhost:27017/agro_system';

console.log('🔌 Tentando conectar ao MongoDB...');
console.log('📍 URI:', MONGODB_URI);

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Conectado ao MongoDB com sucesso!');
    console.log('📊 Nome do banco:', mongoose.connection.db.databaseName);
    
    // Listar coleções
    return mongoose.connection.db.listCollections().toArray();
  })
  .then(collections => {
    console.log('📁 Coleções encontradas:', collections.length);
    collections.forEach(col => {
      console.log(`   - ${col.name}`);
    });
    
    // Fechar conexão
    return mongoose.disconnect();
  })
  .then(() => {
    console.log('🔌 Desconectado do MongoDB');
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Erro ao conectar ao MongoDB:', error.message);
    process.exit(1);
  });