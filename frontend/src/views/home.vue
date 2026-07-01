<template>
  <div class="home-container">
    <div class="hero-section">
      <h1 class="app-title" @click="handleTitleClick">FestiRisque</h1>
      <p class="app-tagline">Information pour une consommation à moindre risque</p>
      

      
      <p class="risk-abstention-message">La meilleure façon de réduire les risques, c'est de s'abstenir</p>
      
      <!-- Intégration du mode soirée -->
      
      <!-- La section d'installation PWA a été supprimée pour éviter la duplication avec le message en bas de l'écran -->
      
      
      <div class="app-features">
        <router-link to="/substances" class="feature-button substances">
          <span class="feature-icon">💊</span>
          <span class="feature-name">Substances</span>
        </router-link>
        <router-link to="/conseils" class="feature-button interactions">
          <span class="feature-icon">ℹ️</span>
          <span class="feature-name">Interactions</span>
        </router-link>
        <router-link to="/ressources" class="feature-button ressources">
          <span class="feature-icon">📚</span>
          <span class="feature-name">Ressources</span>
        </router-link>
        <router-link to="/checklist" class="feature-button checklist">
          <span class="feature-icon">✓</span>
          <span class="feature-name">Checklist</span>
        </router-link>
        <router-link to="/mini-jeux" class="feature-button mini-jeux">
          <span class="feature-icon">🎮</span>
          <span class="feature-name">Mini Jeux</span>
        </router-link>
      </div>
    </div>

    <div class="content-sections">
      <!-- Section Urgences -->
      <div class="section emergency-section">
        <div class="section-header">
          <div class="section-icon emergency-icon">🚨</div>
          <h2 class="section-title">Urgences</h2>
        </div>
        
        <div class="emergency-numbers">
          <div class="emergency-item">
            <div class="emergency-number">15</div>
            <div class="emergency-service">SAMU</div>
          </div>
          <div class="emergency-item">
            <div class="emergency-number">18</div>
            <div class="emergency-service">Pompiers</div>
          </div>
          <div class="emergency-item">
            <div class="emergency-number">112</div>
            <div class="emergency-service">Numéro Européen</div>
          </div>
        </div>
        
        <div class="emergency-tips">
          <div class="tip-title">En cas d'urgence :</div>
          <ul class="tip-list">
            <li>Gardez votre calme</li>
            <li>Donnez votre localisation précise</li>
            <li>Décrivez clairement la situation</li>
            <li>Indiquez la substance consommée si possible</li>
          </ul>
        </div>
      </div>
      
      <!-- Section Principes RDR -->
      <div class="section principles-section">
        <div class="section-header">
          <div class="section-icon principles-icon">📋</div>
          <h2 class="section-title">Principes de RDR</h2>
        </div>
        
        <div class="principles-cards">
          <div class="principle-card">
            <div class="principle-icon">💧</div>
            <h3 class="principle-title">Hydratation</h3>
            <p class="principle-desc">Boire régulièrement de l'eau pour éviter la déshydratation</p>
          </div>
          
          <div class="principle-card">
            <div class="principle-icon">👥</div>
            <h3 class="principle-title">Jamais seul</h3>
            <p class="principle-desc">Consommer en présence de personnes de confiance</p>
          </div>
          
          <div class="principle-card">
            <div class="principle-icon">🧪</div>
            <h3 class="principle-title">Tester</h3>
            <p class="principle-desc">Faire tester ses produits avant consommation</p>
          </div>
          
          <div class="principle-card">
            <div class="principle-icon">⏱️</div>
            <h3 class="principle-title">Dosage</h3>
            <p class="principle-desc">Commencer par une faible dose et espacer les prises</p>
          </div>
        </div>
      </div>
      
      <!-- Section Services -->
      <div class="section services-section">
        <div class="section-header">
          <div class="section-icon services-icon">🔄</div>
          <h2 class="section-title">Services RDR</h2>
        </div>
        
        <div class="services-list">
          <div class="service-item">
            <div class="service-icon">💉</div>
            <div class="service-content">
              <h3 class="service-title">Matériel de RDR</h3>
              <p class="service-desc">Distribution de matériel stérile pour limiter les risques infectieux</p>
            </div>
          </div>
          
          <div class="service-item">
            <div class="service-icon">👂</div>
            <div class="service-content">
              <h3 class="service-title">Écoute et conseil</h3>
              <p class="service-desc">Informations personnalisées et soutien par des professionnels</p>
            </div>
          </div>
          
          <div class="service-item">
            <div class="service-icon">🔍</div>
            <div class="service-content">
              <h3 class="service-title">Analyse de produits</h3>
              <p class="service-desc">Services d'analyse pour connaître la composition des substances</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="disclaimer">
      <p>Ces informations sont fournies à titre éducatif uniquement dans un cadre de réduction des risques.</p>
      <p>La consommation de substances psychoactives comporte toujours des risques.</p>
      <p>En cas d'urgence, appelez le 15 ou le 112.</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomeView',
  data() {
    return {
      showInstallInstructions: false,
      isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream,
      clickCount: 0,
      clickTimeout: null
    }
  },
  mounted() {
    // Masquer la section d'installation si l'application est déjà installée
    if (window.matchMedia('(display-mode: standalone)').matches || 
        window.navigator.standalone === true) {
      document.querySelector('.pwa-install-section')?.classList.add('hidden');
    }
  },
  methods: {
    handleTitleClick() {
      this.clickCount++;
      
      // Reset après 3 secondes d'inactivité
      if (this.clickTimeout) {
        clearTimeout(this.clickTimeout);
      }
      
      this.clickTimeout = setTimeout(() => {
        this.clickCount = 0;
      }, 3000);
      
      // Si 7 clics, demander le token
      if (this.clickCount >= 7) {
        this.clickCount = 0;
        this.promptForAdminAccess();
      }
    },
    
    async promptForAdminAccess() {
      const token = prompt('🔐 Accès Administration\n\nEntrez le token d\'accès :');
      
      if (!token) {
        return; // Utilisateur a annulé
      }
      
      if (token === 'sam123') {
        // Token correct, marquer comme authentifié
        localStorage.setItem('admin_authenticated', 'true');
        
        // Animation de succès
        this.showSuccessAnimation();
        
        // Rediriger vers l'admin après une petite pause
        setTimeout(() => {
          this.$router.push('/admin/stats');
        }, 1500);
      } else {
        // Token incorrect
        alert('❌ Token incorrect. Accès refusé.');
      }
    },
    
    showSuccessAnimation() {
      // Créer une notification de succès
      const notification = document.createElement('div');
      notification.innerHTML = '✅ Accès autorisé ! Redirection...';
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #66BB6A, #4CAF50);
        color: white;
        padding: 1rem 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideInOut 1.5s ease-in-out;
      `;
      
      // Ajouter l'animation CSS
      const style = document.createElement('style');
      style.textContent = `
        @keyframes slideInOut {
          0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
          20%, 80% { opacity: 1; transform: translateX(-50%) translateY(0); }
          100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
        }
      `;
      document.head.appendChild(style);
      document.body.appendChild(notification);
      
      // Supprimer après l'animation
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
        if (style.parentNode) {
          style.parentNode.removeChild(style);
        }
      }, 1500);
    }
  }
}
</script>

<style scoped>
.home-container {
  padding: 1rem;
  padding-bottom: 2rem;
  width: 100%;
}

/* Hero Section */
.hero-section {
  padding: 1.5rem;
  margin-bottom: 2rem;
  text-align: center;
  background: linear-gradient(135deg, rgba(93, 105, 227, 0.1), rgba(125, 156, 255, 0.1));
  border-radius: var(--border-radius);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.app-title {
  font-size: 1.8rem;
  font-weight: 700;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.app-title:hover {
  transform: scale(1.02);
}

.app-tagline {
  font-size: 1rem;
  color: var(--dim-text);
  font-weight: 400;
  margin-bottom: 1.5rem;
}

.risk-abstention-message {
  font-size: 1.1rem;
  font-weight: 500;
  color: #FF6B6B;
  margin-bottom: 1.5rem;
  padding: 0.5rem 1rem;
  background-color: rgba(255, 107, 107, 0.1);
  border-radius: var(--border-radius);
  border-left: 3px solid #FF6B6B;
  text-align: center;
  max-width: 90%;
  margin-left: auto;
  margin-right: auto;
}

/* Annonce nouvelle fonctionnalité */
.new-feature-announcement {
  background: linear-gradient(135deg, #FF6B6B, #FF8E8E);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 15px;
  margin: 1.5rem auto;
  max-width: 95%;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
  animation: glow 2s ease-in-out infinite alternate;
}

.new-feature-announcement:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
}

.announcement-badge {
  font-size: 2rem;
  flex-shrink: 0;
  animation: bounce 2s ease-in-out infinite;
}

.announcement-content {
  flex: 1;
  text-align: left;
}

.announcement-title {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0 0 0.3rem 0;
}

.announcement-description {
  font-size: 0.9rem;
  margin: 0;
  opacity: 0.9;
  line-height: 1.3;
}

.announcement-arrow {
  font-size: 1.5rem;
  flex-shrink: 0;
  opacity: 0.8;
  transition: transform 0.2s ease;
}

.new-feature-announcement:hover .announcement-arrow {
  transform: translateX(5px);
}

@keyframes glow {
  0% {
    box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
  }
  100% {
    box-shadow: 0 4px 15px rgba(255, 107, 107, 0.5), 0 0 20px rgba(255, 107, 107, 0.2);
  }
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-5px);
  }
  60% {
    transform: translateY(-3px);
  }
}



.app-features {
  display: flex;
  justify-content: center;
  gap: 0.8rem;
  flex-wrap: wrap;
  margin-top: 1.5rem;
}

.feature-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  min-width: 90px;
  text-decoration: none;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.feature-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
}

.feature-icon {
  font-size: 1.8rem;
  margin-bottom: 0.6rem;
}

.feature-name {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--light-text);
}

.substances {
  border-bottom: 3px solid #FF6B6B;
}

.interactions {
  border-bottom: 3px solid #42A5F5;
}

.ressources {
  border-bottom: 3px solid #AB47BC;
}

.checklist {
  border-bottom: 3px solid #FF9800;
}

.mini-jeux {
  border-bottom: 3px solid #66BB6A;
}

/* Content Sections */
.content-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.section {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-bottom: 1.5rem;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  border-radius: 50%;
  margin-right: 0.8rem;
  background-color: rgba(255, 255, 255, 0.1);
}

.emergency-icon {
  background-color: rgba(246, 65, 65, 0.15);
  color: #FF6B6B;
}

.principles-icon {
  background-color: rgba(76, 175, 80, 0.15);
  color: #66BB6A;
}

.services-icon {
  background-color: rgba(33, 150, 243, 0.15);
  color: #42A5F5;
}

.section-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0;
  color: var(--light-text);
}

/* Emergency Section */
.emergency-section {
  border-left: 4px solid #FF6B6B;
}

.emergency-numbers {
  display: flex;
  justify-content: space-around;
  margin-bottom: 1.5rem;
}

.emergency-item {
  text-align: center;
  padding: 0.8rem;
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: var(--border-radius);
  min-width: 70px;
}

.emergency-number {
  font-size: 1.8rem;
  font-weight: 700;
  color: #FF6B6B;
  margin-bottom: 0.3rem;
}

.emergency-service {
  font-size: 0.8rem;
  color: var(--dim-text);
}

.emergency-tips {
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: var(--border-radius);
  padding: 1rem;
}

.tip-title {
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 0.8rem;
  color: var(--light-text);
}

.tip-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.tip-list li {
  padding: 0.4rem 0;
  font-size: 0.85rem;
  color: var(--dim-text);
  display: flex;
  align-items: center;
}

.tip-list li:before {
  content: "•";
  color: #FF6B6B;
  font-weight: bold;
  display: inline-block;
  width: 1em;
  margin-right: 0.5rem;
}

/* Principles Section */
.principles-section {
  border-left: 4px solid #66BB6A;
}

.principles-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.principle-card {
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: var(--border-radius);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.principle-icon {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.principle-title {
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--light-text);
}

.principle-desc {
  font-size: 0.8rem;
  color: var(--dim-text);
  margin: 0;
  line-height: 1.4;
}

/* Services Section */
.services-section {
  border-left: 4px solid #42A5F5;
}

.services-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.service-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: var(--border-radius);
  padding: 1rem;
}

.service-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.service-content {
  flex: 1;
}

.service-title {
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0 0 0.3rem 0;
  color: var(--light-text);
}

.service-desc {
  font-size: 0.8rem;
  color: var(--dim-text);
  margin: 0;
  line-height: 1.4;
}

/* Disclaimer */
.disclaimer {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: var(--border-radius);
  padding: 1rem;
  font-size: 0.75rem;
  color: var(--dim-text);
  text-align: center;
  line-height: 1.5;
  margin-top: 2rem;
}

.disclaimer p {
  margin: 0.2rem 0;
}

/* Responsive */
@media (min-width: 768px) {
  .home-container {
    padding: 1.5rem;
  }
  
  .hero-section {
    padding: 2rem;
  }
  
  .app-title {
    font-size: 2.2rem;
  }
  
  .app-tagline {
    font-size: 1.1rem;
  }
  
  .new-feature-announcement {
    padding: 1.5rem 2rem;
    max-width: 80%;
  }
  
  .announcement-title {
    font-size: 1.3rem;
  }
  
  .announcement-description {
    font-size: 1rem;
  }
  
  .app-features {
    gap: 1.5rem;
  }
  
  .feature-button {
    min-width: 120px;
    padding: 1.2rem;
  }
  
  .content-sections {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
  }
  
  .emergency-section {
    grid-column: 1 / -1;
  }
  
  .emergency-numbers {
    justify-content: center;
    gap: 2rem;
  }
  
  .principles-cards {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 480px) {
  .new-feature-announcement {
    padding: 0.8rem 1rem;
    gap: 0.8rem;
    margin: 1rem auto;
  }
  
  .announcement-title {
    font-size: 0.95rem;
  }
  
  .announcement-description {
    font-size: 0.8rem;
  }
  
  .announcement-badge {
    font-size: 1.5rem;
  }
  
  .announcement-arrow {
    font-size: 1.2rem;
  }
}

/* PWA Install Section */
.pwa-install-section {
  background-color: rgba(93, 105, 227, 0.15);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(93, 105, 227, 0.3);
}

.pwa-install-section.hidden {
  display: none;
}

.pwa-install-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.pwa-install-title {
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--primary-color);
}

.pwa-install-desc {
  font-size: 0.95rem;
  color: var(--dim-text);
  margin-bottom: 1rem;
}

.pwa-install-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 2rem;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.pwa-install-button:hover {
  background-color: var(--secondary-color);
}

.pwa-instructions {
  margin-top: 1.5rem;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  padding: 1rem;
  text-align: left;
}

.install-steps h3 {
  font-size: 1rem;
  margin-bottom: 0.5rem;
  color: var(--light-text);
}

.install-steps ol {
  padding-left: 1.5rem;
  margin-bottom: 0;
}

.install-steps li {
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  color: var(--dim-text);
}

.icon {
  display: inline-block;
  font-weight: bold;
  margin: 0 0.2rem;
}
</style>