<template>
  <div class="app-container">
    <!-- Sélecteur de thème global -->
    <ThemeSelector />
    
    <div class="main-app">
      <header class="app-header">
        <div class="header-content">
          <button v-if="$route.name === 'Themes'" class="back-button" @click="goHome" aria-label="Retour à l'accueil">
            <span class="back-icon">←</span>
          </button>
          <button v-else class="menu-button" @click="toggleMenu" aria-label="Menu principal">
            <span class="menu-icon">☰</span>
          </button>
          
          <h1 class="header-title">FestiRisque</h1>
          
          <!-- Bouton direct vers les thèmes dans la barre de navigation -->
          <button v-if="$route.name !== 'Themes'" class="theme-button" @click="goToThemes" aria-label="Changer de thème">
            <span class="theme-icon">🎨</span>
          </button>
        </div>
      </header>
      
      <div class="side-menu" :class="{ 'menu-open': menuOpen && $route.name !== 'Themes' }">
        <div class="menu-header">
          <h2 class="menu-title">Menu</h2>
          <button class="close-menu-button" @click="toggleMenu">×</button>
        </div>
        <div class="menu-items">
          <router-link to="/" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">🏠</span>
            <span class="menu-item-label">Accueil</span>
          </router-link>
          <router-link to="/substances" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">💊</span>
            <span class="menu-item-label">Substances</span>
          </router-link>
          <router-link to="/conseils" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">ℹ️</span>
            <span class="menu-item-label">Interactions</span>
          </router-link>
          <router-link to="/historique-consommation" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">📊</span>
            <span class="menu-item-label">Historique Consommation</span>
          </router-link>
          <router-link to="/formation" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">🎓</span>
            <span class="menu-item-label">Formation</span>
          </router-link>
          <router-link to="/ressources" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">📚</span>
            <span class="menu-item-label">Ressources</span>
          </router-link>
          <router-link to="/checklist" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">✓</span>
            <span class="menu-item-label">Checklist Soirée</span>
          </router-link>
          <router-link to="/mini-jeux" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">🎮</span>
            <span class="menu-item-label">Mini Jeux</span>
          </router-link>
          <router-link to="/glossaire" class="menu-item" active-class="active" @click="closeMenu">
            <span class="menu-item-icon">📖</span>
            <span class="menu-item-label">Glossaire Festif</span>
          </router-link>
          
          <!-- Section pour la personnalisation -->
          <div class="menu-section">
            <span class="menu-section-title">Personnalisation</span>
            <router-link to="/themes" class="menu-item" active-class="active" @click="closeMenu">
              <span class="menu-item-icon">🎨</span>
              <span class="menu-item-label">Thèmes</span>
            </router-link>
          </div>
          
          <!-- Section pour les informations légales -->
          <div class="menu-section">
            <span class="menu-section-title">Informations</span>
            <router-link to="/mentions-legales" class="menu-item" active-class="active" @click="closeMenu">
              <span class="menu-item-icon">📋</span>
              <span class="menu-item-label">Mentions légales</span>
            </router-link>
            <router-link to="/politique-confidentialite" class="menu-item" active-class="active" @click="closeMenu">
              <span class="menu-item-icon">🔒</span>
              <span class="menu-item-label">Confidentialité</span>
            </router-link>
          </div>
          

        </div>
      </div>
      
      <div class="menu-overlay" v-if="menuOpen && $route.name !== 'Themes'" @click="closeMenu"></div>
      
      <main class="app-content">
        <router-view></router-view>
      </main>
      
      <!-- Composant d'installation PWA -->
      <InstallPWA />
      
      <!-- Composant de consentement aux cookies -->
      <CookieConsent />
      
      <!-- Toast de mise à jour discret -->
      <UpdateToast ref="updateToast" />
    </div>
  </div>
</template>

