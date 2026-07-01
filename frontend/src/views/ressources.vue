<template>
  <div class="resources-container">
    <h1 class="page-title">Ressources</h1>
    <p class="page-subtitle">Associations, guides et centres d'aide pour la réduction des risques</p>
    
    <!-- Associations Nationales -->
    <div class="section resources-section associations-section">
      <div class="section-header">
        <div class="section-icon associations-icon">🏢</div>
        <h2 class="section-title">Associations nationales</h2>
      </div>
      
      <div class="resources-list">
        <div class="resource-card">
          <h3 class="resource-title">Drogues Info Service</h3>
          <p class="resource-desc">Service national d'information et de prévention sur les drogues et les dépendances.</p>
          <div class="resource-contacts">
            <a href="tel:0800231313" class="contact-button phone-button">
              <span class="contact-icon">📞</span>
              <span class="contact-text">0 800 23 13 13</span>
            </a>
            <a href="https://drogues-info-service.fr/" target="_blank" class="contact-button web-button">
              <span class="contact-icon">🌐</span>
              <span class="contact-text">Site web</span>
            </a>
          </div>
        </div>
        
        <div class="resource-card">
          <h3 class="resource-title">Alcool Info Service</h3>
          <p class="resource-desc">Information, aide et soutien sur les questions liées à l'alcool.</p>
          <div class="resource-contacts">
            <a href="tel:0980980930" class="contact-button phone-button">
              <span class="contact-icon">📞</span>
              <span class="contact-text">0 980 980 930</span>
            </a>
            <a href="https://www.alcool-info-service.fr/" target="_blank" class="contact-button web-button">
              <span class="contact-icon">🌐</span>
              <span class="contact-text">Site web</span>
            </a>
          </div>
        </div>
        
        <div class="resource-card">
          <h3 class="resource-title">ASUD (Auto-Support des Usagers de Drogues)</h3>
          <p class="resource-desc">Association d'usagers qui défend une politique de réduction des risques.</p>
          <div class="resource-contacts">
            <a href="https://www.asud.org/" target="_blank" class="contact-button web-button">
              <span class="contact-icon">🌐</span>
              <span class="contact-text">Site web</span>
            </a>
          </div>
        </div>
        
        <div class="resource-card">
          <h3 class="resource-title">Techno+</h3>
          <p class="resource-desc">Association de réduction des risques en milieu festif techno.</p>
          <div class="resource-contacts">
            <a href="https://technoplus.org/" target="_blank" class="contact-button web-button">
              <span class="contact-icon">🌐</span>
              <span class="contact-text">Site web</span>
            </a>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Guides et documents -->
    <div class="section resources-section guides-section">
      <div class="section-header">
        <div class="section-icon guides-icon">📚</div>
        <h2 class="section-title">Guides et documents</h2>
      </div>
      
      <div class="resources-list">
        <div class="resource-card">
          <h3 class="resource-title">PsychoACTIF</h3>
          <p class="resource-desc">Communauté de réduction des risques avec guides d'information par substance.</p>
          <div class="resource-contacts">
            <a href="https://www.psychoactif.org/" target="_blank" class="contact-button web-button">
              <span class="contact-icon">🌐</span>
              <span class="contact-text">Site web</span>
            </a>
          </div>
        </div>
        
        <div class="resource-card">
          <h3 class="resource-title">CEID Addictions</h3>
          <p class="resource-desc">Centre d'information et de ressources sur les addictions avec documents téléchargeables.</p>
          <div class="resource-contacts">
            <a href="https://www.ceid-addiction.com/" target="_blank" class="contact-button web-button">
              <span class="contact-icon">🌐</span>
              <span class="contact-text">Site web</span>
            </a>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Centres d'aide -->
    <div class="section resources-section centers-section">
      <div class="section-header">
        <div class="section-icon centers-icon">🏥</div>
        <h2 class="section-title">Centres d'aide</h2>
      </div>
      
      <div class="resources-list">
        <div class="resource-card">
          <h3 class="resource-title">CAARUD</h3>
          <p class="resource-desc">Centres d'Accueil et d'Accompagnement à la Réduction des risques des Usagers de Drogues qui accueillent les usagers et proposent du matériel de réduction des risques.</p>
          <div class="resource-contacts">
            <a href="https://annuaire.action-sociale.org/etablissements/readaptation-sociale/centre-d-accueil-et-d-accompagnement-a-la-reduction-des-risques-pour-usagers-de-drogues--c-a-a-r-u-d--178.html" target="_blank" class="contact-button location-button">
              <span class="contact-icon">📍</span>
              <span class="contact-text">Trouver un CAARUD</span>
            </a>
          </div>
        </div>
        
        <div class="resource-card">
          <h3 class="resource-title">CSAPA</h3>
          <p class="resource-desc">Centres de Soins, d'Accompagnement et de Prévention en Addictologie spécialisés pour l'aide aux personnes souffrant d'addictions.</p>
          <div class="resource-contacts">
            <a href="https://annuaire.action-sociale.org/" target="_blank" class="contact-button location-button">
              <span class="contact-icon">📍</span>
              <span class="contact-text">Trouver un CSAPA</span>
            </a>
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

<style scoped>
.resources-container {
  padding: 1rem;
  padding-bottom: 2rem;
  width: 100%;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  text-align: center;
  margin: 1.5rem 0 0.5rem;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.page-subtitle {
  font-size: 1rem;
  color: var(--dim-text);
  text-align: center;
  margin-bottom: 2rem;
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

.section-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0;
  color: var(--light-text);
}

.associations-icon {
  background-color: rgba(156, 39, 176, 0.15);
  color: #AB47BC;
}

.guides-icon {
  background-color: rgba(255, 152, 0, 0.15);
  color: #FFA726;
}

.centers-icon {
  background-color: rgba(0, 150, 136, 0.15);
  color: #26A69A;
}

/* Resources Section */
.resources-section {
  margin-top: 1rem;
}

.associations-section {
  border-left: 4px solid #AB47BC;
}

.guides-section {
  border-left: 4px solid #FFA726;
}

.centers-section {
  border-left: 4px solid #26A69A;
}

.resources-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.resource-card {
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: var(--border-radius);
  padding: 1rem;
}

.resource-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--light-text);
}

.resource-desc {
  font-size: 0.85rem;
  color: var(--dim-text);
  margin: 0 0 0.8rem 0;
  line-height: 1.4;
}

.resource-contacts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-top: 0.7rem;
}

.contact-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: rgba(0, 0, 0, 0.25);
  border-radius: 50px;
  padding: 0.5rem 1rem;
  text-decoration: none;
  transition: transform 0.2s, background-color 0.2s;
}

.contact-button:hover {
  transform: translateY(-2px);
  background-color: rgba(0, 0, 0, 0.35);
}

.contact-icon {
  font-size: 1rem;
}

.contact-text {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--light-text);
}

.phone-button {
  background-color: rgba(138, 43, 226, 0.25);
}

.web-button {
  background-color: rgba(30, 144, 255, 0.25);
}

.location-button {
  background-color: rgba(77, 182, 172, 0.25);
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
  .resources-container {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 2.5rem;
    margin-top: 2rem;
  }
  
  .page-subtitle {
    font-size: 1.1rem;
    margin-bottom: 3rem;
  }
  
  .resources-list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
}

@media (min-width: 1024px) {
  .resources-list {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
}
</style> 