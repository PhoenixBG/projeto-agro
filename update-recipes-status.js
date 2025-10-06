import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

// Esquema da receita agronômica
const agronomicRecipeSchema = new mongoose.Schema({
  name: String,
  targetPest: String,
  crop: String,
  applicationMethod: String,
  growthStage: String,
  products: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'ChemicalProduct' },
    dosage: Number,
    unit: String
  }],
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['pendente_aprovacao', 'aprovada', 'rejeitada'], default: 'pendente_aprovacao' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const AgronomicRecipe = mongoose.model('AgronomicRecipe', agronomicRecipeSchema);

async function updateRecipesStatus() {
  try {
    // Conectar ao MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';
    await mongoose.connect(mongoURI);
    console.log('✅ Conectado ao MongoDB (agro_system)');

    // Listar todas as receitas e seus status
    const allRecipes = await AgronomicRecipe.find({}).select('name status createdAt');
    console.log(`\n📋 Total de receitas encontradas: ${allRecipes.length}`);
    
    // Mostrar status atual
    const statusCount = {};
    allRecipes.forEach(recipe => {
      statusCount[recipe.status] = (statusCount[recipe.status] || 0) + 1;
    });
    
    console.log('\n📊 Status atual das receitas:');
    Object.entries(statusCount).forEach(([status, count]) => {
      console.log(`   ${status}: ${count}`);
    });

    // Atualizar as primeiras 5 receitas para status 'pendente_aprovacao'
    const recipesToUpdate = await AgronomicRecipe.find({
      status: { $ne: 'pendente_aprovacao' }
    }).limit(5);

    if (recipesToUpdate.length > 0) {
      console.log(`\n🔄 Atualizando ${recipesToUpdate.length} receitas para status 'pendente_aprovacao'...`);
      
      for (const recipe of recipesToUpdate) {
        await AgronomicRecipe.findByIdAndUpdate(
          recipe._id,
          { 
            status: 'pendente_aprovacao',
            updatedAt: new Date()
          }
        );
        console.log(`   ✅ ${recipe.name} - Status atualizado para 'pendente_aprovacao'`);
      }
    } else {
      console.log('\n⚠️ Não há receitas para atualizar');
    }

    // Verificar status final
    const finalPendingCount = await AgronomicRecipe.countDocuments({ status: 'pendente_aprovacao' });
    console.log(`\n📋 Total de receitas com status 'pendente_aprovacao': ${finalPendingCount}`);

    // Listar receitas pendentes
    const pendingRecipes = await AgronomicRecipe.find({ status: 'pendente_aprovacao' })
      .select('name targetPest crop status createdAt')
      .sort({ createdAt: -1 });
    
    if (pendingRecipes.length > 0) {
      console.log('\n📋 Receitas pendentes de aprovação:');
      pendingRecipes.forEach((recipe, index) => {
        console.log(`   ${index + 1}. ${recipe.name}`);
        console.log(`      Praga: ${recipe.targetPest}`);
        console.log(`      Cultura: ${recipe.crop}`);
        console.log(`      Data: ${recipe.createdAt.toLocaleDateString('pt-BR')}`);
        console.log('');
      });
    }

    console.log('🎉 Processo concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao atualizar status das receitas:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do MongoDB');
  }
}

// Executar o script
updateRecipesStatus();