<script>
import InstallPWA from './components/InstallPWA.vue';
import { registerSW } from 'virtual:pwa-register';
import CookieConsent from './components/CookieConsent.vue';
import ThemeSelector from './components/ThemeSelector.vue';
import UpdateToast from './components/UpdateToast.vue';

export default {
  name: 'App',
  components: {
    InstallPWA,
    CookieConsent,
    ThemeSelector,
    UpdateToast
  },
  data() {
    return {
      menuOpen: false
    };
  },
  mounted() {
    // **NOUVELLE SECTION : Protection contre l'écran blanc**
    this.initializeAppSafely();
    
    // **DÉTECTION DISCRÈTE DES MISES À JOUR**
    this.checkForUpdatesQuietly();
  },
  methods: {
    async initializeAppSafely() {
      try {
        // **GESTION SPÉCIALE MOBILE**
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const urlParams = new URLSearchParams(window.location.search);
        const mobileMode = urlParams.get('mobile_safe') || urlParams.get('mobile_clean') || urlParams.get('mobile_error_recovery');
        
        if (isMobile) {
          console.log('📱 INITIALISATION MOBILE AVEC NOTIFICATIONS');
          
          // Sur mobile, activer uniquement les notifications (pas de mises à jour PWA)
          window.DISABLE_PWA_FEATURES = true; // Désactiver seulement les mises à jour PWA
          window.MOBILE_SAFE_MODE = true;
          
          // Si on arrive avec un paramètre de récupération mobile, nettoyer tout
          if (mobileMode) {
            console.log('🧹 Mode de récupération mobile activé');
            await this.performMobileEmergencyCleanup();
            
            // Supprimer le paramètre de l'URL
            window.history.replaceState({}, document.title, window.location.pathname);
          }

          this.setupMobileStateMonitoring();
        } else {
          // Initialisation normale pour desktop
        }
        
        console.log('✅ Application initialisée avec succès');
      } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation de l\'app:', error);
        
        // En cas d'erreur, forcer le mode mobile safe
        await this.forceInitializeBasicMode();
      }
    },
    
    async performMobileEmergencyCleanup() {
      console.log('🚨 NETTOYAGE D\'URGENCE MOBILE...');
      
      try {
        // 1. Nettoyer les stockages sur mobile
        localStorage.clear();
        sessionStorage.clear();
        
        // 2. Supprimer toutes les bases de données
        if ('indexedDB' in window) {
          try {
            const databases = ['FestiRisqueDB', 'festirisque', 'workbox'];
            for (let dbName of databases) {
              await new Promise((resolve) => {
                const deleteReq = indexedDB.deleteDatabase(dbName);
                deleteReq.onsuccess = () => resolve();
                deleteReq.onerror = () => resolve(); // Ignorer les erreurs
                setTimeout(() => resolve(), 500); // Timeout court
              });
            }
            console.log('🗑️ Bases de données mobiles supprimées');
          } catch (e) {
            console.warn('⚠️ Erreur suppression DB mobile ignorée');
          }
        }
        
        // 3. Désinstaller tous les Service Workers
        if ('serviceWorker' in navigator) {
          try {
            const registrations = await navigator.serviceWorker.getRegistrations();
            for (let registration of registrations) {
              await registration.unregister();
              console.log('🗑️ Service Worker mobile désinstallé');
            }
          } catch (e) {
            console.warn('⚠️ Erreur désinstallation SW mobile ignorée');
          }
        }
        
        // 4. Nettoyer tous les caches
        if ('caches' in window) {
          try {
            const cacheNames = await caches.keys();
            for (let cacheName of cacheNames) {
              await caches.delete(cacheName);
              console.log('🗑️ Cache mobile supprimé:', cacheName);
            }
          } catch (e) {
            console.warn('⚠️ Erreur nettoyage cache mobile ignorée');
          }
        }
        
        console.log('✅ Nettoyage d\'urgence mobile terminé');
        
      } catch (error) {
        console.error('❌ Erreur nettoyage d\'urgence mobile:', error);
      }
    },
    
    initializeMobileSafeMode() {
      console.log('📱 Initialisation mode mobile sécurisé...');
      
      try {
        // Version simplifiée sans Service Worker ni systèmes complexes
        // Pas de notifications ni de mises à jour sur mobile
        console.log('📱 Mode mobile : notifications et mises à jour désactivées');
        
        // Ajouter une surveillance de l'état mobile
        this.setupMobileStateMonitoring();
        
        console.log('✅ Mode mobile sécurisé initialisé');
        
      } catch (error) {
        console.error('❌ Erreur init mode mobile:', error);
        this.forceInitializeBasicMode();
      }
    },
    
    setupMobileStateMonitoring() {
      // Surveiller les changements de visibilité sur mobile
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          console.log('📱 App mobile revenue au premier plan');
          
          // Vérifier que l'app fonctionne toujours
          setTimeout(() => {
            if (!document.querySelector('.app-container')) {
              console.error('🚨 Structure app corrompue détectée');
              window.location.reload();
            }
          }, 500);
        }
      });
      
      // Surveiller les erreurs critiques sur mobile
      window.addEventListener('error', (event) => {
        if (event.error && (
          event.error.message.includes('Loading') ||
          event.error.message.includes('chunk') ||
          event.error.message.includes('Failed to fetch')
        )) {
          console.error('🚨 Erreur critique mobile:', event.error);
          
          // Recharger automatiquement en mode safe
          setTimeout(() => {
            window.location.href = window.location.origin + '/?mobile_safe=1';
          }, 1000);
        }
      });
    },
    
    async forceInitializeBasicMode() {
      console.log('🔧 INITIALISATION FORCÉE MODE BASIQUE...');
      
      try {
        // Mode ultra-basique : juste l'essentiel
        this.menuOpen = false;
        
        // Nettoyer tout ce qui peut causer des problèmes
        // window.DISABLE_SERVICE_WORKER = true; // ❌ SUPPRIMÉ pour garder les notifications
        window.DISABLE_PWA_FEATURES = true;
        window.MOBILE_SAFE_MODE = true;
        
        console.log('✅ Mode basique forcé initialisé');
        
      } catch (error) {
        console.error('❌ Erreur mode basique forcé:', error);
        
        // En dernier recours, proposer un rechargement manuel
        setTimeout(() => {
          if (confirm('⚠️ L\'application rencontre des difficultés graves.\n\nVoulez-vous recharger complètement ?')) {
            window.location.reload();
          }
        }, 2000);
      }
    },
    
    async setupServiceWorkerForNotifications() {
      // **🔧 AUTO-RÉPARATION AUTOMATIQUE POUR TOUS LES UTILISATEURS**
      
      const isDevelopment = window.location.hostname === 'localhost' || 
                          window.location.hostname === '127.0.0.1' || 
                          window.location.port === '3000';
      
      if (isDevelopment) {
        console.log('🚫 Service Worker désactivé en mode développement');
        return;
      }
      
      console.log('🔧 Configuration Service Worker avec auto-réparation...');
      
      if (!('serviceWorker' in navigator)) {
        console.error('❌ Service Worker non supporté');
        return;
      }
      
      try {
                 // **🚀 ÉTAPE 1 : FORCER LA RÉPARATION À CHAQUE DÉMARRAGE**
         console.log('🔧 Vérification et réparation automatique du Service Worker...');
         
         const existingRegistration = await navigator.serviceWorker.getRegistration();
         
         if (existingRegistration) {
           console.log('🔍 Service Worker existant détecté, test de communication...');
           
           // Test rapide de communication (2 secondes max)
           const isResponsive = await this.testServiceWorkerCommunication(existingRegistration);
           
           if (!isResponsive) {
             console.log('💀 Service Worker zombie détecté ! Auto-réparation...');
             await this.performAutoRepair();
           } else {
             // **🔧 MÊME SI RESPONSIVE, VÉRIFIER LA VERSION**
             const swVersion = await this.getServiceWorkerVersion(existingRegistration);
             const expectedVersion = '2.3.37';
             
             if (swVersion !== expectedVersion) {
               console.log(`🔄 Version SW obsolète (${swVersion} vs ${expectedVersion}), mise à jour...`);
               await this.performAutoRepair();
             } else {
               console.log('✅ Service Worker existant fonctionne correctement');
             }
           }
         } else {
           console.log('📡 Aucun Service Worker existant, installation...');
         }
        
         // **🚀 ÉTAPE 2 : S'APPUYER SUR VitePWA (virtual:pwa-register) POUR L'ENREGISTREMENT**
         // Le SW est géré par VitePWA (virtual:pwa-register). Pas d'enregistrement manuel ici.
         const registration = await navigator.serviceWorker.ready;
         console.log('✅ Service Worker prêt (VitePWA):', registration);
        
        // **🚀 ÉTAPE 3 : ATTENDRE QU'IL SOIT ACTIF ET LE TESTER**
        await this.waitForServiceWorkerActivation(registration);
        
                 // **🚀 ÉTAPE 4 : TEST FINAL DE COMMUNICATION AVEC RETRY**
         let finalTest = await this.testServiceWorkerCommunication(registration);
         
         // Si le test échoue, essayer une fois de plus après réparation
         if (!finalTest) {
           console.log('⚠️ Premier test échoué, tentative de réparation...');
           await this.performAutoRepair();
           
            // Attendre que VitePWA redéploie le SW puis retester
            const newRegistration = await navigator.serviceWorker.ready;
            await this.waitForServiceWorkerActivation(newRegistration);
            finalTest = await this.testServiceWorkerCommunication(newRegistration);
         }
         
         if (finalTest) {
           console.log('🎉 Service Worker opérationnel et testé !');
         } else {
           console.error('❌ Service Worker ne répond toujours pas après réparation');
           // Marquer comme défaillant mais ne pas recharger (pour éviter les boucles)
           window.SW_COMMUNICATION_FAILED = true;
         }
        
      } catch (error) {
        console.error('❌ Erreur configuration Service Worker:', error);
        await this.performAutoRepair();
      }

      // ✅ Écouter UNIQUEMENT les messages du Service Worker pour les notifications
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('message', (event) => {
          console.log('📬 Message SW reçu:', event.data);
          
          const { type, data } = event.data;
          
          // Traiter uniquement les notifications de mode soirée
          if (type === 'SHOW_NOTIFICATION_POPUP') {
            this.showNotificationPopup(data.title || 'Mode Soirée', data.message);
          }
          
          // Ignorer complètement les messages de mise à jour PWA
          if (type === 'FORCE_RELOAD' || type === 'UPDATE_AVAILABLE') {
            console.log('🚫 Message de mise à jour PWA ignoré:', type);
            return;
          }
        });
      }
      
      console.log('✅ Service Worker configuré uniquement pour les notifications');
    },
    
    // ✅ setupAutoUpdate ET setupPWAUpdateChecks SUPPRIMÉES (plus de mise à jour PWA)

    // ✅ handleSWForceReload SUPPRIMÉ (pas de mise à jour automatique)

    // ✅ TOUTES LES MÉTHODES DE MISE À JOUR SUPPRIMÉES

    // ✅ showQuickNotification SUPPRIMÉE (utilisée pour les mises à jour PWA)
    toggleMenu() {
      this.menuOpen = !this.menuOpen;
      if (this.menuOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    },
    closeMenu() {
      this.menuOpen = false;
      document.body.style.overflow = '';
    },
    goHome() {
      this.$router.push('/');
    },
    goToThemes() {
      this.$router.push('/themes');
    },
    // ✅ MÉTHODES DE POPUP DE MISE À JOUR SUPPRIMÉES

    // ✅ SYSTÈME DE DÉTECTION DISCRÈTE DES MISES À JOUR
    async checkForUpdatesQuietly() {
      try {
        // Récupérer la version actuelle stockée
        const storedVersion = localStorage.getItem('festirisque_app_version');
        
        // Récupérer la version du Service Worker (si disponible)
        let currentVersion = '2.3.100'; // Version par défaut
        
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          try {
            // Essayer de récupérer la version du SW
            const swResponse = await fetch('/sw.js');
            const swText = await swResponse.text();
            const versionMatch = swText.match(/CACHE_VERSION = '([^']+)'/);
            if (versionMatch) {
              currentVersion = versionMatch[1];
            }
          } catch (e) {
            console.log('📱 Version SW non accessible (normal sur mobile)');
          }
        }
        
        console.log('🔍 Vérification version:', { stored: storedVersion, current: currentVersion });
        
        // Si c'est la première visite ou si la version a changé
        if (storedVersion && storedVersion !== currentVersion) {
          console.log('✨ Nouvelle version détectée:', currentVersion);
          
          // Attendre que le composant soit prêt
          this.$nextTick(() => {
            if (this.$refs.updateToast) {
              this.$refs.updateToast.show();
              console.log('🎉 Toast de mise à jour affiché');
            }
          });
        }
        
        // Sauvegarder la version actuelle
        localStorage.setItem('festirisque_app_version', currentVersion);
        
      } catch (error) {
        console.error('❌ Erreur vérification mise à jour:', error);
        // En cas d'erreur, ne rien faire (silencieux)
      }
    },
    
    // (suppression de l'auto-réparation / communication SW dédiée au mode soirée)
  }
};
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

