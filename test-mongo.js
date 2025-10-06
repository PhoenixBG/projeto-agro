// Script para testar MongoDB e inserir receitas de teste

// Conecta ao banco agro_system
use('agro_system');

// Verifica se já existem receitas
const existingRecipes = db.agronomicrecipes.countDocuments();
print('Receitas existentes:', existingRecipes);

// Cria um técnico de teste se não existir
let technician = db.users.findOne({ email: 'tecnico@test.com' });
if (!technician) {
  const technicianResult = db.users.insertOne({
    name: 'João Silva',
    email: 'tecnico@test.com',
    role: 'technician',
    createdAt: new Date(),
    updatedAt: new Date()
  });
  technician = { _id: technicianResult.insertedId };
  print('Técnico criado:', technician._id);
} else {
  print('Técnico encontrado:', technician._id);
}

// Cria produtos químicos de teste se não existirem
let product1 = db.chemicalproducts.findOne({ name: 'Fungicida A' });
if (!product1) {
  const product1Result = db.chemicalproducts.insertOne({
    name: 'Fungicida A',
    activeIngredient: 'Tebuconazol',
    concentration: '250 g/L',
    manufacturer: 'Fabricante A',
    registrationNumber: 'REG001',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  });
  product1 = { _id: product1Result.insertedId };
  print('Produto 1 criado:', product1._id);
} else {
  print('Produto 1 encontrado:', product1._id);
}

let product2 = db.chemicalproducts.findOne({ name: 'Inseticida B' });
if (!product2) {
  const product2Result = db.chemicalproducts.insertOne({
    name: 'Inseticida B',
    activeIngredient: 'Imidacloprido',
    concentration: '200 g/L',
    manufacturer: 'Fabricante B',
    registrationNumber: 'REG002',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  });
  product2 = { _id: product2Result.insertedId };
  print('Produto 2 criado:', product2._id);
} else {
  print('Produto 2 encontrado:', product2._id);
}

// Receitas de teste
const testRecipes = [
  {
    name: 'Controle de Oídio em Framboesa',
    description: 'Receita para controle preventivo de oídio',
    targetPest: 'Oídio',
    crop: 'framboesa',
    growthStage: 'floração',
    applicationMethod: 'pulverização',
    products: [{
      product: product1._id,
      dosage: 1.5,
      unit: 'l/ha'
    }],
    technician: technician._id,
    status: 'pendente_aprovacao',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Controle de Pulgão em Morango',
    description: 'Receita para controle de pulgões',
    targetPest: 'Pulgão',
    crop: 'morango',
    growthStage: 'desenvolvimento',
    applicationMethod: 'foliar',
    products: [{
      product: product2._id,
      dosage: 500,
      unit: 'ml/ha'
    }],
    technician: technician._id,
    status: 'pendente_aprovacao',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Tratamento Preventivo Mirtilo',
    description: 'Receita preventiva para múltiplas pragas',
    targetPest: 'Múltiplas pragas',
    crop: 'mirtilo',
    growthStage: 'frutificação',
    applicationMethod: 'pulverização',
    products: [
      {
        product: product1._id,
        dosage: 1.0,
        unit: 'l/ha'
      },
      {
        product: product2._id,
        dosage: 300,
        unit: 'ml/ha'
      }
    ],
    technician: technician._id,
    status: 'pendente_aprovacao',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Insere as receitas se não existirem
for (let i = 0; i < testRecipes.length; i++) {
  const recipe = testRecipes[i];
  const existing = db.agronomicrecipes.findOne({ name: recipe.name });
  if (!existing) {
    const result = db.agronomicrecipes.insertOne(recipe);
    print('Receita criada:', recipe.name, '- ID:', result.insertedId);
  } else {
    print('Receita já existe:', recipe.name);
  }
}

// Verifica o resultado final
const totalRecipes = db.agronomicrecipes.countDocuments();
const pendingRecipes = db.agronomicrecipes.countDocuments({ status: 'pendente_aprovacao' });

print('\n=== RESULTADO FINAL ===');
print('Total de receitas:', totalRecipes);
print('Receitas pendentes:', pendingRecipes);
print('\nReceitas pendentes encontradas:');
db.agronomicrecipes.find({ status: 'pendente_aprovacao' }).forEach(function(recipe) {
  print('- ' + recipe.name + ' (' + recipe.crop + ')');
});