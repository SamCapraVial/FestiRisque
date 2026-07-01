<template>
  <div class="themes-container">
    <div class="header-card">
      <h1 class="page-title">🎨 Thèmes</h1>
      <p class="page-subtitle">Personnalisez l'apparence de votre application selon votre style musical préféré</p>
    </div>

    <div class="current-theme-info">
      <div class="current-theme-preview" :style="{ background: currentThemeData.gradient }">
        <span class="current-theme-emoji">{{ currentThemeData.emoji }}</span>
      </div>
      <div class="current-theme-details">
        <h3 class="current-theme-name">{{ currentThemeData.name }}</h3>
        <p class="current-theme-description">{{ currentThemeData.description }}</p>
        <div class="current-theme-badge">Thème actuel</div>
      </div>
    </div>

    <div class="themes-section">
      <h2 class="section-title">Choisir un thème</h2>
      <p class="section-description">Chaque thème reflète l'ambiance d'un style musical différent</p>
      
      <div class="themes-grid">
        <div 
          v-for="theme in themes" 
          :key="theme.id"
          class="theme-card"
          :class="{ 'active': currentTheme === theme.id }"
          @click="selectTheme(theme.id)"
        >
          <div class="theme-preview-large" :style="{ background: theme.gradient }">
            <span class="theme-emoji-large">{{ theme.emoji }}</span>
            <div v-if="currentTheme === theme.id" class="active-indicator">
              <span class="check-icon">✓</span>
            </div>
          </div>
          
          <div class="theme-content">
            <h3 class="theme-name">{{ theme.name }}</h3>
            <p class="theme-description">{{ theme.description }}</p>
            
            <div class="theme-colors">
              <div 
                class="color-dot" 
                v-for="(color, key) in theme.colors" 
                :key="key"
                :style="{ backgroundColor: color }"
                :title="key"
              ></div>
            </div>
            
            <div class="theme-actions">
              <button 
                v-if="currentTheme !== theme.id" 
                class="apply-theme-btn"
                @click.stop="selectTheme(theme.id)"
              >
                Appliquer
              </button>
              <span v-else class="current-badge">Actuel</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="theme-info-section">
      <h2 class="section-title">À propos des thèmes</h2>
      
      <div class="info-cards">
        <div class="info-card">
          <div class="info-icon">🎵</div>
          <div class="info-content">
            <h3>Thèmes Musicaux</h3>
            <p>Chaque thème est inspiré d'une culture musicale différente : techno, house, reggae, trap... Trouve celui qui correspond à ta vibe !</p>
          </div>
        </div>
        
        <div class="info-card">
          <div class="info-icon">💾</div>
          <div class="info-content">
            <h3>Sauvegarde Automatique</h3>
            <p>Ton thème préféré est automatiquement sauvegardé et appliqué à chaque ouverture de l'application.</p>
          </div>
        </div>
        
        <div class="info-card">
          <div class="info-icon">🌈</div>
          <div class="info-content">
            <h3>Couleurs Adaptées</h3>
            <p>Chaque thème utilise des couleurs soigneusement choisies pour une expérience visuelle optimale et une bonne lisibilité.</p>
          </div>
        </div>
      </div>
    </div>
    
    <div class="quick-access-tip">
      <div class="tip-icon">💡</div>
      <div class="tip-content">
        <strong>Astuce :</strong> Tu peux aussi accéder rapidement aux thèmes via le bouton coloré en haut à droite de l'écran !
      </div>
    </div>
  </div>
</template>

<script>
import { themes, applyTheme, getCurrentTheme, saveTheme } from '../utils/themes.js';

export default {
  name: 'ThemesView',
  data() {
    return {
      themes: themes,
      currentTheme: 'default'
    }
  },
  computed: {
    currentThemeData() {
      return this.themes.find(theme => theme.id === this.currentTheme) || this.themes[0];
    }
  },
  mounted() {
    this.currentTheme = getCurrentTheme();
  },
  methods: {
    selectTheme(themeId) {
      this.currentTheme = themeId;
      applyTheme(themeId);
      saveTheme(themeId);
      
      // Émettre un événement pour notifier le changement de thème
      window.dispatchEvent(new CustomEvent('themeChanged'));
      
      // Animation de feedback
      const selectedCard = document.querySelector(`.theme-card:nth-child(${this.themes.findIndex(t => t.id === themeId) + 1})`);
      if (selectedCard) {
        selectedCard.style.transform = 'scale(0.95)';
        setTimeout(() => {
          selectedCard.style.transform = '';
        }, 150);
      }
      
      // Feedback visuel avec une notification temporaire
      this.showThemeAppliedFeedback(themeId);
    },
    showThemeAppliedFeedback(themeId) {
      const themeName = this.themes.find(t => t.id === themeId)?.name;
      
      // Créer une notification temporaire
      const notification = document.createElement('div');
      notification.className = 'theme-applied-notification';
      notification.innerHTML = `
        <span class="notification-icon">✨</span>
        <span class="notification-text">Thème "${themeName}" appliqué !</span>
      `;
      
      document.body.appendChild(notification);
      
      // Animation d'apparition
      setTimeout(() => {
        notification.classList.add('show');
      }, 100);
      
      // Suppression après 3 secondes
      setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
          document.body.removeChild(notification);
        }, 300);
      }, 3000);
    }
  }
}
</script>