:root {
  --primary-color: #5562EC;
  --secondary-color: #7E77F6;
  --accent-color: #FF6B6B;
  --dark-bg: #1E1E2E;
  --card-bg: #262636;
  --light-text: #FFFFFF;
  --dim-text: rgba(255, 255, 255, 0.7);
  --border-radius: 16px;
  --shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  --header-height: 60px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

body {
  font-family: 'Inter', sans-serif;
  background-color: var(--dark-bg);
  color: var(--light-text);
  margin: 0;
  padding: 0;
  min-height: 100vh;
  overflow-x: hidden;
  /* Support pour les appareils avec encoche (iPhone X+) */
  padding-top: env(safe-area-inset-top);
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  margin: 0;
  padding: 0;
  /* Assurer que l'app prend toute la hauteur disponible */
  height: 100vh;
  height: 100dvh; /* Support pour la hauteur dynamique sur mobile */
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 70px; /* Pour laisser de la place pour la navbar */
}

button {
  font-family: 'Inter', sans-serif;
}

a {
  color: inherit;
  text-decoration: none;
}

/* Main App Structure */
.main-app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.app-header {
  background-color: var(--dark-bg);
  height: var(--header-height);
  padding: 0 1rem;
  display: flex;
  align-items: center;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  /* Support pour les appareils avec encoche */
  padding-top: env(safe-area-inset-top);
  padding-left: max(1rem, env(safe-area-inset-left));
  padding-right: max(1rem, env(safe-area-inset-right));
  /* Assurer que la barre reste au dessus de tout */
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.header-content {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
}

.back-button, .menu-button {
  background: transparent;
  border: none;
  color: var(--light-text);
  font-size: 1.5rem;
  cursor: pointer;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s, transform 0.1s;
  flex-shrink: 0;
}

.back-button:hover, .menu-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
  transform: scale(1.05);
}

.back-button:active, .menu-button:active {
  transform: scale(0.95);
}

.header-title {
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--light-text);
  letter-spacing: 0.5px;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  user-select: none;
}

