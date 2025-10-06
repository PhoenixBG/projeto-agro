import mongoose from 'mongoose';
import Permission from './models/Permission.js';

async function listAllPermissions() {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    
    // Buscar todas as permissões
    const permissions = await Permission.find({}).sort({ module: 1, name: 1 });
    
    console.log('Total de permissões no sistema:', permissions.length);
    console.log('\nPermissões por módulo:');
    
    const permissionsByModule = {};
    permissions.forEach(p => {
      const module = p.module || 'Sem módulo';
      if (!permissionsByModule[module]) {
        permissionsByModule[module] = [];
      }
      permissionsByModule[module].push(p);
    });
    
    Object.keys(permissionsByModule).forEach(module => {
      console.log(`\n=== ${module.toUpperCase()} ===`);
      permissionsByModule[module].forEach(p => {
        console.log(`- ${p.name} (${p.action}) - ${p.description}`);
      });
    });
    
    // Buscar especificamente por termos relacionados a applications
    console.log('\n=== BUSCA POR TERMOS RELACIONADOS ===');
    const searchTerms = ['application', 'app', 'receita', 'recipe', 'agronomic'];
    
    for (const term of searchTerms) {
      const found = permissions.filter(p => 
        p.name.toLowerCase().includes(term.toLowerCase()) ||
        p.description.toLowerCase().includes(term.toLowerCase()) ||
        (p.module && p.module.toLowerCase().includes(term.toLowerCase()))
      );
      
      if (found.length > 0) {
        console.log(`\nPermissões com '${term}':`);
        found.forEach(p => {
          console.log(`- ${p.name} (${p.module}) - ${p.description}`);
        });
      }
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('Erro:', error.message);
    process.exit(1);
  }
}

listAllPermissions();