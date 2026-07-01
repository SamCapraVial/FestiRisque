<template>
  <div v-if="showInstallPrompt" class="install-pwa-overlay" @click="closePrompt">
    <div class="install-pwa-container" @click.stop>
      <div class="install-pwa-header">
        <div class="header-icon">📱</div>
        <h3>Installer FestiRisque</h3>
        <button @click="closePrompt" class="close-button" title="Plus tard">×</button>
      </div>
      
      <div class="install-pwa-body">
        <div class="benefits-list">
          <div class="benefit-item">
            <span class="benefit-icon">⚡</span>
            <span>Accès ultra-rapide</span>
          </div>
          <div class="benefit-item">
            <span class="benefit-icon">📱</span>
            <span>Comme une vraie app</span>
          </div>
          <div class="benefit-item">
            <span class="benefit-icon">🔒</span>
            <span>Fonctionne hors ligne</span>
          </div>
        </div>
        
        <p class="install-description">
          Installe FestiRisque sur ton écran d'accueil pour un accès instantané et une expérience optimisée !
        </p>
        
        <div class="install-buttons">
          <button @click="installPWA" class="install-button">
            <span class="button-icon">📥</span>
            Installer maintenant
          </button>
          <button @click="showInstructions = !showInstructions" class="instructions-toggle">
            {{ showInstructions ? '▲ Masquer aide' : '❓ Comment faire ?' }}
          </button>
        </div>
        
        <div v-if="showInstructions" class="install-instructions">
          <div v-if="isIOS" class="ios-instructions">
            <h4>📱 Instructions iPhone/iPad :</h4>
            <div class="instruction-steps">
              <div class="step">
                <span class="step-number">1</span>
                <span class="step-text">Appuie sur <strong>Partager</strong> <span class="icon">↑</span></span>
              </div>
              <div class="step">
                <span class="step-number">2</span>
                <span class="step-text">Sélectionne <strong>"Sur l'écran d'accueil"</strong></span>
              </div>
              <div class="step">
                <span class="step-number">3</span>
                <span class="step-text">Appuie sur <strong>"Ajouter"</strong></span>
              </div>
            </div>
          </div>
          <div v-else class="android-instructions">
            <h4>🤖 Instructions Android :</h4>
            <div class="instruction-steps">
              <div class="step">
                <span class="step-number">1</span>
                <span class="step-text">Appuie sur les 3 points <span class="icon">⋮</span> en haut</span>
              </div>
              <div class="step">
                <span class="step-number">2</span>
                <span class="step-text">Sélectionne <strong>"Installer l'application"</strong></span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="install-actions">
          <button @click="closePrompt" class="later-button">Plus tard</button>
          <button @click="dismissForever" class="never-button">Ne plus proposer</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'InstallPWA',
  data() {
    return {
      deferredPrompt: null,
      showInstallPrompt: false,
      showInstructions: false,
      isIOS: false
    }
  },
  mounted() {
    // Détecte si c'est un appareil iOS
    this.isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    
    // Initialiser la détection PWA améliorée
    this.initializePWADetection();
    
    // Initialisation des paramètres PWA
    this.initPWASettings();
    
    // Écouter les événements PWA
    this.setupInstallEventListeners();
    
    // Vérifier si c'est une première visite en mode PWA
    this.checkFirstPWAVisit();
    
    // Fonctions globales de test pour PWA
    window.showPWAPrompt = () => {
      this.showInstallPrompt = true;
      this.markPromptShown();
    };
    
    window.resetPWAPrompt = () => {
      localStorage.removeItem('pwaPromptLastShown');
      localStorage.removeItem('pwaPromptDismissed');
      localStorage.removeItem('pwaInstalled');
      localStorage.removeItem('pwaInstallTracked');
      this.showInstallPrompt = false;
      console.log('🔄 Prompts PWA réinitialisés');
    };
    
    window.checkPWAStatus = () => {
      const isPWA = this.isRunningAsPWA();
      const lastShown = localStorage.getItem('pwaPromptLastShown');
      const dismissed = localStorage.getItem('pwaPromptDismissed');
      const installed = localStorage.getItem('pwaInstalled');
      
      console.log('📱 État PWA:', {
        isPWA,
        lastShown: lastShown ? new Date(parseInt(lastShown)) : 'Jamais',
        dismissed,
        installed,
        shouldShow: this.shouldShowPrompt()
      });
    };


  },
  methods: {
    initializePWADetection() {
      console.log('📱 🚀 SYSTÈME D\'INSTALLATION PWA AUTOMATIQUE ACTIVÉ 🚀');
      console.log('📱 - Détecte automatiquement le mode web vs PWA');
      console.log('📱 - Propose l\'installation à chaque visite web (avec cooldown de 3 jours)');
      console.log('📱 - Pour tester manuellement : window.showPWAPrompt()');
      
      // ÉTAPE 1: Vérifier si on est déjà en mode PWA
      const isPWAMode = this.isRunningAsPWA();
      
      if (isPWAMode) {
        console.log('✅ Déjà en mode PWA, pas de prompt d\'installation');
        this.showInstallPrompt = false;
      this.trackPWAInstallation();
        
        // Tracker l'usage quotidien de l'app PWA
        setTimeout(() => {
          this.trackPWAUsage();
        }, 2000);
        return;
      }
      
      // ÉTAPE 2: On est en mode web normal, vérifier si on doit proposer l'installation
      console.log('🌐 Mode web normal détecté, vérification prompt d\'installation...');
      
      // Vérifier les conditions pour afficher le prompt
      this.checkShouldShowInstallPrompt();
      
      // ÉTAPE 3: Configurer les écouteurs d'événements
      this.setupInstallEventListeners();
    },
    
    isRunningAsPWA() {
      // Méthode robuste pour détecter si on est en mode PWA
      const displayMode = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone = window.navigator.standalone === true;
      const urlContainsPWA = window.location.search.includes('pwa=1');
      
      return displayMode || iosStandalone || urlContainsPWA;
    },
    
    checkShouldShowInstallPrompt() {
      const now = Date.now();
      const lastPromptTime = localStorage.getItem('pwaPromptLastShown');
      const promptDismissed = localStorage.getItem('pwaPromptDismissed');
      const pwaInstalled = localStorage.getItem('pwaInstalled');
      const promptFrequency = 3 * 24 * 60 * 60 * 1000; // 3 jours en millisecondes
      
      // Si l'app a déjà été installée, ne plus proposer
      if (pwaInstalled === 'true') {
        console.log('✅ PWA déjà installée, pas de prompt nécessaire');
        return;
      }
      
      // Si l'utilisateur a définitivement refusé, ne plus proposer
      if (promptDismissed === 'forever') {
        console.log('❌ L\'utilisateur a définitivement refusé l\'installation PWA');
        return;
      }
      
      // Si le prompt a été affiché récemment, attendre
      if (lastPromptTime && (now - parseInt(lastPromptTime)) < promptFrequency) {
        const remainingTime = promptFrequency - (now - parseInt(lastPromptTime));
        const remainingDays = Math.ceil(remainingTime / (24 * 60 * 60 * 1000));
        console.log(`⏰ Prompt PWA pas encore dû (dans ${remainingDays} jours)`);
        return;
      }
      
      // Vérifier si c'est compatible avec PWA
      if (!this.isPWACompatible()) {
        console.log('❌ Navigateur non compatible PWA');
        return;
      }
      
      // Conditions remplies, programmer l'affichage du prompt
      this.scheduleInstallPrompt();
    },
    
    isPWACompatible() {
      // Vérifier la compatibilité PWA
      const hasServiceWorker = 'serviceWorker' in navigator;
      const hasManifest = document.querySelector('link[rel="manifest"]');
      const isHttps = location.protocol === 'https:' || location.hostname === 'localhost';
      
      return hasServiceWorker && hasManifest && isHttps;
    },
    
    scheduleInstallPrompt() {
      console.log('📅 Programmation du prompt d\'installation PWA...');
      
      // Pour iOS Safari, afficher immédiatement car pas d'événement beforeinstallprompt
      if (this.isIOS && this.isSafariMobile()) {
        setTimeout(() => {
          this.showInstallPrompt = true;
          this.markPromptShown();
        }, 3000); // 3 secondes après le chargement
      return;
    }

      // Pour les autres navigateurs, attendre l'événement beforeinstallprompt
      setTimeout(() => {
        if (!this.deferredPrompt && !this.isIOS) {
          // Si pas d'événement après 5 secondes sur non-iOS, forcer l'affichage
          console.log('⚠️ Pas d\'événement beforeinstallprompt, affichage forcé pour navigateur compatible');
          this.showInstallPrompt = true;
          this.markPromptShown();
        }
      }, 5000);
    },
    
    isSafariMobile() {
      return this.isIOS && 
             /Safari/.test(navigator.userAgent) && 
             !(/CriOS/.test(navigator.userAgent)) && 
             !(/FxiOS/.test(navigator.userAgent)) && 
             !(/OPiOS/.test(navigator.userAgent));
    },
    
    setupInstallEventListeners() {
      // Écoute l'événement beforeinstallprompt (Android/Chrome)
    window.addEventListener('beforeinstallprompt', (e) => {
        console.log('🎯 Événement beforeinstallprompt reçu');
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallPrompt = true;
        this.markPromptShown();
    });

    // Écoute l'événement appinstalled pour tracker les installations
    window.addEventListener('appinstalled', (e) => {
      console.log('🎉 PWA installée avec succès !');
        this.showInstallPrompt = false;
      this.trackPWAInstallation();
        // Marquer que l'utilisateur a installé pour ne plus proposer
        localStorage.setItem('pwaInstalled', 'true');
      });
    },
    
    markPromptShown() {
      localStorage.setItem('pwaPromptLastShown', Date.now().toString());
  },

    async installPWA() {
      if (!this.deferredPrompt) {
        // Si pas de prompt natif (iOS), montre les instructions
        this.showInstructions = true;
        // 🔥 NOUVEAU : Tracker les instructions iOS
        this.trackManualIOSInstall();
        return;
      }
      
      // Montre le prompt natif d'installation
      this.deferredPrompt.prompt();
      
      // Attend que l'utilisateur réponde au prompt
      const { outcome } = await this.deferredPrompt.userChoice;
      
      console.log('📱 Réponse utilisateur au prompt PWA:', outcome);
      
      // Si l'utilisateur a accepté, le tracking se fera via l'événement 'appinstalled'
      if (outcome === 'accepted') {
        console.log('✅ Utilisateur a accepté l\'installation PWA');
      } else {
        console.log('❌ Utilisateur a refusé l\'installation PWA');
      }
      
      // On n'a plus besoin du prompt différé
      this.deferredPrompt = null;
      
      // Cache le message après l'action
      this.showInstallPrompt = false;
    },
    closePrompt(dismissType = 'later') {
      this.showInstallPrompt = false;
      
      if (dismissType === 'forever') {
        // L'utilisateur ne veut plus jamais voir le prompt
        localStorage.setItem('pwaPromptDismissed', 'forever');
        console.log('❌ Utilisateur a définitivement refusé l\'installation PWA');
      } else {
        // L'utilisateur ferme juste pour le moment, sera reproposé dans 3 jours
        this.markPromptShown();
        console.log('⏰ Prompt PWA reporté de 3 jours');
      }
    },
    
    dismissForever() {
      this.closePrompt('forever');
    },

    // 🔥 NOUVELLES MÉTHODES POUR LE TRACKING PWA

    async trackPWAUsage() {
      // Tracker l'usage quotidien de l'app PWA
      const isPWA = this.isRunningAsPWA();
      if (!isPWA) return; // Seulement si on est en mode PWA
      
      const today = new Date().toISOString().split('T')[0];
      const lastUsageTracked = localStorage.getItem('pwaUsageTrackedDate');
      
      // Si déjà tracké aujourd'hui, pas besoin de re-tracker
      if (lastUsageTracked === today) return;
      
      try {
        console.log('📊 Tracking usage quotidien PWA avec API locale...');
        
        // 🎯 ENVOI VERS API locale Node/Express
        try {
          const response = await fetch('/api/pwa-usage', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              date: today,
              deviceType: this.detectDeviceType(navigator.userAgent),
              userAgent: navigator.userAgent
            })
          });

          if (response.ok) {
            const result = await response.json();
            console.log('✅ Usage PWA quotidien tracké avec API locale:', result);
          } else {
            console.warn('⚠️ Erreur API locale:', response.status);
          }
        } catch (error) {
          console.warn('⚠️ Erreur envoi API usage:', error);
        }

        // 🎯 GOOGLE ANALYTICS 4 - Event tracking (en parallèle)
        if (typeof gtag !== 'undefined') {
          gtag('event', 'pwa_usage', {
            event_category: 'PWA',
            event_label: 'Daily Usage',
            device_type: this.detectDeviceType(navigator.userAgent),
            session_date: today
          });
          
          console.log('✅ Usage PWA quotidien tracké avec Google Analytics');
        } else {
          console.warn('⚠️ Google Analytics non configuré');
        }

        localStorage.setItem('pwaUsageTrackedDate', today);
      } catch (error) {
        console.error('❌ Erreur tracking usage PWA:', error);
        localStorage.setItem('pwaUsageTrackedDate', today);
      }
    },

    detectDeviceType(userAgent) {
      const ua = userAgent.toLowerCase();
      
      if (ua.includes('iphone')) return 'iPhone';
      if (ua.includes('ipad')) return 'iPad';
      if (ua.includes('android') && ua.includes('mobile')) return 'Android Phone';
      if (ua.includes('android')) return 'Android Tablet';
      if (ua.includes('windows phone')) return 'Windows Phone';
      if (ua.includes('macintosh') || ua.includes('mac os x')) return 'Mac Desktop';
      if (ua.includes('windows')) return 'Windows Desktop';
      if (ua.includes('linux')) return 'Linux Desktop';
      
      return 'Unknown Device';
    },

    async trackPWAInstallation() {
      // Éviter les doublons - vérifier si déjà trackée
      const alreadyTracked = localStorage.getItem('pwaInstallTracked');
      if (alreadyTracked) {
        console.log('📊 Installation PWA déjà trackée');
        return;
      }

      try {
        console.log('📊 Tracking installation PWA...');
        
        // 🎯 ENVOI VERS API locale Node/Express
        try {
          const response = await fetch('/api/pwa-install', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json'
          },
          body: JSON.stringify({
              appVersion: '2.3.55',
              userAgent: navigator.userAgent,
              userLanguage: navigator.language,
              userPlatform: navigator.platform
          })
        });

        if (response.ok) {
          const result = await response.json();
            console.log('✅ Installation PWA trackée avec API locale:', result);
          } else {
            console.warn('⚠️ Erreur API locale:', response.status);
          }
        } catch (error) {
          console.warn('⚠️ Erreur envoi API:', error);
        }

        // 🎯 GOOGLE ANALYTICS 4 - Event tracking (en parallèle)
        if (typeof gtag !== 'undefined') {
          gtag('event', 'pwa_install', {
            event_category: 'PWA',
            event_label: 'Installation',
            app_version: '2.3.55',
            device_type: this.detectDeviceType(navigator.userAgent),
            user_language: navigator.language,
            user_platform: navigator.platform
          });
          
          console.log('✅ Installation PWA trackée avec Google Analytics');
        } else {
          console.warn('⚠️ Google Analytics non configuré');
        }
        
        // Marquer comme trackée pour éviter les doublons
        localStorage.setItem('pwaInstallTracked', 'true');
        localStorage.setItem('pwaInstallDate', new Date().toISOString());
      } catch (error) {
        console.error('❌ Erreur tracking installation PWA:', error);
        localStorage.setItem('pwaInstallTracked', 'true');
        localStorage.setItem('pwaInstallDate', new Date().toISOString());
      }
    },

    checkFirstPWAVisit() {
      // Vérifier si c'est la première fois qu'on visite en mode PWA
      const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                   window.navigator.standalone === true;
      
      if (isPWA) {
        const isFirstPWAVisit = !localStorage.getItem('pwaFirstVisitDone');
        
        if (isFirstPWAVisit) {
          console.log('🎉 Première visite détectée en mode PWA !');
          
          // Marquer la première visite
          localStorage.setItem('pwaFirstVisitDone', 'true');
          
          // Tracker l'installation si pas déjà fait
          if (!localStorage.getItem('pwaInstallTracked')) {
            setTimeout(() => {
              this.trackPWAInstallation();
            }, 2000); // Attendre 2s pour laisser l'app se charger
          }
        }
      }
    },

    // Tracker les installations manuelles iOS
    trackManualIOSInstall() {
      if (this.isIOS) {
        console.log('📱 Instructions iOS affichées - installation manuelle possible');
        
        // Marquer que l'utilisateur a vu les instructions
        localStorage.setItem('iOSInstructionsSeen', 'true');
        localStorage.setItem('iOSInstructionsDate', new Date().toISOString());
        
        // Vérifier régulièrement si l'app est devenue standalone (installée)
        this.startIOSInstallCheck();
      }
    },

    startIOSInstallCheck() {
      // Vérifier toutes les 5 secondes si l'app est devenue standalone
      const checkInterval = setInterval(() => {
        if (window.navigator.standalone === true) {
          console.log('🍎 Installation PWA iOS détectée !');
          
          // Tracker l'installation
          this.trackPWAInstallation();
          
          // Arrêter la vérification
          clearInterval(checkInterval);
        }
      }, 5000);
      
      // Arrêter après 2 minutes max
      setTimeout(() => {
        clearInterval(checkInterval);
      }, 120000);
    },



    // 🔧 NOUVELLES MÉTHODES DE INITIALISATION

         initPWASettings() {
       console.log('📱 🚀 SYSTÈME D\'INSTALLATION PWA AUTOMATIQUE ACTIVÉ 🚀');
       console.log('📱 - Détecte automatiquement le mode web vs PWA');
       console.log('📱 - Propose l\'installation à chaque visite web (avec cooldown de 3 jours)');
       console.log('📱 - Pour tester manuellement : window.showPWAPrompt()');
       
       // Initialiser la détection PWA améliorée
       this.initializePWADetection();
     },


  }
}
</script>

