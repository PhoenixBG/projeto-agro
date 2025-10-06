// Script para testar conexão com MongoDB
import mongoose from 'mongoose';

const testMongoDB = async () => {
  try {
    console.log('🔄 Testando conexão com MongoDB...');
    
    const mongoURI = 'mongodb://localhost:27017/agro_system';
    console.log('📍 URI:', mongoURI);
    
    await mongoose.connect(mongoURI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false
    });
    
    console.log('✅ MongoDB conectado com sucesso!');
    
    // Testar se conseguimos listar as coleções
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📋 Coleções encontradas:', collections.map(c => c.name));
    
    // Testar se conseguimos contar documentos
    const db = mongoose.connection.db;
    const recipeCount = await db.collection('agronomicrecipes').countDocuments();
    console.log('📊 Receitas no banco:', recipeCount);
    
    // Fechar conexão
    await mongoose.connection.close();
    console.log('✅ Teste concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no teste MongoDB:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

testMongoDB();