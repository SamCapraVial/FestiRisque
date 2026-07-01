#!/usr/bin/env node

/**
 * Script de mise à jour de version FestiRisque (Mode simplifié)
 * Met à jour uniquement les versions sans notes complexes
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Fonction pour incrémenter la version
function incrementVersion(version) {
  const parts = version.split('.');
  parts[2] = (parseInt(parts[2]) + 1).toString();
  return parts.join('.');
}

// Fonction pour obtenir la version actuelle depuis package.json
function getCurrentVersion() {
  try {
    const packageJsonPath = path.resolve(__dirname, '../package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    return packageJson.version || '2.3.10';
  } catch (error) {
    console.error('❌ Erreur lecture package.json, version par défaut utilisée');
    return '2.3.10';
  }
}

// Fonction principale simplifiée
async function main() {
  console.log('📝 Mise à jour de version FestiRisque (Mode simplifié)');
  
  const currentVersion = getCurrentVersion();
  const newVersion = incrementVersion(currentVersion);
  
  console.log(`Version actuelle: ${currentVersion}`);
  console.log(`Nouvelle version: ${newVersion}`);
  
  // Mettre à jour la version dans package.json
  try {
    const packageJsonPath = path.resolve(__dirname, '../package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    packageJson.version = newVersion;
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
    console.log(`📦 Version mise à jour dans package.json: ${newVersion}`);
  } catch (error) {
    console.error('❌ Erreur mise à jour package.json:', error);
  }
  
  // Mettre à jour la version dans manifest.webmanifest
  try {
    const manifestPath = path.resolve(__dirname, '../public/manifest.webmanifest');
    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      manifest.version = newVersion;
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
      console.log(`📋 Version mise à jour dans manifest.webmanifest: ${newVersion}`);
    }
  } catch (error) {
    console.error('❌ Erreur mise à jour manifest:', error);
  }
  
  // Mettre à jour la version dans le Service Worker
  try {
    const swPath = path.resolve(__dirname, '../public/sw.js');
    if (fs.existsSync(swPath)) {
      let swContent = fs.readFileSync(swPath, 'utf8');
      swContent = swContent.replace(
        /const CACHE_VERSION = '[^']+';/,
        `const CACHE_VERSION = '${newVersion}';`
      );
      const timestamp = Date.now();
      swContent = swContent.replace(
        /const APP_TIMESTAMP = \d+;/,
        `const APP_TIMESTAMP = ${timestamp};`
      );
      fs.writeFileSync(swPath, swContent, 'utf8');
      console.log(`🔧 Service Worker mis à jour: ${newVersion}`);
    }
  } catch (error) {
    console.error('❌ Erreur mise à jour SW:', error);
  }
  
  // Mettre à jour la version dans App.vue (pour la détection du toast)
  try {
    const appPath = path.resolve(__dirname, '../src/App.vue');
    if (fs.existsSync(appPath)) {
      let appContent = fs.readFileSync(appPath, 'utf8');
      appContent = appContent.replace(
        /let currentVersion = '[^']+';/,
        `let currentVersion = '${newVersion}';`
      );
      fs.writeFileSync(appPath, appContent, 'utf8');
      console.log(`🎯 Version mise à jour dans App.vue: ${newVersion}`);
    }
  } catch (error) {
    console.error('❌ Erreur mise à jour App.vue:', error);
  }
  
  console.log(`\n✅ Versions mises à jour vers ${newVersion}`);
  console.log(`✨ Le toast "Mise à jour effectuée" apparaîtra pour les utilisateurs !`);
  
  // Continuer avec le build
  console.log('\n🚀 Lancement du build...');
  try {
    execSync('npm run build', { stdio: 'inherit' });
    console.log('\n✅ Build terminé avec succès!');
    console.log(`🎉 Version ${newVersion} prête pour la production !`);
  } catch (error) {
    console.error('\n❌ Erreur lors du build:', error);
    process.exit(1);
  }
}

main();