<style scoped>
.install-pwa-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(5px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  animation: fadeIn 0.3s ease-out;
}

.install-pwa-container {
  background: linear-gradient(145deg, var(--card-bg), rgba(93, 105, 227, 0.1));
  border: 2px solid var(--primary-color);
  border-radius: 20px;
  max-width: 420px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  animation: slideUpModal 0.4s ease-out;
  color: var(--light-text);
}

.install-pwa-header {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  padding: 1.5rem;
  border-radius: 18px 18px 0 0;
  text-align: center;
  position: relative;
}

.header-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  animation: bounce 2s infinite;
}

.install-pwa-header h3 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 700;
}

.close-button {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  font-size: 1.5rem;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.install-pwa-body {
  padding: 1.5rem;
}

.benefits-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.8rem;
  border-radius: 10px;
  border-left: 3px solid var(--primary-color);
}

.benefit-icon {
  font-size: 1.3rem;
}

.install-description {
  text-align: center;
  margin-bottom: 1.5rem;
  color: var(--dim-text);
  line-height: 1.5;
  font-size: 0.95rem;
}

.install-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.install-button {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  border: none;
  padding: 1rem 1.5rem;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(93, 105, 227, 0.4);
}

.install-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(93, 105, 227, 0.6);
}

.button-icon {
  font-size: 1.1rem;
}

