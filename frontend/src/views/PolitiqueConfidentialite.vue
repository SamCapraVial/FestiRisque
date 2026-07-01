<template>
  <div class="privacy-container">
    <h1>Politique de Confidentialité</h1>
    <div class="privacy-content">
      <p class="last-update">Dernière mise à jour : {{ currentDate }}</p>
      
      <div class="warning-banner">
        <h3>⚠️ INFORMATION IMPORTANTE</h3>
        <p>Cette application est développée dans un cadre éducatif de sensibilisation aux risques.</p>
        <p>Toutes les données sont traitées de manière anonyme et sécurisée.</p>
      </div>
      
      <section>
        <h2>1. Introduction</h2>
        <p>Cette application FestiRisque est développée par Sam Capra-VIAL à titre éducatif dans un but de sensibilisation aux risques en milieu festif.</p>
        <p>Cette politique explique de manière transparente comment vos données sont collectées, utilisées et protégées.</p>
      </section>
      
      <section>
        <h2>2. Base légale du traitement</h2>
        <p><strong>Intérêt légitime :</strong> Amélioration de l'application</p>
        <p><strong>Consentement :</strong> Pour les outils d'analyse (Google Analytics, Microsoft Clarity)</p>
        <p><strong>Finalité :</strong> Projet éducatif de sensibilisation aux risques</p>
      </section>
      
      <section>
        <h2>3. Données collectées - Liste exhaustive</h2>
        <div class="data-categories">
          
          <div class="data-category">
            <h4>📊 Données d'analyse (avec consentement)</h4>
            <ul>
              <li><strong>Google Analytics (G-G25CYGHSF6) :</strong>
                <ul>
                  <li>Pages visitées et temps passé</li>
                  <li>Référents et parcours utilisateur</li>
                  <li>Appareil et navigateur (anonymisé)</li>
                  <li>Adresse IP (anonymisé automatiquement)</li>
                </ul>
              </li>
              <li><strong>Microsoft Clarity (s3vw8kteco) :</strong>
                <ul>
                  <li>Mouvements de souris et clics</li>
                  <li>Défilements et interactions</li>
                  <li>Enregistrements de session (anonymisés)</li>
                  <li>Cartes de chaleur d'utilisation</li>
                </ul>
              </li>
            </ul>
          </div>
          
          <div class="data-category">
            <h4>💾 Données stockées localement (sur votre appareil)</h4>
            <ul>
              <li><strong>localStorage :</strong>
                <ul>
                  <li>cookieConsent : votre choix de consentement</li>
                  <li>festirisque-theme : thème choisi</li>
                  <li>lastSeenVersion : dernière version vue</li>
                  <li>partyMode : état du mode soirée</li>
                  <li>pwaPromptSeen : affichage prompt installation</li>
                  <li>backgroundNotifications : paramètres notifications</li>
                </ul>
              </li>
              <li><strong>IndexedDB :</strong>
                <ul>
                  <li>FestiRisqueDB : états persistants du mode soirée</li>
                  <li>Données de synchronisation Service Worker</li>
                </ul>
              </li>
              <li><strong>Cache Service Worker :</strong>
                <ul>
                  <li>Fichiers d'application pour fonctionnement hors ligne</li>
                  <li>Images et ressources statiques</li>
                </ul>
              </li>
            </ul>
          </div>
          
          <div class="data-category">
            <h4>🔔 Permissions demandées</h4>
            <ul>
              <li><strong>Notifications :</strong> Pour les rappels du mode soirée</li>
              <li><strong>Installation PWA :</strong> Pour un accès rapide à l'app</li>
              <li><strong>Stockage persistant :</strong> Pour le fonctionnement hors ligne</li>
            </ul>
          </div>
          
        </div>
      </section>
      
      <section>
        <h2>4. Finalités d'utilisation des données</h2>
        <p>Les données sont utilisées <strong>exclusivement</strong> pour :</p>
        <ul>
          <li>📈 <strong>Analyser l'usage</strong> : Comprendre comment l'app est utilisée</li>
          <li>🐛 <strong>Corriger les bugs</strong> : Identifier et résoudre les problèmes techniques</li>
          <li>✨ <strong>Améliorer l'UX</strong> : Optimiser l'expérience utilisateur</li>
          <li>⚙️ <strong>Fonctionnement</strong> : Sauvegarder vos préférences localement</li>
          <li>🎓 <strong>Apprentissage</strong> : Comprendre l'impact du projet étudiant</li>
        </ul>
        <p><strong>Aucune donnée n'est :</strong></p>
        <ul>
          <li>❌ Vendue ou commercialisée</li>
          <li>❌ Partagée avec des tiers (sauf Google/Microsoft pour l'analyse)</li>
          <li>❌ Utilisée pour du profilage publicitaire</li>
          <li>❌ Transférée hors UE sans garanties</li>
        </ul>
      </section>
      
      <section>
        <h2>5. Durée de conservation</h2>
        <div class="retention-table">
          <div class="retention-item">
            <strong>Google Analytics :</strong> 26 mois (paramètre Google)
          </div>
          <div class="retention-item">
            <strong>Microsoft Clarity :</strong> 90 jours maximum (paramètre Microsoft)
          </div>
          <div class="retention-item">
            <strong>Données locales :</strong> Jusqu'à suppression manuelle par l'utilisateur
          </div>
          <div class="retention-item">
            <strong>Consentement :</strong> Jusqu'à modification par l'utilisateur
          </div>
        </div>
      </section>
      
      <section>
        <h2>6. Vos droits RGPD</h2>
        <p>Conformément au Règlement Général sur la Protection des Données, vous disposez des droits suivants :</p>
        <div class="rights-grid">
          <div class="right-item">
            <h4>📖 Droit d'accès</h4>
            <p>Connaître les données traitées vous concernant</p>
          </div>
          <div class="right-item">
            <h4>✏️ Droit de rectification</h4>
            <p>Corriger les données inexactes</p>
          </div>
          <div class="right-item">
            <h4>🗑️ Droit à l'effacement</h4>
            <p>Demander la suppression de vos données</p>
          </div>
          <div class="right-item">
            <h4>⛔ Droit d'opposition</h4>
            <p>S'opposer au traitement de vos données</p>
          </div>
          <div class="right-item">
            <h4>📦 Droit à la portabilité</h4>
            <p>Récupérer vos données dans un format lisible</p>
          </div>
          <div class="right-item">
            <h4>⏸️ Droit de limitation</h4>
            <p>Limiter le traitement dans certains cas</p>
          </div>
        </div>
        <p><strong>Comment exercer vos droits :</strong> Envoyez un email à <a href="mailto:festirisqueapp@gmail.com">festirisqueapp@gmail.com</a> avec votre demande précise.</p>
      </section>
      
      <section>
        <h2>7. Consentement et contrôle</h2>
        <div class="consent-controls">
          <h4>🎛️ Vos options de contrôle :</h4>
          <ul>
            <li><strong>Cookies d'analyse :</strong> Acceptés/Refusés via la bannière au premier chargement</li>
            <li><strong>Modification :</strong> Supprimez les données du navigateur pour re-choisir</li>
            <li><strong>Données locales :</strong> Supprimables via les paramètres du navigateur</li>
            <li><strong>Notifications :</strong> Désactivables dans les paramètres système</li>
          </ul>
          <div class="browser-instructions">
            <h4>💻 Supprimer les données locales :</h4>
            <p><strong>Chrome/Edge :</strong> Paramètres → Confidentialité → Effacer les données</p>
            <p><strong>Firefox :</strong> Paramètres → Vie privée → Gérer les données</p>
            <p><strong>Safari :</strong> Paramètres → Confidentialité → Gérer les données de site web</p>
          </div>
        </div>
      </section>
      
      <section>
        <h2>8. Sécurité des données</h2>
        <ul>
          <li>🔒 <strong>HTTPS obligatoire</strong> : Toutes les communications sont chiffrées</li>
          <li>📱 <strong>Stockage local</strong> : Données conservées sur votre appareil uniquement</li>
          <li>🛡️ <strong>Pas de serveur</strong> : Aucune base de données centralisée</li>
          <li>🔐 <strong>Anonymisation</strong> : Aucune donnée personnelle identifiable</li>
          <li>⚡ <strong>PWA sécurisée</strong> : Service Worker avec politique de sécurité stricte</li>
        </ul>
      </section>
      
      <section>
        <h2>9. Transferts internationaux</h2>
        <p><strong>Google Analytics :</strong> Données transférées vers les États-Unis avec clauses contractuelles types</p>
        <p><strong>Microsoft Clarity :</strong> Données traitées selon les standards de protection européens</p>
        <p><strong>Hébergement principal :</strong> Serveurs européens conformes RGPD</p>
        <p><strong>Stockage prioritaire :</strong> Données conservées localement sur votre appareil (pas de transfert)</p>
        <p>Pour plus d'informations : <a href="https://policies.google.com/privacy" target="_blank">Politique Google</a> | <a href="https://clarity.microsoft.com/terms" target="_blank">Conditions Microsoft</a></p>
      </section>
      
      <section>
        <h2>10. Contact et réclamation</h2>
        <div class="contact-info">
          <p><strong>Contact développeur :</strong> <a href="mailto:festirisqueapp@gmail.com">festirisqueapp@gmail.com</a></p>
          <p><strong>Délai de réponse :</strong> Maximum 30 jours (projet étudiant)</p>
          <p><strong>Réclamation CNIL :</strong> En cas de litige, vous pouvez saisir la <a href="https://www.cnil.fr/" target="_blank">CNIL</a></p>
          <p><strong>Cadre juridique :</strong> Développement étudiant dans le respect de la législation française</p>
        </div>
      </section>
      
    </div>
  </div>
</template>

<script>
export default {
  name: 'PolitiqueConfidentialite',
  data() {
    return {
      currentDate: new Date().toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }
  }
}
</script>

<style scoped>
.privacy-container {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}

h1 {
  color: var(--primary-color);
  margin-bottom: 20px;
  font-size: 1.8rem;
  text-align: center;
}

.privacy-content {
  background-color: var(--card-bg);
  border-radius: 12px;
  padding: 25px;
  box-shadow: var(--shadow);
}

.last-update {
  color: var(--dim-text);
  font-style: italic;
  margin-bottom: 20px;
  text-align: center;
}

.warning-banner {
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
  color: white;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 25px;
  text-align: center;
}

.warning-banner h3 {
  margin-bottom: 8px;
  color: white;
}

.warning-banner p {
  margin-bottom: 5px;
  font-weight: 500;
}

section {
  margin-bottom: 30px;
  border-left: 3px solid var(--primary-color);
  padding-left: 15px;
}

h2 {
  color: var(--secondary-color);
  margin-bottom: 15px;
  font-size: 1.3rem;
}

h3 {
  color: var(--accent-color);
  margin-bottom: 10px;
  font-size: 1.1rem;
}

h4 {
  color: var(--primary-color);
  margin-bottom: 8px;
  font-size: 1rem;
  font-weight: 600;
}

.data-categories {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.data-category {
  background-color: rgba(93, 105, 227, 0.05);
  border: 1px solid rgba(93, 105, 227, 0.2);
  border-radius: 8px;
  padding: 15px;
}

.retention-table {
  display: grid;
  gap: 10px;
  margin-top: 10px;
}

.retention-item {
  background-color: rgba(255, 255, 255, 0.05);
  padding: 10px;
  border-radius: 6px;
  border-left: 3px solid var(--accent-color);
}

.rights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 15px;
  margin: 15px 0;
}

.right-item {
  background-color: rgba(126, 119, 246, 0.1);
  border: 1px solid rgba(126, 119, 246, 0.3);
  padding: 15px;
  border-radius: 8px;
}

.right-item h4 {
  color: var(--secondary-color);
  margin-bottom: 5px;
}

.right-item p {
  margin-bottom: 0;
  font-size: 0.9rem;
  color: var(--dim-text);
}

.consent-controls {
  background-color: rgba(255, 152, 0, 0.1);
  border: 1px solid rgba(255, 152, 0, 0.3);
  padding: 15px;
  border-radius: 8px;
  margin-top: 10px;
}

.browser-instructions {
  margin-top: 15px;
  padding: 10px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}

.browser-instructions h4 {
  margin-bottom: 8px;
  color: var(--accent-color);
}

.browser-instructions p {
  margin-bottom: 5px;
  font-size: 0.9rem;
}

.contact-info {
  background-color: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.3);
  padding: 15px;
  border-radius: 8px;
}

ul {
  padding-left: 20px;
  margin-bottom: 15px;
}

li {
  margin-bottom: 8px;
  line-height: 1.5;
}

li ul {
  margin-top: 5px;
  margin-bottom: 5px;
}

a {
  color: var(--primary-color);
  text-decoration: underline;
  font-weight: 500;
}

a:hover {
  color: var(--secondary-color);
}

p {
  line-height: 1.6;
  margin-bottom: 12px;
}

strong {
  color: var(--light-text);
  font-weight: 600;
}

@media (max-width: 768px) {
  .privacy-container {
    padding: 15px;
  }
  
  .privacy-content {
    padding: 20px;
  }
  
  .rights-grid {
    grid-template-columns: 1fr;
  }
  
  .data-categories {
    gap: 15px;
  }
  
  h1 {
    font-size: 1.5rem;
  }
  
  h2 {
    font-size: 1.2rem;
  }
}
</style>