/**
 * Script para criar receitas de teste com diferentes status
 * Executa: node test-recipes.cjs
 */

import mongoose from 'mongoose';
import AgronomicRecipe from './api/models/AgronomicRecipe.js';
import ChemicalProduct from './api/models/ChemicalProduct.js';
import User from './api/models/User.js';

// Conectar ao MongoDB
mongoose.connect('mongodb://localhost:27017/framboesas-db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function createTestRecipes() {
  try {
    console.log('🔄 Criando receitas de teste...');

    // Buscar um produto químico e usuário existentes
    const product = await ChemicalProduct.findOne();
    const user = await User.findOne();

    if (!product) {
      console.error('❌ Nenhum produto químico encontrado. Execute primeiro o script de produtos.');
      return;
    }

    if (!user) {
      console.error('❌ Nenhum usuário encontrado. Execute primeiro o script de usuários.');
      return;
    }

    // Receita 1: Status 'rascunho'
    const recipe1 = new AgronomicRecipe({
      name: 'Controle de Pulgão - Rascunho',
      description: 'Receita em desenvolvimento para controle de pulgão em framboesa',
      targetPest: 'Pulgão',
      crop: 'framboesa',
      growthStage: 'desenvolvimento',
      applicationMethod: 'pulverização',
      waterVolume: 100,
      applicationInterval: 7,
      maxApplications: 2,
      carencyPeriod: 3,
      weatherConditions: {
        minTemperature: 15,
        maxTemperature: 30,
        maxWindSpeed: 10,
        maxHumidity: 80,
        rainRestriction: 24
      },
      products: [{
        product: product._id,
        dosage: 50,
        unit: 'ml/ha'
      }],
      technician: user._id,
      status: 'rascunho',
      safetyInstructions: 'Usar EPI completo',
      applicationInstructions: 'Aplicar no período da manhã',
      notes: 'Receita em fase de testes'
    });

    // Receita 2: Status 'pendente_aprovacao'
    const recipe2 = new AgronomicRecipe({
      name: 'Controle de Ácaro - Pendente',
      description: 'Receita para controle de ácaro em framboesa - aguardando aprovação',
      targetPest: 'Ácaro',
      crop: 'framboesa',
      growthStage: 'floração',
      applicationMethod: 'pulverização',
      waterVolume: 150,
      applicationInterval: 10,
      maxApplications: 1,
      carencyPeriod: 7,
      weatherConditions: {
        minTemperature: 18,
        maxTemperature: 28,
        maxWindSpeed: 8,
        maxHumidity: 70,
        rainRestriction: 48
      },
      products: [{
        product: product._id,
        dosage: 75,
        unit: 'ml/ha'
      }],
      technician: user._id,
      status: 'pendente_aprovacao',
      safetyInstructions: 'Usar máscara e luvas',
      applicationInstructions: 'Aplicar no final da tarde',
      notes: 'Receita pronta para aprovação'
    });

    // Receita 3: Status 'aprovada'
    const recipe3 = new AgronomicRecipe({
      name: 'Controle de Oídio - Aprovada',
      description: 'Receita aprovada para controle de oídio em framboesa',
      targetPest: 'Oídio',
      crop: 'framboesa',
      growthStage: 'frutificação',
      applicationMethod: 'pulverização',
      waterVolume: 200,
      applicationInterval: 14,
      maxApplications: 3,
      carencyPeriod: 14,
      weatherConditions: {
        minTemperature: 20,
        maxTemperature: 25,
        maxWindSpeed: 5,
        maxHumidity: 60,
        rainRestriction: 72
      },
      products: [{
        product: product._id,
        dosage: 100,
        unit: 'ml/ha'
      }],
      technician: user._id,
      status: 'aprovada',
      safetyInstructions: 'EPI obrigatório',
      applicationInstructions: 'Aplicar com tempo seco',
      notes: 'Receita validada e aprovada'
    });

    // Salvar as receitas
    await recipe1.save();
    await recipe2.save();
    await recipe3.save();

    console.log('✅ Receitas de teste criadas com sucesso!');
    console.log(`📝 Receita 1 (rascunho): ${recipe1._id}`);
    console.log(`⏳ Receita 2 (pendente): ${recipe2._id}`);
    console.log(`✅ Receita 3 (aprovada): ${recipe3._id}`);

  } catch (error) {
    console.error('❌ Erro ao criar receitas de teste:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Executar o script
createTestRecipes();