<template>
  <div v-if="showBanner" class="cookie-banner">
    <div class="cookie-content">
      <p>
        Cette application utilise des cookies et des outils d'analyse pour améliorer votre expérience. 
        <router-link to="/mentions-legales" class="cookie-link">En savoir plus</router-link>
      </p>
      <div class="cookie-buttons">
        <button @click="acceptAll" class="accept-btn">Accepter</button>
        <button @click="rejectAll" class="reject-btn">Refuser</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CookieConsent',
  data() {
    return {
      showBanner: false
    }
  },
  mounted() {
    // Vérifier si l'utilisateur a déjà fait un choix
    const cookieConsent = localStorage.getItem('cookieConsent');
    if (cookieConsent === null) {
      this.showBanner = true;
    } else if (cookieConsent === 'rejected') {
      // Désactiver les outils d'analyse si l'utilisateur a refusé
      this.disableAnalytics();
    }
  },
  methods: {
    acceptAll() {
      localStorage.setItem('cookieConsent', 'accepted');
      this.showBanner = false;
    },
    rejectAll() {
      localStorage.setItem('cookieConsent', 'rejected');
      this.showBanner = false;
      this.disableAnalytics();
    },
    disableAnalytics() {
      // Désactiver Google Analytics
      window['ga-disable-G-G25CYGHSF6'] = true;
      
      // Désactiver Microsoft Clarity
      if (window.clarity) {
        window.clarity('consent', false);
      }
    }
  }
}
</script>

<style scoped>
.cookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: var(--card-bg);
  padding: 15px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.2);
  z-index: 1000;
}

.cookie-content {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.cookie-link {
  color: var(--primary-color);
  text-decoration: underline;
}

.cookie-buttons {
  display: flex;
  gap: 10px;
}

.accept-btn, .reject-btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  border: none;
}

.accept-btn {
  background-color: var(--primary-color);
  color: white;
}

.reject-btn {
  background-color: transparent;
  border: 1px solid var(--dim-text);
  color: var(--light-text);
}

@media (min-width: 768px) {
  .cookie-content {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  
  .cookie-content p {
    margin: 0;
  }
}
</style>