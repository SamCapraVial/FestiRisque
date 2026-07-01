<template>
  <div class="theme-selector">
    <button 
      class="theme-toggle-btn" 
      @click="goToThemesPage"
      :title="'Thème actuel: ' + currentThemeData.name"
    >
      <span class="theme-icon">{{ currentThemeData.emoji }}</span>
    </button>
  </div>
</template>

<script>
import { themes, getCurrentTheme } from '../utils/themes.js';

export default {
  name: 'ThemeSelector',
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
    
    // Écouter les changements de thème depuis d'autres composants
    window.addEventListener('themeChanged', this.updateCurrentTheme);
  },
  beforeUnmount() {
    window.removeEventListener('themeChanged', this.updateCurrentTheme);
  },
  methods: {
    goToThemesPage() {
      this.$router.push('/themes');
    },
    updateCurrentTheme() {
      this.currentTheme = getCurrentTheme();
    }
  }
}
</script>

<style scoped>
.theme-selector {
  position: relative;
  z-index: 1000;
}

.theme-toggle-btn {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: var(--primary-color);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
  z-index: 1001;
}

.theme-toggle-btn:hover {
  transform: scale(1.1);
  background: var(--secondary-color);
}

.theme-toggle-btn:active {
  transform: scale(0.95);
}

.theme-icon {
  font-size: 1.5rem;
}

@media (max-width: 768px) {
  .theme-toggle-btn {
    top: 15px;
    right: 15px;
    width: 45px;
    height: 45px;
  }
  
  .theme-icon {
    font-size: 1.3rem;
  }
}
</style> 