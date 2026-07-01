import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';

class CapacitorNotificationManager {
  constructor() {
    this.isCapacitorNative = Capacitor.isNativePlatform();
    this.isIOS = Capacitor.getPlatform() === 'ios';
    this.permissionStatus = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    console.log('🔧 Initialisation Capacitor Notifications...', {
      isNative: this.isCapacitorNative,
      platform: Capacitor.getPlatform()
    });

    if (!this.isCapacitorNative) {
      console.log('📱 Mode web - utilisation des notifications PWA');
      return;
    }

    try {
      // Demander les permissions pour les notifications locales
      await this.requestPermissions();
      
      // Configurer les listeners
      await this.setupListeners();
      
      this.initialized = true;
      console.log('✅ Capacitor Notifications initialisé');
    } catch (error) {
      console.error('❌ Erreur initialisation Capacitor:', error);
    }
  }

  async requestPermissions() {
    try {
      // Permissions pour notifications locales
      const localPermissions = await LocalNotifications.requestPermissions();
      console.log('🔔 Permissions locales:', localPermissions);

      // Permissions pour push notifications (optionnel)
      if (this.isIOS) {
        const pushPermissions = await PushNotifications.requestPermissions();
        console.log('📱 Permissions push iOS:', pushPermissions);
        this.permissionStatus = pushPermissions.receive;
      } else {
        this.permissionStatus = localPermissions.display;
      }

      return this.permissionStatus === 'granted';
    } catch (error) {
      console.error('❌ Erreur permissions:', error);
      return false;
    }
  }

  async setupListeners() {
    // Écouter les clics sur notifications
    LocalNotifications.addListener('localNotificationActionPerformed', (notification) => {
      console.log('🔔 Notification cliquée:', notification);
      // Vous pouvez ajouter ici la logique de navigation
    });

    // Écouter les notifications reçues
    LocalNotifications.addListener('localNotificationReceived', (notification) => {
      console.log('📱 Notification reçue:', notification);
    });

    if (this.isIOS) {
      // Listeners spécifiques iOS pour push notifications
      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('📱 Push notification reçue iOS:', notification);
      });

      PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
        console.log('📱 Push notification cliquée iOS:', notification);
      });
    }
  }

  async scheduleNotification(title, body, delayMinutes = 0) {
    if (!this.isCapacitorNative) {
      // Fallback vers notifications web
      return this.sendWebNotification(title, body);
    }

    try {
      const notificationId = Date.now();
      const scheduleTime = new Date(Date.now() + (delayMinutes * 60 * 1000));

      const notificationOptions = {
        notifications: [{
          title: title,
          body: body,
          id: notificationId,
          schedule: { at: scheduleTime },
          sound: this.isIOS ? 'default' : 'beep.wav',
          attachments: [],
          actionTypeId: 'SAFETY_REMINDER',
          extra: {
            type: 'party_mode',
            timestamp: Date.now()
          }
        }]
      };

      console.log('⏰ Programmation notification Capacitor:', {
        title,
        body,
        delayMinutes,
        scheduleTime: scheduleTime.toLocaleString()
      });

      await LocalNotifications.schedule(notificationOptions);
      
      return {
        success: true,
        id: notificationId,
        scheduledFor: scheduleTime
      };

    } catch (error) {
      console.error('❌ Erreur programmation notification:', error);
      
      // Fallback vers notification web
      return this.sendWebNotification(title, body);
    }
  }

  async sendImmediateNotification(title, body) {
    return await this.scheduleNotification(title, body, 0);
  }

  sendWebNotification(title, body) {
    // Fallback vers notifications web classiques
    console.log('🌐 Fallback vers notification web:', title);
    
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body: body,
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        tag: 'festirisque-fallback-' + Date.now(),
        requireInteraction: true,
        silent: false
      });

      return {
        success: true,
        type: 'web',
        notification: notification
      };
    }

    return { success: false, error: 'Notifications web non disponibles' };
  }

  async cancelAllNotifications() {
    if (!this.isCapacitorNative) {
      console.log('🌐 Mode web - pas de notifications à annuler');
      return;
    }

    try {
      await LocalNotifications.cancel({ notifications: [] });
      console.log('🗑️ Toutes les notifications annulées');
    } catch (error) {
      console.error('❌ Erreur annulation notifications:', error);
    }
  }

  async getScheduledNotifications() {
    if (!this.isCapacitorNative) {
      return [];
    }

    try {
      const result = await LocalNotifications.getPending();
      console.log('📋 Notifications programmées:', result.notifications);
      return result.notifications;
    } catch (error) {
      console.error('❌ Erreur récupération notifications:', error);
      return [];
    }
  }

  // Méthode pour tester les notifications
  async testNotification() {
    console.log('🧪 Test notification Capacitor...');
    
    const result = await this.sendImmediateNotification(
      '🧪 Test FestiRisque',
      'Si tu vois cette notification, Capacitor fonctionne parfaitement sur ton iPhone ! 🎉'
    );

    console.log('🧪 Résultat test:', result);
    return result;
  }
}

// Export d'une instance singleton
export const capacitorNotifications = new CapacitorNotificationManager();
export default capacitorNotifications; 