.theme-button {
  background: transparent;
  border: none;
  color: var(--light-text);
  font-size: 1.3rem;
  cursor: pointer;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s, transform 0.1s;
  flex-shrink: 0;
}

.theme-button:hover {
  background-color: rgba(126, 119, 246, 0.2);
  transform: scale(1.05);
}

.theme-button:active {
  transform: scale(0.95);
}

.app-content {
  flex: 1;
  padding-top: calc(var(--header-height) + env(safe-area-inset-top));
  overflow-y: auto;
  opacity: 1;
  height: calc(100vh - var(--header-height) - env(safe-area-inset-top));
  height: calc(100dvh - var(--header-height) - env(safe-area-inset-top));
  -webkit-overflow-scrolling: touch;
  /* Améliorer les performances de scroll sur mobile */
  overscroll-behavior: contain;
}

/* Side Menu */
.side-menu {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 280px;
  background-color: var(--card-bg);
  z-index: 100;
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  /* Support pour les appareils avec encoche */
  padding-top: calc(var(--header-height) + env(safe-area-inset-top));
}

.menu-open {
  transform: translateX(0);
}

.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 90;
}

.menu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: -1rem; /* Compenser le padding-top du menu */
}

.menu-title {
  font-size: 1.2rem;
  font-weight: 600;
}

