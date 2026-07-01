<template>
  <div class="chatbot-view">
    <!-- Interface d'authentification par token -->
    <div v-if="!isAuthenticated" class="token-auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h2>🔒 Accès Assistant IA</h2>
          <div class="auth-icon">🤖</div>
        </div>
        
        <div class="auth-description">
          <p class="access-restriction">
            ⚠️ <strong>Accès Restreint</strong>
          </p>
          <p class="restriction-text">
            Cette fonctionnalité d'assistant IA est exclusivement réservée aux équipes du 
            <strong>stand de réduction des risques</strong> lors du festival.
          </p>
          <p class="instruction-text">
            Pour accéder à l'assistant, veuillez saisir le token d'authentification :
          </p>
        </div>
        
        <div class="token-form">
          <div class="input-group">
            <label for="token-input">Token d'accès :</label>
            <input 
              id="token-input"
              v-model="tokenInput" 
              type="password"
              placeholder="Saisissez le token..."
              @keyup.enter="validateToken"
              :disabled="isValidating"
              class="token-input"
            />
          </div>
          
          <div v-if="tokenError" class="error-message">
            ❌ Token incorrect. Veuillez vérifier et réessayer.
          </div>
          
          <div class="form-actions">
            <button 
              @click="validateToken" 
              :disabled="!tokenInput.trim() || isValidating"
              class="validate-btn"
            >
              <span v-if="isValidating" class="loading-spinner"></span>
              <span v-else>🔑 Valider</span>
            </button>
          </div>
        </div>
        
        <div class="auth-footer">
          <p class="contact-info">
            💡 En cas de problème, contactez l'équipe technique du stand RDR
          </p>
        </div>
      </div>
    </div>
    
    <!-- Interface du chatbot (visible uniquement si authentifié) -->
    <div v-else class="authenticated-content">
      <div class="chatbot-header">
        <div class="header-main">
          <h1 class="chatbot-title">💬 Assistant IA RDR</h1>
          <p class="chatbot-subtitle">Votre assistant pour la réduction des risques</p>
        </div>
        <div class="auth-indicator">
          <span class="auth-badge">✅ Authentifié - Stand RDR</span>
          <button @click="logout" class="logout-btn" title="Se déconnecter">
            🚪 Déconnexion
          </button>
        </div>
      </div>
      
      <!-- Interface de chat principale -->
      <div class="chat-container">
        <div class="chat-interface" id="botpress-chat">
          <div class="loading-placeholder" v-if="isLoading">
            <div class="loading-spinner"></div>
            <p>Chargement de l'assistant IA...</p>
          </div>
          <div class="error-message" v-if="hasError">
            <h3>Erreur de chargement</h3>
            <p>Impossible de charger l'assistant IA. Veuillez rafraîchir la page ou réessayer plus tard.</p>
            <button @click="retryLoad" class="retry-button">Réessayer</button>
          </div>
        </div>
      </div>
      
      <!-- Barre d'information en bas -->
      <div class="chat-footer">
        <div class="footer-info">
          <span class="info-text">
            💡 Posez vos questions sur la réduction des risques • 
            ⚠️ En urgence : 15, 18, 112
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Chatbot',
  data() {
    return {
      isLoading: true,
      hasError: false,
      isAuthenticated: false,
      tokenInput: '',
      tokenError: false,
      isValidating: false,
      correctToken: 'orgaerva'
    };
  },
  mounted() {
    this.checkAuthentication();
  },
  methods: {
    checkAuthentication() {
      // Vérifier si l'utilisateur est déjà authentifié
      const savedAuth = localStorage.getItem('rdr_chatbot_auth');
      if (savedAuth === 'authenticated') {
        this.isAuthenticated = true;
        this.$nextTick(() => {
          this.loadBotpressChatbot();
        });
      }
    },
    
    validateToken() {
      if (!this.tokenInput.trim()) return;
      
      this.isValidating = true;
      this.tokenError = false;
      
      // Simulation d'une vérification async pour l'UX
      setTimeout(() => {
        if (this.tokenInput.trim() === this.correctToken) {
          // Token correct
          this.isAuthenticated = true;
          localStorage.setItem('rdr_chatbot_auth', 'authenticated');
          this.tokenInput = '';
          
          // Charger le chatbot après l'authentification
          this.$nextTick(() => {
            this.loadBotpressChatbot();
          });
        } else {
          // Token incorrect
          this.tokenError = true;
          this.tokenInput = '';
        }
        this.isValidating = false;
      }, 800);
    },
    
    logout() {
      this.isAuthenticated = false;
      localStorage.removeItem('rdr_chatbot_auth');
      
      // Nettoyer le chatbot
      const container = document.getElementById('botpress-chat');
      if (container) {
        container.innerHTML = '';
      }
      
      this.isLoading = true;
      this.hasError = false;
    },
    
    loadBotpressChatbot() {
      this.isLoading = true;
      this.hasError = false;
      
      console.log('🚀 Chargement du chatbot Botpress');
      
      const container = document.getElementById('botpress-chat');
      if (!container) {
        console.error('❌ Container non trouvé');
        this.hasError = true;
        this.isLoading = false;
        return;
      }
      
      // Créer l'iframe avec le chatbot Botpress
      const iframe = document.createElement('iframe');
      iframe.src = 'https://cdn.botpress.cloud/webchat/v3.0/shareable.html?configUrl=https://files.bpcontent.cloud/2025/06/19/09/20250619093857-8W5S1PAS.json';
      
      // Configuration de l'iframe
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframe.style.borderRadius = '0';
      iframe.style.background = 'transparent';
      iframe.allowFullscreen = true;
      iframe.allow = 'microphone; camera; clipboard-read; clipboard-write';
      iframe.loading = 'eager';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      
      // Timeout de sécurité
      const loadTimeout = setTimeout(() => {
        if (this.isLoading) {
          console.warn('⏱️ Timeout de chargement');
          this.hasError = true;
          this.isLoading = false;
        }
      }, 10000);
      
      // Gestion du chargement
      iframe.onload = () => {
        clearTimeout(loadTimeout);
        console.log('✅ Chatbot Botpress chargé avec succès');
        this.isLoading = false;
      };
      
      iframe.onerror = () => {
        clearTimeout(loadTimeout);
        console.error('❌ Erreur de chargement du chatbot');
        this.hasError = true;
        this.isLoading = false;
      };
      
      // Nettoyer le container et ajouter l'iframe
      container.innerHTML = '';
      container.appendChild(iframe);
    },
    
    retryLoad() {
      // Nettoyer le container
      const container = document.getElementById('botpress-chat');
      if (container) {
        container.innerHTML = '';
      }
      
      // Relancer le chargement
      setTimeout(() => {
        this.loadBotpressChatbot();
      }, 500);
    }
  },
  beforeUnmount() {
    // Nettoyer le container
    const container = document.getElementById('botpress-chat');
    if (container) {
      container.innerHTML = '';
    }
  }
};
</script>

