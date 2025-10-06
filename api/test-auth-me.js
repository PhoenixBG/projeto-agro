import fetch from 'node-fetch';

// Função para testar a API /auth/me e verificar permissões
async function testAuthMe() {
  try {
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGQ5YjIwN2YyNGJjZjA3MDRmOGZhMjIiLCJpYXQiOjE3NTkxNzc5MDUsImV4cCI6MTc1OTI2NDMwNX0.X2SpRzWMyOrssRmfz-vFKLPXsl9CUGNFk0cYI_TL_BI';
    
    const response = await fetch('http://localhost:5001/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      console.log('❌ Erro na requisição:', response.status, response.statusText);
      return;
    }
    
    const data = await response.json();
    console.log('✅ Resposta da API recebida');
    
    if (data.success && data.data && data.data.user) {
      const user = data.data.user;
      console.log(`\n👤 Usuário: ${user.name} (${user.email})`);
      
      if (user.permissions && Array.isArray(user.permissions)) {
        console.log(`\n📋 Total de permissões: ${user.permissions.length}`);
        
        // Procurar pela permissão 'applications'
        const applicationsPermission = user.permissions.find(p => 
          p.permission && p.permission.name === 'applications'
        );
        
        if (applicationsPermission) {
          console.log('\n🎉 Permissão "applications" ENCONTRADA:');
          console.log(`   - Nome: ${applicationsPermission.permission.name}`);
          console.log(`   - Descrição: ${applicationsPermission.permission.description}`);
          console.log(`   - Módulo: ${applicationsPermission.permission.module}`);
          console.log(`   - Ação: ${applicationsPermission.permission.action}`);
          console.log(`   - Concedida: ${applicationsPermission.isGranted}`);
          console.log(`   - Ativa: ${applicationsPermission.permission.isActive}`);
        } else {
          console.log('\n❌ Permissão "applications" NÃO encontrada');
          console.log('\n📋 Permissões disponíveis:');
          user.permissions.forEach((p, index) => {
            if (p.permission) {
              console.log(`   ${index + 1}. ${p.permission.name} (${p.permission.module}.${p.permission.action}) - Concedida: ${p.isGranted}`);
            }
          });
        }
      } else {
        console.log('\n❌ Nenhuma permissão encontrada no usuário');
      }
    } else {
      console.log('❌ Estrutura de resposta inválida:', data);
    }
    
  } catch (error) {
    console.error('❌ Erro ao testar API:', error.message);
  }
}

// Executar o teste
testAuthMe();