.instructions-toggle {
  background: transparent;
  color: var(--primary-color);
  border: 2px solid var(--primary-color);
  padding: 0.8rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.instructions-toggle:hover {
  background: var(--primary-color);
  color: white;
}

.install-instructions {
  background: rgba(93, 105, 227, 0.1);
  border-radius: 15px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border: 1px solid rgba(93, 105, 227, 0.3);
}

.install-instructions h4 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1rem;
  color: var(--primary-color);
}

.instruction-steps {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.step {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.step-number {
  background: var(--primary-color);
  color: white;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.step-text {
  flex: 1;
  line-height: 1.4;
}

.icon {
  display: inline-block;
  font-weight: bold;
  color: var(--primary-color);
}

.install-actions {
  display: flex;
  gap: 0.8rem;
  justify-content: space-between;
}

.later-button {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: var(--dim-text);
  padding: 0.7rem 1.2rem;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
}

.later-button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.never-button {
  background: transparent;
  border: 1px solid #ff6b6b;
  color: #ff6b6b;
  padding: 0.7rem 1.2rem;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  font-size: 0.9rem;
}

.never-button:hover {
  background: #ff6b6b;
  color: white;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUpModal {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

@media (max-width: 480px) {
  .install-pwa-container {
    max-width: 350px;
    margin: 0.5rem;
  }
  
  .install-pwa-header {
    padding: 1.2rem;
  }
  
  .header-icon {
    font-size: 2rem;
  }
  
  .install-pwa-body {
    padding: 1.2rem;
  }
  
  .benefits-list {
    gap: 0.6rem;
  }
  
  .benefit-item {
    padding: 0.6rem;
  }
  
  .install-buttons {
    gap: 0.6rem;
  }
  
  .install-actions {
    flex-direction: column;
    gap: 0.6rem;
  }
}
</style>