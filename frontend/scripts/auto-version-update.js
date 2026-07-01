#!/usr/bin/env node

/**
 * Script de mise à jour automatique de version FestiRisque
 * Met à jour la version dans tous les fichiers nécessaires sans interaction
 */

const fs = require('fs');
const path = require('path');

// Version actuelle (à incrémenter manuellement)
const NEW_VERSION = '2.3.1';

// Fichiers à mettre à jour avec leurs patterns
const FILES_TO_UPDATE = [
  {
    file: 'package.json',
    pattern: '"version": "([^"]+)"',
    replacement: `"version": "${NEW_VERSION}"`
  },
  {
    file: 'public/manifest.webmanifest',
    pattern: '"version": "([^"]+)"',
    replacement: `"version": "${NEW_VERSION}"`
  },
  {
    file: 'public/sw.js',
    pattern: "const CACHE_VERSION = '[^']+';",
    replacement: `const CACHE_VERSION = '${NEW_VERSION}';`
  },
  {
    file: 'src/utils/updateManager.js',
    pattern: "this\\.currentVersion = '[^']+';",
    replacement: `this.currentVersion = '${NEW_VERSION}';`
  }
];

console.log(`🚀 Mise à jour automatique vers la version ${NEW_VERSION}...`);

let updateCount = 0;
let errorCount = 0;

// Fonction pour mettre à jour un fichier
function updateFile(fileConfig) {
  const filePath = path.join(__dirname, '..', fileConfig.file);
  
  try {
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ Fichier non trouvé: ${fileConfig.file}`);
      return false;
    }
    
    const content = fs.readFileSync(filePath, 'utf8');
    const regex = new RegExp(fileConfig.pattern, 'g');
    
    if (!regex.test(content)) {
      console.warn(`⚠️ Pattern non trouvé dans: ${fileConfig.file}`);
      return false;
    }
    
    // Réinitialiser le regex pour le remplacement
    regex.lastIndex = 0;
    const newContent = content.replace(regex, fileConfig.replacement);
    
    if (newContent === content) {
      console.log(`ℹ️ Aucun changement nécessaire: ${fileConfig.file}`);
      return true;
    }
    
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`✅ Mis à jour: ${fileConfig.file}`);
    updateCount++;
    return true;
    
  } catch (error) {
    console.error(`❌ Erreur mise à jour ${fileConfig.file}:`, error.message);
    errorCount++;
    return false;
  }
}

// Mettre à jour tous les fichiers
console.log('📝 Mise à jour des fichiers...\n');

FILES_TO_UPDATE.forEach(fileConfig => {
  updateFile(fileConfig);
});

// Mettre à jour le timestamp dans le Service Worker
try {
  const swPath = path.join(__dirname, '..', 'public/sw.js');
  if (fs.existsSync(swPath)) {
    let swContent = fs.readFileSync(swPath, 'utf8');
    const timestamp = Date.now();
    
    swContent = swContent.replace(
      /const APP_TIMESTAMP = \d+;/,
      `const APP_TIMESTAMP = ${timestamp};`
    );
    
    fs.writeFileSync(swPath, swContent, 'utf8');
    console.log(`🕐 Timestamp mis à jour: ${timestamp}`);
    updateCount++;
  }
} catch (error) {
  console.error('❌ Erreur mise à jour timestamp:', error.message);
  errorCount++;
}

// Générer les notes de mise à jour automatiques
try {
  const updateNotesPath = path.join(__dirname, '..', 'src/utils/updateNotes.js');
  const date = new Date().toLocaleDateString('fr-FR');
  
  const updateNotesContent = `// Notes de mise à jour automatiques - Version ${NEW_VERSION}
export const currentVersion = '${NEW_VERSION}';

export const updateNotes = \`
<h3>Nouveautés :</h3>
<ul>
    <li><strong>✨ Nouveau :</strong> Mise à jour automatique à chaque ouverture</li>
    <li><strong>⚡ Amélioré :</strong> Détection de nouvelles versions en temps réel</li>
    <li><strong>🔄 Optimisé :</strong> Rechargement automatique sans action utilisateur</li>
    <li><strong>🧹 Nettoyage :</strong> Cache et stockage automatiquement mis à jour</li>
    <li><strong>📱 Mobile :</strong> Expérience améliorée sur tous les appareils</li>
</ul>
\`;

export const versionHistory = [
  {
    version: '${NEW_VERSION}',
    date: '${date}',
    features: [
      'Mise à jour automatique',
      'Détection en temps réel', 
      'Rechargement automatique',
      'Nettoyage intelligent',
      'Optimisations mobile'
    ]
  }
];
`;

  fs.writeFileSync(updateNotesPath, updateNotesContent, 'utf8');
  console.log(`📝 Notes de mise à jour générées`);
  updateCount++;
  
} catch (error) {
  console.error('❌ Erreur génération notes:', error.message);
  errorCount++;
}

// Résumé final
console.log('\n' + '='.repeat(50));
console.log(`🎯 Mise à jour automatique terminée !`);
console.log(`✅ Fichiers mis à jour: ${updateCount}`);
if (errorCount > 0) {
  console.log(`❌ Erreurs: ${errorCount}`);
}
console.log(`📦 Nouvelle version: ${NEW_VERSION}`);
console.log('='.repeat(50));

// Code de sortie
process.exit(errorCount > 0 ? 1 : 0); 