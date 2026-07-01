import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { initializeTheme } from './utils/themes.js'
import { registerServiceWorker, checkForUpdatesOnStartup } from './registerSW.js'

// **DÉTECTION MOBILE POUR ULTRA-SIMPLIFICATION**
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

console.log('📱 Initialisation app - Mobile:', isMobile);

// **INITIALISATION MOBILE AVEC NOTIFICATIONS**
if (isMobile) {
  console.log('📱 MODE MOBILE AVEC NOTIFICATIONS ACTIVÉ');
  
  // Marquer le mode mobile pour tous les composants
  window.MOBILE_SAFE_MODE = true;
  // ✅ GARDER SERVICE WORKER POUR LES NOTIFICATIONS
  // window.DISABLE_SERVICE_WORKER = true; // ❌ SUPPRIMÉ !
  window.DISABLE_PWA_FEATURES = true; // Désactiver seulement les popups PWA
  window.DISABLE_ANALYTICS = true;
  
  // Création et montage ultra-simple
  const app = createApp(App);
  app.use(router);
  
  // Montage immédiat sans attendre quoi que ce soit
  app.mount('#app');
  
  // Enregistrer le Service Worker PWA principal avec vérification auto des mises à jour
  registerServiceWorker();
  
  // Démarrer la vérification des mises à jour
  setTimeout(() => checkForUpdatesOnStartup(), 3000);
  
  console.log('✅ App mobile ultra-simple montée avec vérification auto-update');
  
} else {
  console.log('💻 MODE DESKTOP COMPLET');
  
  // Initialiser les thèmes
  initializeTheme();
  
  // App desktop standard (Analytics géré dans index.html)
  const app = createApp(App);
  app.use(router);
  app.mount('#app');
  
  // Enregistrer le Service Worker PWA principal avec vérification auto des mises à jour
  registerServiceWorker();
  
  // Démarrer la vérification des mises à jour
  setTimeout(() => checkForUpdatesOnStartup(), 3000);
  
  console.log('✅ App desktop montée avec vérification auto-update');
}