<style scoped>
.themes-container {
  padding: 1rem;
  padding-bottom: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.header-card {
  background: linear-gradient(135deg, rgba(93, 105, 227, 0.1), rgba(125, 156, 255, 0.1));
  border-radius: var(--border-radius);
  padding: 2rem;
  text-align: center;
  margin-bottom: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  font-size: 1.1rem;
  color: var(--dim-text);
  margin: 0;
  line-height: 1.4;
}

.current-theme-info {
  display: flex;
  align-items: center;
  background: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 2px solid var(--primary-color);
  position: relative;
}

.current-theme-preview {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.current-theme-emoji {
  font-size: 1.8rem;
}

.current-theme-details {
  flex: 1;
  position: relative;
}

.current-theme-name {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--light-text);
  margin: 0 0 0.25rem 0;
}

.current-theme-description {
  font-size: 1rem;
  color: var(--dim-text);
  margin: 0 0 0.5rem 0;
}

.current-theme-badge {
  display: inline-block;
  background: var(--primary-color);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.themes-section {
  margin-bottom: 3rem;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--light-text);
  margin-bottom: 0.5rem;
}

.section-description {
  color: var(--dim-text);
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.themes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.theme-card {
  background: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 2px solid transparent;
}

.theme-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
}

.theme-card.active {
  border-color: var(--primary-color);
  box-shadow: 0 8px 25px rgba(93, 105, 227, 0.3);
}

.theme-preview-large {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.theme-emoji-large {
  font-size: 2.5rem;
  position: relative;
  z-index: 2;
}

.active-indicator {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 30px;
  height: 30px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3;
}

.check-icon {
  color: var(--primary-color);
  font-weight: bold;
  font-size: 1.2rem;
}

.theme-content {
  padding: 1.25rem;
}

.theme-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--light-text);
  margin: 0 0 0.5rem 0;
}

.theme-description {
  font-size: 0.9rem;
  color: var(--dim-text);
  margin: 0 0 1rem 0;
  line-height: 1.4;
}

.theme-colors {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.color-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.2s ease;
}

.color-dot:hover {
  transform: scale(1.2);
}

.theme-actions {
  display: flex;
  justify-content: center;
}

.apply-theme-btn {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.apply-theme-btn:hover {
  background: var(--secondary-color);
  transform: translateY(-1px);
}

.current-badge {
  background: rgba(93, 105, 227, 0.2);
  color: var(--primary-color);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.9rem;
}

.theme-info-section {
  margin-bottom: 2rem;
}

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}

.info-card {
  background: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.info-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.info-content h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--light-text);
  margin: 0 0 0.5rem 0;
}

.info-content p {
  font-size: 0.9rem;
  color: var(--dim-text);
  margin: 0;
  line-height: 1.4;
}

.quick-access-tip {
  background: linear-gradient(135deg, rgba(255, 152, 0, 0.1), rgba(255, 193, 7, 0.1));
  border-radius: var(--border-radius);
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid rgba(255, 152, 0, 0.3);
}

.tip-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.tip-content {
  color: var(--light-text);
  font-size: 0.9rem;
  line-height: 1.4;
}

/* Notification de thème appliqué */
:global(.theme-applied-notification) {
  position: fixed;
  top: 80px;
  right: 20px;
  background: var(--card-bg);
  border: 2px solid var(--primary-color);
  border-radius: 12px;
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 10000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  transform: translateX(100%);
  opacity: 0;
  transition: all 0.3s ease;
}

:global(.theme-applied-notification.show) {
  transform: translateX(0);
  opacity: 1;
}

:global(.theme-applied-notification .notification-icon) {
  font-size: 1.2rem;
}

:global(.theme-applied-notification .notification-text) {
  color: var(--light-text);
  font-weight: 500;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .themes-container {
    padding: 0.5rem;
  }
  
  .header-card {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 1.6rem;
  }
  
  .themes-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .current-theme-info {
    padding: 1rem;
  }
  
  .current-theme-preview {
    width: 50px;
    height: 50px;
  }
  
  .current-theme-emoji {
    font-size: 1.5rem;
  }
  
  .info-cards {
    grid-template-columns: 1fr;
  }
  
  :global(.theme-applied-notification) {
    right: 10px;
    left: 10px;
    transform: translateY(-100%);
  }
  
  :global(.theme-applied-notification.show) {
    transform: translateY(0);
  }
}

@media (max-width: 480px) {
  .theme-preview-large {
    height: 100px;
  }
  
  .theme-emoji-large {
    font-size: 2rem;
  }
  
  .theme-content {
    padding: 1rem;
  }
  
  .quick-access-tip {
    padding: 0.75rem;
  }
  
  .tip-content {
    font-size: 0.8rem;
  }
}
</style> 