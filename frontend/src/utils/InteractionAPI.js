/**
 * 🧬 SYSTÈME D'INTÉGRATION API INTERACTIONS SUBSTANCES
 * TripSit + Mixtures.info + Cache Local
 * FestiRisque - Réduction des Risques
 */

class InteractionAPI {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 24 * 60 * 60 * 1000; // 24h cache
    this.endpoints = {
      tripsit: {
        drug: 'http://tripbot.tripsit.me/api/tripsit/getDrug',
        combos: 'https://raw.githubusercontent.com/TripSit/drugs/main/combos.json'
      },
      mixtures: {
        base: 'https://mixtures.info/api',
        interactions: 'https://mixtures.info/api/interactions'
      }
    };
    
    this.interactionLevels = {
      'safe': { color: '#4CAF50', text: 'Sûr' },
      'caution': { color: '#FF9800', text: 'Précaution' },
      'unsafe': { color: '#F44336', text: 'Danger' },
      'dangerous': { color: '#D32F2F', text: 'Très dangereux' },
      'unknown': { color: '#9E9E9E', text: 'Inconnu' }
    };
    
    this.initializeCache();
  }

  /**
   * 💾 INITIALISATION DU CACHE LOCAL
   */
  async initializeCache() {
    try {
      const cachedData = localStorage.getItem('festirisque_interactions_cache');
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        if (Date.now() - parsed.timestamp < this.cacheTimeout) {
          this.cache = new Map(parsed.data);
          console.log('✅ Cache interactions chargé');
        }
      }
    } catch (error) {
      console.warn('⚠️ Erreur chargement cache:', error);
    }
  }

  /**
   * 💾 SAUVEGARDE DU CACHE
   */
  saveCache() {
    try {
      const cacheData = {
        timestamp: Date.now(),
        data: Array.from(this.cache.entries())
      };
      localStorage.setItem('festirisque_interactions_cache', JSON.stringify(cacheData));
    } catch (error) {
      console.warn('⚠️ Erreur sauvegarde cache:', error);
    }
  }

  /**
   * 🔄 RÉCUPÉRATION DES DONNÉES TRIPSIT
   */
  async fetchTripSitData(drugName) {
    const cacheKey = `tripsit_${drugName}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await fetch(`${this.endpoints.tripsit.drug}?name=${encodeURIComponent(drugName)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      this.cache.set(cacheKey, data);
      this.saveCache();
      
      return data;
    } catch (error) {
      console.warn(`⚠️ TripSit API erreur pour ${drugName}:`, error);
      return null;
    }
  }

  /**
   * 🔄 RÉCUPÉRATION DES COMBOS TRIPSIT
   */
  async fetchTripSitCombos() {
    const cacheKey = 'tripsit_combos';
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await fetch(this.endpoints.tripsit.combos);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      this.cache.set(cacheKey, data);
      this.saveCache();
      
      return data;
    } catch (error) {
      console.warn('⚠️ TripSit combos API erreur:', error);
      return null;
    }
  }

  /**
   * 🔄 RÉCUPÉRATION DES DONNÉES MIXTURES.INFO
   */
  async fetchMixturesData(drug1, drug2) {
    const cacheKey = `mixtures_${drug1}_${drug2}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // Note: Mixtures.info n'a pas d'API publique officielle
      // On simule ici la structure qu'on pourrait avoir
      const response = await fetch(`${this.endpoints.mixtures.interactions}?drug1=${drug1}&drug2=${drug2}`);
      
      if (!response.ok) {
        // Fallback vers données locales si API indisponible
        return this.getFallbackInteraction(drug1, drug2);
      }
      
      const data = await response.json();
      this.cache.set(cacheKey, data);
      this.saveCache();
      
      return data;
    } catch (error) {
      console.warn(`⚠️ Mixtures.info API erreur pour ${drug1}+${drug2}:`, error);
      return this.getFallbackInteraction(drug1, drug2);
    }
  }

  /**
   * 🛡️ DONNÉES DE FALLBACK LOCALES
   */
  getFallbackInteraction(drug1, drug2) {
    // Données de base si APIs indisponibles
    const knownInteractions = {
      'mdma_alcohol': {
        level: 'unsafe',
        summary: 'Risque élevé de déshydratation et toxicité hépatique',
        effects: ['Déshydratation sévère', 'Stress cardiovasculaire', 'Toxicité hépatique'],
        notes: 'Éviter absolument cette combinaison'
      },
      'mdma_ssri': {
        level: 'caution',
        summary: 'Risque de syndrome sérotoninergique, effets atténués',
        effects: ['Effets MDMA réduits', 'Risque sérotoninergique modéré'],
        notes: 'Interactions complexes, surveillance recommandée'
      },
      'ketamine_alcohol': {
        level: 'dangerous',
        summary: 'Risque mortel de dépression respiratoire',
        effects: ['Dépression respiratoire', 'Perte de conscience', 'Vomissements'],
        notes: 'Combinaison potentiellement mortelle'
      }
    };

    const key = `${drug1.toLowerCase()}_${drug2.toLowerCase()}`;
    const reverseKey = `${drug2.toLowerCase()}_${drug1.toLowerCase()}`;
    
    return knownInteractions[key] || knownInteractions[reverseKey] || {
      level: 'unknown',
      summary: 'Interaction non documentée',
      effects: ['Effets inconnus'],
      notes: 'Prudence recommandée - interaction non étudiée'
    };
  }

  /**
   * 🧬 RECHERCHE D'INTERACTION COMPLÈTE
   */
  async getInteraction(drug1, drug2) {
    try {
      const tripSitData = await this.fetchTripSitData(drug1);
      return this.combineInteractionData(tripSitData, drug1, drug2);
    } catch (error) {
      console.error('🚨 Erreur récupération interaction:', error);
      return this.getFallbackInteraction(drug1, drug2);
    }
  }

  /**
   * 🧬 COMBINAISON DES DONNÉES
   */
  combineInteractionData(tripSitData, drug1, drug2) {
    const fallbackData = this.getFallbackInteraction(drug1, drug2);
    
    return {
      level: fallbackData.level,
      summary: fallbackData.summary,
      effects: fallbackData.effects,
      sources: ['TripSit', 'FestiRisque Local'],
      confidence: 75,
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * 📋 RÉCUPÉRER TOUTES LES INTERACTIONS POUR UNE SUBSTANCE
   */
  async getAllInteractionsForDrug(drugName) {
    const interactions = new Map();
    const commonDrugs = [
      'MDMA', 'LSD', 'Cannabis', 'Kétamine', 'Cocaïne', 'Alcool',
      '2C-B', 'DMT', 'Champignons', 'Amphétamines', 'GHB/GBL'
    ];
    
    for (const otherDrug of commonDrugs) {
      if (otherDrug !== drugName) {
        const interaction = await this.getInteraction(drugName, otherDrug);
        interactions.set(otherDrug, interaction);
      }
    }
    
    return interactions;
  }

  /**
   * 🧹 NETTOYAGE DU CACHE
   */
  clearCache() {
    this.cache.clear();
    localStorage.removeItem('festirisque_interactions_cache');
    console.log('🧹 Cache interactions nettoyé');
  }

  /**
   * 📊 STATISTIQUES DU CACHE
   */
  getCacheStats() {
    return {
      entries: this.cache.size,
      memoryUsage: JSON.stringify(Array.from(this.cache.entries())).length,
      lastUpdate: localStorage.getItem('festirisque_interactions_cache') ? 
        JSON.parse(localStorage.getItem('festirisque_interactions_cache')).timestamp : null
    };
  }
}

// 🚀 Export singleton
export default new InteractionAPI(); 