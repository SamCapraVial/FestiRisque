import { registerSW } from 'virtual:pwa-register';

let globalUpdateSW = null;

// Fonction pour enregistrer le service worker avec vérification automatique des mises à jour
export const registerServiceWorker = () => {
  // Vérifie si le navigateur prend en charge les service workers
  if ('serviceWorker' in navigator) {
    console.log('🔄 Enregistrement Service Worker avec vérification auto des mises à jour...');
    
    // Enregistre le service worker avec une fonction de mise à jour
    const updateSW = registerSW({
      // ⚡ VÉRIFICATION IMMÉDIATE AU DÉMARRAGE
      immediate: true,
      
      // Callback appelé lorsqu'une nouvelle version est disponible
      onNeedRefresh() {
        console.log('🆕 Nouvelle version PWA détectée !');
        
        // Appliquer automatiquement si c'est le premier lancement ou si pas d'utilisateur actif
        const isFirstLaunch = !localStorage.getItem('app_launched_before');
        
        if (isFirstLaunch) {
          console.log('🚀 Premier lancement - Mise à jour automatique');
          updateSW(true);
          localStorage.setItem('app_launched_before', 'true');
          return;
        }
        
        // Sinon, afficher la notification
        showUpdateNotification(updateSW);
      },
      
      // Callback appelé lorsque le contenu est mis en cache
      onOfflineReady() {
        console.log('✅ Application prête en mode hors ligne');
        // Stocker qu'on a lancé l'app au moins une fois
        localStorage.setItem('app_launched_before', 'true');
      },
      
      // Callback appelé quand l'enregistrement est terminé
      onRegistered(registration) {
        console.log('✅ Service Worker enregistré');
        
        // Démarrer la vérification des mises à jour sur événements
        startUpdateCheckOnEvents(registration);
      },
      
      // Callback appelé en cas d'erreur
      onRegisterError(error) {
        console.error('❌ Erreur enregistrement Service Worker:', error);
      }
    });
    
    // Stocker la fonction de mise à jour globalement
    globalUpdateSW = updateSW;
    
    // Retourne la fonction de mise à jour
    return updateSW;
  }
  
  // Si les service workers ne sont pas pris en charge, retourne une fonction vide
  return () => {};
};

// Fonction pour afficher la notification de mise à jour
function showUpdateNotification(updateSW) {
  // Vérifier qu'il n'y a pas déjà une notification
  if (document.querySelector('.update-notification')) {
    return;
  }
  
  // Crée un élément de notification pour informer l'utilisateur
  const updateNotification = document.createElement('div');
  updateNotification.className = 'update-notification';
  updateNotification.innerHTML = `
    <div class="update-content">
      <div class="update-header">
        <span class="update-icon">🆕</span>
        <span class="update-title">Nouvelle version disponible!</span>
      </div>
      <p class="update-message">FestiRisque a été mis à jour avec de nouvelles fonctionnalités.</p>
      <div class="update-buttons">
        <button id="update-button">Mettre à jour maintenant</button>
        <button id="dismiss-button">Plus tard</button>
      </div>
    </div>
  `;
  
  // Ajoute la notification au DOM
  document.body.appendChild(updateNotification);
  
  // Ajoute des styles à la notification
  if (!document.querySelector('#update-notification-styles')) {
    const style = document.createElement('style');
    style.id = 'update-notification-styles';
    style.textContent = `
      .update-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #5D69E3, #4A56C9);
        color: white;
        border-radius: 12px;
        padding: 20px;
        box-shadow: 0 8px 25px rgba(93, 105, 227, 0.3);
        z-index: 10000;
        animation: slideInUpdate 0.4s ease-out;
        max-width: 320px;
        border: 2px solid rgba(255, 255, 255, 0.2);
      }
      
      .update-content {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      
      .update-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
      }
      
      .update-icon {
        font-size: 20px;
      }
      
      .update-title {
        font-weight: 700;
        font-size: 16px;
      }
      
      .update-message {
        margin: 0;
        font-size: 14px;
        opacity: 0.9;
        line-height: 1.4;
      }
      
      .update-buttons {
        display: flex;
        gap: 8px;
        margin-top: 4px;
      }
      
      #update-button {
        background-color: rgba(255, 255, 255, 0.9);
        color: #5D69E3;
        border: none;
        padding: 10px 16px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
        flex: 1;
        transition: all 0.2s ease;
      }
      
      #update-button:hover {
        background-color: white;
        transform: translateY(-1px);
      }
      
      #dismiss-button {
        background-color: transparent;
        color: rgba(255, 255, 255, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.3);
        padding: 10px 16px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
        flex: 1;
        transition: all 0.2s ease;
      }
      
      #dismiss-button:hover {
        background-color: rgba(255, 255, 255, 0.1);
        color: white;
      }
      
      @keyframes slideInUpdate {
        from {
          transform: translateX(100%) scale(0.8);
          opacity: 0;
        }
        to {
          transform: translateX(0) scale(1);
          opacity: 1;
        }
      }
      
      @media (max-width: 480px) {
        .update-notification {
          top: 10px;
          right: 10px;
          left: 10px;
          max-width: none;
        }
        
        .update-buttons {
          flex-direction: column;
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  // Ajoute des écouteurs d'événements aux boutons
  document.getElementById('update-button').addEventListener('click', () => {
    console.log('👤 Utilisateur a cliqué : Mettre à jour');
    updateSW(true);
    document.body.removeChild(updateNotification);
  });
  
  document.getElementById('dismiss-button').addEventListener('click', () => {
    console.log('👤 Utilisateur a cliqué : Plus tard');
    document.body.removeChild(updateNotification);
    
    // Programmer une nouvelle vérification dans 30 minutes
    setTimeout(() => {
      if (globalUpdateSW) {
        forceUpdateCheck();
      }
    }, 30 * 60 * 1000); // 30 minutes
  });
  
  // Auto-fermeture après 15 secondes si pas d'interaction
  setTimeout(() => {
    if (document.body.contains(updateNotification)) {
      console.log('⏰ Auto-fermeture notification mise à jour');
      document.body.removeChild(updateNotification);
    }
  }, 15000);
}

// Fonction pour démarrer la vérification des mises à jour sur événements
function startUpdateCheckOnEvents(registration) {
  // Vérifier quand l'utilisateur revient sur l'onglet (ouverture app)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      console.log('👁️ App réouverte - Vérification mise à jour');
      setTimeout(() => registration.update(), 1000);
    }
  });
}

// Fonction pour forcer une vérification de mise à jour
export const forceUpdateCheck = async () => {
  console.log('🔄 Vérification forcée des mises à jour...');
  
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.update();
      console.log('✅ Vérification de mise à jour terminée');
    } catch (error) {
      console.error('❌ Erreur lors de la vérification:', error);
    }
  }
};

// Fonction pour forcer la mise à jour immédiatement (appelée au démarrage)
export const checkForUpdatesOnStartup = async () => {
  console.log('🚀 Vérification des mises à jour au démarrage...');
  
  // Attendre un peu que l'app soit chargée
  setTimeout(async () => {
    await forceUpdateCheck();
  }, 2000);
}; 