<style scoped>
/* Styles généraux */
.chatbot-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  max-height: 100vh;
  max-height: 100dvh;
  width: 100vw;
  max-width: 100vw;
  background: var(--bg-primary, #1a1a2e);
  color: var(--text-primary, #ffffff);
  overflow: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

/* === STYLES DE L'AUTHENTIFICATION === */
.token-auth-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.auth-card {
  background: var(--bg-secondary, #16213e);
  border-radius: 20px;
  padding: 40px;
  max-width: 500px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;
}

.auth-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #ff6b6b, #4ecdc4, #45b7d1);
  border-radius: 20px 20px 0 0;
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-header h2 {
  margin: 0 0 15px 0;
  color: var(--accent-color, #ff6b6b);
  font-size: 1.8rem;
  font-weight: 700;
}

.auth-icon {
  font-size: 3rem;
  margin-bottom: 10px;
  opacity: 0.8;
}

.auth-description {
  margin-bottom: 30px;
  text-align: center;
}

.access-restriction {
  color: #ffab40;
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 15px;
  padding: 12px;
  background: rgba(255, 171, 64, 0.1);
  border-radius: 8px;
  border-left: 4px solid #ffab40;
}

.restriction-text {
  color: var(--text-secondary, #b0b0b0);
  line-height: 1.6;
  margin-bottom: 15px;
}

.instruction-text {
  color: var(--text-primary, #ffffff);
  font-weight: 500;
  margin-bottom: 0;
}

.token-form {
  margin-bottom: 30px;
}

.input-group {
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  color: var(--text-primary, #ffffff);
  font-weight: 600;
}

.token-input {
  width: 100%;
  padding: 15px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary, #ffffff);
  font-size: 1rem;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.token-input:focus {
  outline: none;
  border-color: var(--accent-color, #ff6b6b);
  box-shadow: 0 0 20px rgba(255, 107, 107, 0.3);
}

.token-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
  padding: 12px;
  border-radius: 8px;
  border-left: 4px solid #f44336;
  margin-bottom: 20px;
  font-weight: 500;
}

.form-actions {
  text-align: center;
}

.validate-btn {
  background: linear-gradient(135deg, var(--accent-color, #ff6b6b), #ff5252);
  color: white;
  border: none;
  padding: 15px 30px;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.3);
  min-width: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0 auto;
}

.validate-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 35px rgba(255, 107, 107, 0.4);
}

.validate-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.auth-footer {
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 20px;
}

.contact-info {
  color: var(--text-secondary, #b0b0b0);
  font-size: 0.9rem;
  margin: 0;
  line-height: 1.4;
}

/* === STYLES DU CHATBOT AUTHENTIFIÉ === */
.authenticated-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chatbot-header {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: var(--bg-secondary, #16213e);
  border-bottom: 1px solid var(--border-color, #333);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.header-main {
  flex: 1;
}

.chatbot-title {
  font-size: 1.6rem;
  margin: 0 0 5px 0;
  color: var(--accent-color, #ff6b6b);
  font-weight: 700;
  line-height: 1.2;
}

.chatbot-subtitle {
  font-size: 0.9rem;
  margin: 0;
  color: var(--text-secondary, #b0b0b0);
  font-weight: 400;
  line-height: 1.3;
}

.auth-indicator {
  display: flex;
  align-items: center;
  gap: 15px;
}

.auth-badge {
  background: linear-gradient(135deg, #4caf50, #45a049);
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
}

.logout-btn {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-secondary, #b0b0b0);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border-color: rgba(255, 107, 107, 0.4);
}

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  min-height: 0;
  height: 0;
}

.chat-interface {
  flex: 1;
  width: 100%;
  height: 100%;
  background: var(--bg-secondary, #16213e);
  position: relative;
  overflow: hidden;
  min-height: 0;
}

.loading-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary, #b0b0b0);
  background: var(--bg-secondary, #16213e);
}

.loading-placeholder .loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color, #333);
  border-top: 4px solid var(--accent-color, #ff6b6b);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  padding: 40px;
  color: var(--text-primary, #ffffff);
  background: var(--bg-secondary, #16213e);
}

.error-message h3 {
  color: var(--accent-color, #ff6b6b);
  margin-bottom: 15px;
  font-size: 1.5rem;
}

.error-message p {
  color: var(--text-secondary, #b0b0b0);
  margin-bottom: 20px;
  max-width: 400px;
  line-height: 1.5;
}

.retry-button {
  background: var(--accent-color, #ff6b6b);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
}

.retry-button:hover {
  background: var(--accent-hover, #ff5252);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
}

.chat-footer {
  flex-shrink: 0;
  background: var(--bg-secondary, #16213e);
  border-top: 1px solid var(--border-color, #333);
  padding: 12px 20px;
}

.footer-info {
  text-align: center;
}

.info-text {
  font-size: 0.85rem;
  color: var(--text-secondary, #b0b0b0);
  line-height: 1.3;
  margin: 0;
}

/* Styles pour l'iframe du chatbot */
.chat-interface iframe {
  width: 100% !important;
  height: 100% !important;
  border: none !important;
  border-radius: 0 !important;
  background: transparent !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
}

/* Responsive - Mobile */
@media (max-width: 768px) {
  .auth-card {
    padding: 30px 20px;
    margin: 10px;
  }
  
  .auth-header h2 {
    font-size: 1.5rem;
  }
  
  .auth-icon {
    font-size: 2.5rem;
  }
  
  .chatbot-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
    padding: 10px 15px;
  }
  
  .auth-indicator {
    align-self: stretch;
    justify-content: space-between;
  }
  
  .chatbot-title {
    font-size: 1.4rem;
  }
  
  .chatbot-subtitle {
    font-size: 0.8rem;
  }
  
  .auth-badge {
    font-size: 0.75rem;
    padding: 4px 8px;
  }
  
  .logout-btn {
    font-size: 0.75rem;
    padding: 6px 10px;
  }
}

/* Responsive - Très petits écrans */
@media (max-width: 480px) {
  .token-auth-container {
    padding: 15px;
  }
  
  .auth-card {
    padding: 25px 15px;
  }
  
  .auth-header h2 {
    font-size: 1.3rem;
  }
  
  .validate-btn {
    padding: 12px 20px;
    font-size: 1rem;
  }
}

/* Mode sombre/clair adaptatif */
@media (prefers-color-scheme: dark) {
  .chatbot-view {
    background: var(--bg-primary, #121212);
  }
  
  .auth-card,
  .chatbot-header,
  .chat-interface,
  .chat-footer {
    background: var(--bg-secondary, #1e1e1e);
  }
}
</style> 