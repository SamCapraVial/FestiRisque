/**
 * Gestionnaire de notifications adaptatif pour FestiRisque
 * Détecte automatiquement les capacités de l'appareil et choisit la meilleure stratégie
 */

export class NotificationManager {
  constructor() {
    this.capabilities = null;
    this.strategy = null;
    this.init();
  }

  /**
   * Initialise le gestionnaire en détectant les capacités
   */
  async init() {
    this.capabilities = await this.detectCapabilities();
    this.strategy = this.selectBestStrategy(this.capabilities);
    
    console.log('🔔 NotificationManager initialisé:', {
      capabilities: this.capabilities,
      strategy: this.strategy
    });
  }

  /**
   * Détecte toutes les capacités de notification de l'appareil
   */
  async detectCapabilities() {
    const isPWA = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isAndroid = /Android/.test(navigator.userAgent);
    const isMobile = isIOS || isAndroid;
    const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);

    // Test Service Worker
    const serviceWorkerSupported = 'serviceWorker' in navigator;
    let serviceWorkerRegistered = false;
    
    if (serviceWorkerSupported) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        serviceWorkerRegistered = !!registration;
      } catch (error) {
        console.warn('Erreur vérification SW:', error);
      }
    }

    // Test Notification API
    const notificationSupported = 'Notification' in window;
    const notificationPermission = notificationSupported ? Notification.permission : 'denied';

    // Test Web Audio API (pour sons de fallback)
    const audioSupported = 'AudioContext' in window || 'webkitAudioContext' in window;

    // Test Vibration API
    const vibrationSupported = 'vibrate' in navigator;

    // Test Push API (pour notifications avancées)
    const pushSupported = 'PushManager' in window;

    return {
      device: {
        isPWA,
        isIOS,
        isAndroid,
        isMobile,
        isSafari,
        userAgent: navigator.userAgent
      },
      serviceWorker: {
        supported: serviceWorkerSupported,
        registered: serviceWorkerRegistered
      },
      notifications: {
        supported: notificationSupported,
        permission: notificationPermission,
        pushSupported
      },
      fallback: {
        audioSupported,
        vibrationSupported,
        fullscreenSupported: document.fullscreenEnabled || document.webkitFullscreenEnabled
      }
    };
  }

  /**
   * Sélectionne la meilleure stratégie basée sur les capacités
   */
  selectBestStrategy(capabilities) {
    const { device, serviceWorker, notifications, fallback } = capabilities;

    // Stratégie 1: PWA Service Worker (le meilleur)
    if (device.isPWA && serviceWorker.supported && serviceWorker.registered && notifications.supported) {
      return {
        type: 'pwa-service-worker',
        name: 'Notifications PWA complètes',
        features: ['background', 'persistent', 'actions', 'icon', 'vibration'],
        reliability: 'high'
      };
    }

    // Stratégie 2: PWA Notification API basique
    if (device.isPWA && notifications.supported) {
      return {
        type: 'pwa-notification-api',
        name: 'Notifications PWA basiques',
        features: ['foreground', 'icon', 'vibration'],
        reliability: 'medium'
      };
    }

    // Stratégie 3: Notification API navigateur
    if (notifications.supported) {
      return {
        type: 'browser-notifications',
        name: 'Notifications navigateur',
        features: ['foreground', 'icon'],
        reliability: 'medium'
      };
    }

    // Stratégie 4: Fallback visuel + audio + vibration
    return {
      type: 'visual-fallback',
      name: 'Alertes visuelles + audio + vibration',
      features: [
        ...(fallback.audioSupported ? ['audio'] : []),
        ...(fallback.vibrationSupported ? ['vibration'] : []),
        'fullscreen', 'visual'
      ],
      reliability: 'guaranteed'
    };
  }

  /**
   * Demande les permissions selon la stratégie sélectionnée
   */
  async requestPermissions() {
    if (!this.capabilities || !this.strategy) {
      await this.init();
    }

    const { device } = this.capabilities;

    switch (this.strategy.type) {
      case 'pwa-service-worker':
      case 'pwa-notification-api':
      case 'browser-notifications':
        return await this.requestNotificationPermission();
      
      case 'visual-fallback':
        // Pas de permissions nécessaires pour le fallback
        return 'granted';
      
      default:
        return 'denied';
    }
  }

  /**
   * Demande la permission de notification avec messages adaptés
   */
  async requestNotificationPermission() {
    if (!('Notification' in window)) {
      return 'denied';
    }

    if (Notification.permission === 'granted') {
      return 'granted';
    }

    if (Notification.permission === 'denied') {
      // Afficher des instructions pour réactiver
      this.showPermissionInstructions();
      return 'denied';
    }

    const { device } = this.capabilities;
    
    // Message adapté selon l'appareil et la stratégie
    let message = this.getPermissionMessage();
    
    const userAccepts = confirm(message);
    
    if (userAccepts) {
      try {
        const permission = await Notification.requestPermission();
        
        if (permission === 'granted') {
          this.showSuccessMessage();
        } else {
          this.showPermissionInstructions();
        }
        
        return permission;
      } catch (error) {
        console.error('Erreur demande permission:', error);
        return 'denied';
      }
    }
    
    return 'denied';
  }

  /**
   * Génère un message de demande de permission adapté
   */
  getPermissionMessage() {
    const { device } = this.capabilities;
    const strategyName = this.strategy.name;

    if (device.isIOS && device.isPWA) {
      return `🍎 NOTIFICATIONS iOS PWA\n\n` +
             `Stratégie détectée: ${strategyName}\n\n` +
             `Pour recevoir des rappels de sécurité :\n` +
             `✅ Accepte quand iOS te demande l'autorisation\n` +
             `❌ Refuse pour des alertes visuelles\n\n` +
             `Continuer ?`;
    }

    if (device.isIOS) {
      return `🍎 NOTIFICATIONS iOS\n\n` +
             `Stratégie: ${strategyName}\n\n` +
             `Pour des notifications optimales :\n` +
             `1️⃣ Installe l'app sur l'écran d'accueil\n` +
             `2️⃣ Puis réactive le mode soirée\n\n` +
             `Essayer maintenant ?`;
    }

    if (device.isAndroid && device.isPWA) {
      return `🤖 NOTIFICATIONS ANDROID PWA\n\n` +
             `Stratégie: ${strategyName}\n\n` +
             `Tu recevras des notifications même app fermée !\n\n` +
             `Activer les notifications ?`;
    }

    return `🔔 NOTIFICATIONS\n\n` +
           `Stratégie: ${strategyName}\n\n` +
           `FestiRisque va t'envoyer des rappels de sécurité.\n\n` +
           `Activer les notifications ?`;
  }

  /**
   * Affiche les instructions pour réactiver les permissions
   */
  showPermissionInstructions() {
    const { device } = this.capabilities;

    if (device.isIOS) {
      setTimeout(() => {
        alert(`🍎 RÉACTIVER LES NOTIFICATIONS iOS\n\n` +
              `Les notifications ont été refusées.\n\n` +
              `Pour les réactiver :\n` +
              `1️⃣ Réglages iOS\n` +
              `2️⃣ Notifications\n` +
              `3️⃣ Cherche "FestiRisque"\n` +
              `4️⃣ Active "Autoriser les notifications"\n\n` +
              `Puis redémarre l'app !`);
      }, 1000);
    } else {
      setTimeout(() => {
        alert(`🔔 RÉACTIVER LES NOTIFICATIONS\n\n` +
              `Pour réactiver les notifications :\n\n` +
              `1️⃣ Clique sur l'icône 🔒 dans la barre d'adresse\n` +
              `2️⃣ Autorise les notifications\n` +
              `3️⃣ Recharge la page\n\n` +
              `En attendant, tu auras des alertes visuelles !`);
      }, 1000);
    }
  }

  /**
   * Affiche un message de succès adapté
   */
  showSuccessMessage() {
    const strategyName = this.strategy.name;
    
    setTimeout(() => {
      alert(`🎉 NOTIFICATIONS ACTIVÉES !\n\n` +
            `Stratégie: ${strategyName}\n\n` +
            `Tu recevras des rappels de sécurité avec les fonctionnalités :\n` +
            `${this.strategy.features.map(f => `✅ ${f}`).join('\n')}\n\n` +
            `Teste avec le bouton "🧪 Tester une notification" !`);
    }, 1000);
  }

  /**
   * Envoie une notification selon la stratégie sélectionnée
   */
  async sendNotification(title, body, options = {}) {
    if (!this.strategy) {
      await this.init();
    }

    const notificationData = {
      title: title || '🎉 FestiRisque',
      body: body || 'Rappel de sécurité',
      icon: '/icon-192x192.png',
      badge: '/icon-192x192.png',
      tag: 'festirisque-' + Date.now(),
      requireInteraction: true,
      vibrate: [500, 200, 500],
      ...options
    };

    console.log(`🔔 Envoi notification via stratégie: ${this.strategy.type}`);

    switch (this.strategy.type) {
      case 'pwa-service-worker':
        return await this.sendServiceWorkerNotification(notificationData);
      
      case 'pwa-notification-api':
      case 'browser-notifications':
        return await this.sendBasicNotification(notificationData);
      
      case 'visual-fallback':
        return await this.sendVisualNotification(notificationData);
      
      default:
        console.warn('Stratégie de notification inconnue');
        return false;
    }
  }

  /**
   * Envoie une notification via Service Worker
   */
  async sendServiceWorkerNotification(data) {
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        if (registration.active) {
          registration.active.postMessage({
            type: 'SEND_IMMEDIATE_NOTIFICATION',
            data: data
          });
          return true;
        }
      }
      
      // Fallback vers notification basique
      return await this.sendBasicNotification(data);
    } catch (error) {
      console.error('Erreur notification SW:', error);
      return await this.sendBasicNotification(data);
    }
  }

  /**
   * Envoie une notification basique
   */
  async sendBasicNotification(data) {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(data.title, {
          body: data.body,
          icon: data.icon,
          tag: data.tag,
          requireInteraction: data.requireInteraction
        });
        
        // Vibration si supportée
        if (navigator.vibrate && data.vibrate) {
          navigator.vibrate(data.vibrate);
        }
        
        return true;
      }
      
      // Fallback vers notification visuelle
      return await this.sendVisualNotification(data);
    } catch (error) {
      console.error('Erreur notification basique:', error);
      return await this.sendVisualNotification(data);
    }
  }

  /**
   * Envoie une notification visuelle (fallback garanti)
   */
  async sendVisualNotification(data) {
    try {
      // Émettre un événement pour le composant PartyModeNotification
      const event = new CustomEvent('showVisualNotification', {
        detail: {
          title: data.title,
          body: data.body,
          icon: data.icon
        }
      });
      
      window.dispatchEvent(event);

      // Vibration si supportée
      if (navigator.vibrate && data.vibrate) {
        navigator.vibrate(data.vibrate);
      }

      // Son si supporté
      if (this.capabilities.fallback.audioSupported) {
        this.playNotificationSound();
      }

      return true;
    } catch (error) {
      console.error('Erreur notification visuelle:', error);
      return false;
    }
  }

  /**
   * Joue un son de notification
   */
  playNotificationSound() {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.warn('Impossible de jouer le son:', error);
    }
  }


}

// Instance globale
export const notificationManager = new NotificationManager(); 