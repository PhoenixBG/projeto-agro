/**
 * Script simples para inserir receitas de teste diretamente no MongoDB
 * Executa: node insert-recipes.js
 */

const { MongoClient, ObjectId } = require('mongodb');

// Conectar ao MongoDB
const connectDB = async () => {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  console.log('✅ Conectado ao MongoDB');
  return client.db('agro_system');
};

// Função para inserir receitas de teste
const insertTestRecipes = async () => {
  try {
    const db = await connectDB();
    
    console.log('📝 Inserindo receitas de teste...');
    
    // Receitas de teste com status 'pendente_aprovacao'
    const testRecipes = [
      {
        name: 'Receita Fungicida para Framboesa',
        description: 'Controle preventivo de doenças fúngicas em framboesas',
        targetPest: 'Botrytis cinerea (Mofo Cinzento)',
        crop: 'Framboesa',
        growthStage: 'floração',
        applicationMethod: 'pulverização',
        products: [{
          product: new ObjectId('68db0864f3b55dbb0fdaa21e'),
          dosage: 2.5,
          unit: 'kg/ha',
          applicationOrder: 1,
          notes: 'Aplicar no início da floração'
        }],
        waterVolume: 300,
        applicationInterval: 14,
        maxApplications: 3,
        carencyPeriod: 7,
        weatherConditions: {
          temperature: { min: 15, max: 25 },
          humidity: { min: 60, max: 85 },
          windSpeed: { max: 15 },
          avoidRain: true,
          rainFreeHours: 6
        },
        safetyInstructions: 'Usar EPI completo. Evitar aplicação em dias ventosos.',
        applicationInstructions: 'Aplicar nas primeiras horas da manhã ou final da tarde.',
        technician: new ObjectId('68db0864f3b55dbb0fdaa21e'),
        status: 'pendente_aprovacao',
        notes: 'Receita para controle preventivo durante a floração',
        isActive: true,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Receita Inseticida para Framboesa',
        description: 'Controle de pragas sugadoras em framboesas',
        targetPest: 'Pulgões (Aphis spp.)',
        crop: 'Framboesa',
        growthStage: 'desenvolvimento',
        applicationMethod: 'pulverização',
        products: [{
          product: new ObjectId('68db0864f3b55dbb0fdaa21e'),
          dosage: 1.0,
          unit: 'l/ha',
          applicationOrder: 1,
          notes: 'Aplicar quando detectar primeiros pulgões'
        }],
        waterVolume: 400,
        applicationInterval: 21,
        maxApplications: 2,
        carencyPeriod: 14,
        weatherConditions: {
          temperature: { min: 18, max: 28 },
          humidity: { min: 50, max: 80 },
          windSpeed: { max: 10 },
          avoidRain: true,
          rainFreeHours: 4
        },
        safetyInstructions: 'Usar máscara e luvas. Não aplicar próximo a colmeias.',
        applicationInstructions: 'Aplicar direcionando o jato para a parte inferior das folhas.',
        technician: new ObjectId('68db0864f3b55dbb0fdaa21e'),
        status: 'pendente_aprovacao',
        notes: 'Monitorar população de pulgões antes da aplicação',
        isActive: true,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Receita Acaricida para Framboesa',
        description: 'Controle de ácaros em framboesas',
        targetPest: 'Ácaro rajado (Tetranychus urticae)',
        crop: 'Framboesa',
        growthStage: 'frutificação',
        applicationMethod: 'pulverização',
        products: [{
          product: new ObjectId('68db0864f3b55dbb0fdaa21e'),
          dosage: 750,
          unit: 'ml/ha',
          applicationOrder: 1,
          notes: 'Aplicar quando detectar primeiros sintomas'
        }],
        waterVolume: 500,
        applicationInterval: 10,
        maxApplications: 2,
        carencyPeriod: 3,
        weatherConditions: {
          temperature: { min: 20, max: 30 },
          humidity: { min: 40, max: 70 },
          windSpeed: { max: 12 },
          avoidRain: true,
          rainFreeHours: 8
        },
        safetyInstructions: 'EPI obrigatório. Produto tóxico para peixes.',
        applicationInstructions: 'Aplicar com boa cobertura foliar, especialmente na face inferior das folhas.',
        technician: new ObjectId('68db0864f3b55dbb0fdaa21e'),
        status: 'pendente_aprovacao',
        notes: 'Alternar com outros grupos químicos para evitar resistência',
        isActive: true,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    // Inserir receitas no banco
    const result = await db.collection('agronomicrecipes').insertMany(testRecipes);
    
    console.log(`✅ Inseridas ${result.insertedCount} receitas de teste com status 'pendente_aprovacao'`);
    
    // Verificar receitas pendentes
    const pendingCount = await db.collection('agronomicrecipes').countDocuments({ status: 'pendente_aprovacao' });
    console.log(`🔍 Total de receitas pendentes no banco: ${pendingCount}`);
    
    // Listar receitas criadas
    console.log('\n📋 Receitas no banco:');
    const recipes = await db.collection('agronomicrecipes').find({ status: 'pendente_aprovacao' }).toArray();
    recipes.forEach((recipe, index) => {
      console.log(`${index + 1}. ${recipe.name} - Status: ${recipe.status}`);
    });
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Erro ao inserir receitas:', error);
    process.exit(1);
  }
};

// Executar script
insertTestRecipes();