.close-menu-button {
  background: transparent;
  border: none;
  color: var(--dim-text);
  font-size: 1.5rem;
  cursor: pointer;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.close-menu-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--light-text);
}

.menu-items {
  padding: 1rem 0;
  overflow-y: auto;
  flex: 1;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 1rem 1.5rem;
  color: var(--dim-text);
  text-decoration: none;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.menu-item:hover {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--light-text);
}

.menu-item.active {
  color: var(--primary-color);
  background-color: rgba(93, 105, 227, 0.1);
  border-left-color: var(--primary-color);
}

.menu-item-icon {
  font-size: 1.2rem;
  margin-right: 1rem;
  width: 24px;
  text-align: center;
}

.menu-item-label {
  font-size: 1rem;
  font-weight: 500;
}

.menu-section {
  margin-top: 0.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 0.5rem;
}

.menu-section-title {
  display: block;
  padding: 0.5rem 1.5rem;
  color: var(--secondary-color);
  font-weight: 600;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

/* Media Queries */
@media (min-width: 768px) {
  .app-container {
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
    box-shadow: 0 0 30px rgba(0, 0, 0, 0.2);
    height: 100vh;
    overflow: hidden;
  }
  
  .app-header {
    max-width: 500px;
    left: 50%;
    transform: translateX(-50%);
  }
  
  .app-content {
    height: calc(100vh - var(--header-height));
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
}

/* Amélioration pour les petits écrans */
@media (max-width: 480px) {
  .header-title {
    font-size: 1.2rem;
  }
  
  .theme-button, .menu-button, .back-button {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
  }
  
  .theme-button .theme-icon {
    font-size: 1.1rem;
  }
}

/* Support pour les appareils avec encoche en paysage */
@media (orientation: landscape) and (max-height: 500px) {
  :root {
    --header-height: 50px;
  }
  
  .app-header {
    height: var(--header-height);
  }
  
  .header-title {
    font-size: 1.2rem;
  }
}

@media (max-width: 768px) {
  .mobile-nav-bar {
    padding-left: max(1rem, env(safe-area-inset-left));
    padding-right: max(1rem, env(safe-area-inset-right));
    padding-bottom: max(1rem, env(safe-area-inset-bottom));
  }
  
  .nav-button {
    font-size: 1.2rem;
  }
  
  .nav-button span {
    font-size: 0.7rem;
  }
}

/* ✅ Animations pour notifications de mise à jour */
@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.update-notification {
  animation: slideIn 0.3s ease-out, pulse 2s infinite 1s;
}

/* Animation pour le spinner de chargement */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.loading-spinner {
  animation: spin 1s linear infinite;
}
</style>
