<template>
  <div class="enhanced-interactions">
    <div class="interaction-header">
      <h3>🧬 Interactions Avancées</h3>
      <div class="data-sources">
        <span class="source-badge tripsit">TripSit</span>
        <span class="source-badge mixtures">Mixtures.info</span>
        <span class="source-badge local">Local DB</span>
      </div>
    </div>

    <div class="interaction-search">
      <div class="drug-selector">
        <select v-model="selectedDrug1" @change="updateInteraction">
          <option value="">Sélectionner substance 1</option>
          <option v-for="drug in availableDrugs" :key="drug" :value="drug">
            {{ drug }}
          </option>
        </select>
        
        <span class="interaction-symbol">+</span>
        
        <select v-model="selectedDrug2" @change="updateInteraction">
          <option value="">Sélectionner substance 2</option>
          <option v-for="drug in availableDrugs" :key="drug" :value="drug">
            {{ drug }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="currentInteraction" class="interaction-result">
      <div class="interaction-level" :class="currentInteraction.level">
        <div class="level-indicator">
          <span class="level-icon">{{ getLevelIcon(currentInteraction.level) }}</span>
          <span class="level-text">{{ getLevelText(currentInteraction.level) }}</span>
        </div>
        <div class="confidence-score">
          <span class="confidence-label">Fiabilité:</span>
          <div class="confidence-bar">
            <div class="confidence-fill" :style="{ width: currentInteraction.confidence + '%' }"></div>
          </div>
          <span class="confidence-percent">{{ currentInteraction.confidence }}%</span>
        </div>
      </div>

      <div class="interaction-details">
        <div class="summary-section">
          <h4>📋 Résumé</h4>
          <p>{{ currentInteraction.summary }}</p>
        </div>

        <div class="effects-section" v-if="currentInteraction.effects && currentInteraction.effects.length">
          <h4>⚡ Effets observés</h4>
          <ul class="effects-list">
            <li v-for="effect in currentInteraction.effects" :key="effect">
              {{ effect }}
            </li>
          </ul>
        </div>

        <div class="notes-section" v-if="currentInteraction.notes">
          <h4>📝 Notes importantes</h4>
          <p class="warning-text">{{ currentInteraction.notes }}</p>
        </div>

        <div class="enhancement-info" v-if="currentInteraction.enhancement">
          <h4>📈 Modification des effets</h4>
          <div class="enhancement-details">
            <div v-if="currentInteraction.enhancement.synergy" class="synergy-info">
              <span class="enhancement-label">Synergie:</span>
              <span class="enhancement-value">{{ currentInteraction.enhancement.synergy }}</span>
            </div>
            <div v-if="currentInteraction.enhancement.potentiation" class="potentiation-info">
              <span class="enhancement-label">Potentialisation:</span>
              <span class="enhancement-value">{{ currentInteraction.enhancement.potentiation }}</span>
            </div>
            <div v-if="currentInteraction.enhancement.reduction" class="reduction-info">
              <span class="enhancement-label">Réduction:</span>
              <span class="enhancement-value">{{ currentInteraction.enhancement.reduction }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="sources-info">
        <h4>📚 Sources</h4>
        <div class="sources-list">
          <span v-for="source in currentInteraction.sources" :key="source" 
                class="source-tag" :class="source.toLowerCase().replace('.', '')">
            {{ source }}
          </span>
        </div>
        <div class="last-update">
          Dernière mise à jour: {{ formatDate(currentInteraction.lastUpdated) }}
        </div>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Recherche d'interactions...</p>
    </div>

    <div v-if="error" class="error-state">
      <p>❌ {{ error }}</p>
      <button @click="retryInteraction" class="retry-btn">Réessayer</button>
    </div>

    <div class="quick-combinations">
      <h4>🔥 Combinaisons courantes</h4>
      <div class="combo-grid">
        <button v-for="combo in quickCombos" :key="combo.name"
                @click="selectQuickCombo(combo)" 
                class="combo-button"
                :class="combo.level">
          <span class="combo-drugs">{{ combo.drugs.join(' + ') }}</span>
          <span class="combo-level">{{ getLevelText(combo.level) }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import InteractionAPI from '../utils/InteractionAPI.js'

export default {
  name: 'EnhancedInteractions',
  data() {
    return {
      selectedDrug1: '',
      selectedDrug2: '',
      currentInteraction: null,
      loading: false,
      error: null,
      
      availableDrugs: [
        'MDMA', 'LSD', 'Cannabis', 'Kétamine', 'Cocaïne', 'Alcool',
        '2C-B', 'DMT', 'Champignons', 'Amphétamines', 'GHB/GBL',
        'Speed', 'Méphédrone', '3-MMC', 'Opioïdes', 'Benzodiazépines'
      ],
      
      quickCombos: [
        { name: 'mdma-alcohol', drugs: ['MDMA', 'Alcool'], level: 'unsafe' },
        { name: 'mdma-ssri', drugs: ['MDMA', 'ISRS'], level: 'caution' },
        { name: 'ketamine-alcohol', drugs: ['Kétamine', 'Alcool'], level: 'dangerous' },
        { name: 'lsd-cannabis', drugs: ['LSD', 'Cannabis'], level: 'caution' },
        { name: 'cocaine-alcohol', drugs: ['Cocaïne', 'Alcool'], level: 'dangerous' },
        { name: 'mdma-lsd', drugs: ['MDMA', 'LSD'], level: 'caution' }
      ]
    }
  },
  
  methods: {
    async updateInteraction() {
      if (!this.selectedDrug1 || !this.selectedDrug2) {
        this.currentInteraction = null;
        return;
      }
      
      if (this.selectedDrug1 === this.selectedDrug2) {
        this.error = 'Veuillez sélectionner deux substances différentes';
        return;
      }
      
      this.loading = true;
      this.error = null;
      
      try {
        const interaction = await InteractionAPI.getInteraction(
          this.selectedDrug1, 
          this.selectedDrug2
        );
        
        this.currentInteraction = this.enhanceInteractionData(interaction);
      } catch (error) {
        this.error = 'Erreur lors de la récupération des données d\'interaction';
        console.error('Erreur interaction:', error);
      } finally {
        this.loading = false;
      }
    },
    
    enhanceInteractionData(interaction) {
      // Ajouter des informations sur les modifications d'effets
      const enhancement = this.getEffectEnhancement(
        this.selectedDrug1, 
        this.selectedDrug2
      );
      
      return {
        ...interaction,
        enhancement
      };
    },
    
    getEffectEnhancement(drug1, drug2) {
      const enhancements = {
        'MDMA_LSD': {
          synergy: 'Effets visuels amplifiés',
          potentiation: 'Empathie et connexion accrue',
          notes: 'Synergie positive documentée'
        },
        'MDMA_Cannabis': {
          synergy: 'Relaxation physique accrue',
          reduction: 'Peut masquer signes d\'alerte MDMA'
        },
        'LSD_Cannabis': {
          potentiation: 'Hallucinations visuelles intensifiées',
          notes: 'Peut augmenter anxiété chez certains'
        }
      };
      
      const key = `${drug1}_${drug2}`;
      const reverseKey = `${drug2}_${drug1}`;
      
      return enhancements[key] || enhancements[reverseKey] || null;
    },
    
    selectQuickCombo(combo) {
      this.selectedDrug1 = combo.drugs[0];
      this.selectedDrug2 = combo.drugs[1];
      this.updateInteraction();
    },
    
    retryInteraction() {
      this.error = null;
      this.updateInteraction();
    },
    
    getLevelIcon(level) {
      const icons = {
        'safe': '✅',
        'caution': '⚠️',
        'unsafe': '⚠️',
        'dangerous': '🚨',
        'unknown': '❓'
      };
      return icons[level] || '❓';
    },
    
    getLevelText(level) {
      const texts = {
        'safe': 'Sûr',
        'caution': 'Précaution',
        'unsafe': 'Danger',
        'dangerous': 'Très dangereux',
        'unknown': 'Inconnu'
      };
      return texts[level] || 'Inconnu';
    },
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  }
}
</script>

<style scoped>
.enhanced-interactions {
  background: var(--card-bg);
  border-radius: 16px;
  padding: 24px;
  margin: 20px 0;
  box-shadow: var(--shadow);
}

.interaction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.interaction-header h3 {
  color: var(--primary-color);
  margin: 0;
  font-size: 1.4rem;
}

.data-sources {
  display: flex;
  gap: 8px;
}

.source-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.source-badge.tripsit {
  background: rgba(76, 175, 80, 0.2);
  color: #4CAF50;
}

.source-badge.mixtures {
  background: rgba(33, 150, 243, 0.2);
  color: #2196F3;
}

.source-badge.local {
  background: rgba(255, 152, 0, 0.2);
  color: #FF9800;
}

.drug-selector {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.drug-selector select {
  flex: 1;
  padding: 12px;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  background: var(--input-bg);
  color: var(--text-color);
  font-size: 1rem;
}

.interaction-symbol {
  font-size: 1.2rem;
  font-weight: bold;
  color: var(--accent-color);
}

.interaction-result {
  border: 2px solid var(--border-color);
  border-radius: 12px;
  padding: 20px;
  margin: 20px 0;
}

.interaction-level {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  border-radius: 8px;
}

.interaction-level.safe {
  background: rgba(76, 175, 80, 0.1);
  border-left: 4px solid #4CAF50;
}

.interaction-level.caution {
  background: rgba(255, 152, 0, 0.1);
  border-left: 4px solid #FF9800;
}

.interaction-level.unsafe,
.interaction-level.dangerous {
  background: rgba(244, 67, 54, 0.1);
  border-left: 4px solid #F44336;
}

.level-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-icon {
  font-size: 1.2rem;
}

.level-text {
  font-weight: 600;
  font-size: 1.1rem;
}

.confidence-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.confidence-bar {
  width: 100px;
  height: 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.confidence-fill {
  height: 100%;
  background: linear-gradient(90deg, #FF5722 0%, #FF9800 50%, #4CAF50 100%);
  transition: width 0.3s ease;
}

.interaction-details {
  display: grid;
  gap: 20px;
}

.effects-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.effects-list li {
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
}

.effects-list li:last-child {
  border-bottom: none;
}

.warning-text {
  color: var(--accent-color);
  font-weight: 500;
  background: rgba(255, 107, 107, 0.1);
  padding: 10px;
  border-radius: 6px;
}

.enhancement-details {
  display: grid;
  gap: 10px;
}

.enhancement-label {
  font-weight: 600;
  color: var(--secondary-color);
}

.sources-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.source-tag {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.source-tag.tripsit {
  background: rgba(76, 175, 80, 0.2);
  color: #4CAF50;
}

.source-tag.mixturesinfo {
  background: rgba(33, 150, 243, 0.2);
  color: #2196F3;
}

.source-tag.festirisque {
  background: rgba(156, 39, 176, 0.2);
  color: #9C27B0;
}

.last-update {
  font-size: 0.9rem;
  color: var(--dim-text);
  font-style: italic;
}

.loading-state {
  text-align: center;
  padding: 40px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  text-align: center;
  padding: 20px;
  color: var(--accent-color);
}

.retry-btn {
  padding: 8px 16px;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  margin-top: 10px;
}

.combo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-top: 15px;
}

.combo-button {
  padding: 12px;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  background: var(--card-bg);
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
}

.combo-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.combo-button.unsafe,
.combo-button.dangerous {
  border-color: #F44336;
}

.combo-button.caution {
  border-color: #FF9800;
}

.combo-drugs {
  display: block;
  font-weight: 600;
  margin-bottom: 4px;
}

.combo-level {
  font-size: 0.9rem;
  color: var(--dim-text);
}

@media (max-width: 768px) {
  .drug-selector {
    flex-direction: column;
    gap: 10px;
  }
  
  .interaction-level {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
  
  .combo-grid {
    grid-template-columns: 1fr;
  }
}
</style> 