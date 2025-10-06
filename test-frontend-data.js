// Script para testar os dados enviados pelo frontend
// Test script to verify data sent from frontend

const testData = {
  name: "Receita Teste Frontend",
  description: "Teste de dados do frontend",
  targetPest: "Pulgão",
  crop: "framboesa",
  growthStage: "desenvolvimento",
  applicationMethod: "pulverização",
  waterVolume: 200,
  applicationInterval: 7,
  maxApplications: 3,
  carencyPeriod: 14,
  safetyInstructions: "Usar EPI",
  applicationInstructions: "Aplicar pela manhã",
  technician: "Admin Sistema",
  status: "pendente_aprovacao",
  products: [{
    product: "68db0864f3b55dbb0fdaa21f",
    dosage: 100,
    unit: "ml/ha"
  }]
};

console.log('Dados de teste:', JSON.stringify(testData, null, 2));

// Testar requisição para API
fetch('http://localhost:3001/api/agronomic-recipes', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(testData)
})
.then(response => response.json())
.then(data => {
  console.log('Resposta da API:', data);
})
.catch(error => {
  console.error('Erro na requisição:', error);
});