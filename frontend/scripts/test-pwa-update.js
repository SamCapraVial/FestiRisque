#!/usr/bin/env node

/**
 * Script de test des mises à jour PWA FestiRisque
 * Lance un serveur local et simule une mise à jour
 */

const { execSync } = require('child_process');
const path = require('path');

console.log('🧪 Script de test des mises à jour PWA');
console.log('=====================================');

async function testPWAUpdate() {
  try {
    console.log('\n1️⃣ Build initial...');
    execSync('npm run build', { stdio: 'inherit' });
    
    console.log('\n2️⃣ Démarrage du serveur...');
    console.log('📱 Ouvrez http://localhost:3000 dans votre navigateur');
    console.log('🔍 Vérifiez la console pour voir les logs de Service Worker');
    console.log('⏰ Dans 30 secondes, une nouvelle version sera générée...');
    
    // Démarrer le serveur en arrière-plan
    const serverProcess = execSync('npm run preview', { 
      stdio: 'pipe',
      detached: true 
    });
    
    // Attendre 30 secondes
    await new Promise(resolve => setTimeout(resolve, 30000));
    
    console.log('\n3️⃣ Génération d\'une nouvelle version...');
    execSync('npm run build:update', { stdio: 'inherit' });
    
    console.log('\n✅ Test terminé !');
    console.log('📋 Vérifiez dans votre navigateur :');
    console.log('   • Une notification de mise à jour devrait apparaître');
    console.log('   • Les logs dans la console montrent les vérifications');
    console.log('   • Le cache est mis à jour automatiquement');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
    process.exit(1);
  }
}

testPWAUpdate(); 