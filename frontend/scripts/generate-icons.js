const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🎨 Génération des icônes FestiRisque...\n');

// Vérifier que les fichiers d'icônes existent
const iphoneIcon = path.join(__dirname, '../resources/icon-iphone.png');
const androidIcon = path.join(__dirname, '../resources/icon-android.png');

if (!fs.existsSync(iphoneIcon)) {
  console.error('❌ Erreur: icon-iphone.png non trouvé dans resources/');
  console.log('📱 Veuillez placer l\'icône iPhone dans frontend/resources/icon-iphone.png');
  process.exit(1);
}

if (!fs.existsSync(androidIcon)) {
  console.error('❌ Erreur: icon-android.png non trouvé dans resources/');
  console.log('🤖 Veuillez placer l\'icône Android dans frontend/resources/icon-android.png');
  process.exit(1);
}

try {
  // Générer les icônes iOS
  console.log('📱 Génération des icônes iOS...');
  execSync('npx capacitor-assets generate --config capacitor-assets-ios.config.json --ios', {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });
  console.log('✅ Icônes iOS générées avec succès!\n');

  // Générer les icônes Android
  console.log('🤖 Génération des icônes Android...');
  execSync('npx capacitor-assets generate --config capacitor-assets-android.config.json --android', {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });
  console.log('✅ Icônes Android générées avec succès!\n');

  // Générer les icônes PWA (utilise l'icône iPhone par défaut)
  console.log('🌐 Génération des icônes PWA...');
  execSync('npx capacitor-assets generate --config capacitor-assets-ios.config.json --pwa', {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });
  console.log('✅ Icônes PWA générées avec succès!\n');

  console.log('🎉 Toutes les icônes ont été générées avec succès!');
  console.log('\n📋 Prochaines étapes:');
  console.log('1. Vérifiez les icônes générées dans les dossiers appropriés');
  console.log('2. Compilez l\'application: npm run build');
  console.log('3. Synchronisez avec Capacitor: npx cap sync');
  console.log('4. Construisez l\'APK: npx cap build android');

} catch (error) {
  console.error('❌ Erreur lors de la génération des icônes:', error.message);
  console.log('\n💡 Solutions possibles:');
  console.log('- Installez capacitor-assets: npm install -g @capacitor/assets');
  console.log('- Vérifiez que les images sont au bon format PNG');
  console.log('- Assurez-vous que les images font au moins 1024x1024 pixels');
  process.exit(1);
} 