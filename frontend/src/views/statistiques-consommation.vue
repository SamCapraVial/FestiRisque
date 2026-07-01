<template>
  <div class="stats-page">
    <!-- Header simplifié -->
    <header class="stats-header">
      <button class="back-btn" @click="goBack">
        <i class="arrow">←</i>
        Retour
      </button>
      <div class="header-content">
        <h1>📊 Mes Statistiques</h1>
        <p>{{ entries.length }} consommations analysées</p>
      </div>
    </header>

    <!-- Pas de données -->
    <div v-if="entries.length === 0" class="empty-state">
      <div class="empty-icon">📈</div>
      <h2>Aucune donnée</h2>
      <p>Commence à enregistrer tes consommations pour voir tes statistiques.</p>
      <button class="primary-btn" @click="goToHistorique">
        Ajouter une consommation
      </button>
    </div>

    <!-- Contenu des stats -->
    <div v-else class="stats-content">
      <!-- Métriques principales -->
      <section class="metrics-section">
        <div class="metric-card">
          <div class="metric-icon">📊</div>
          <div class="metric-info">
            <span class="metric-value">{{ entries.length }}</span>
            <span class="metric-label">Total</span>
          </div>
        </div>
        
        <div class="metric-card">
          <div class="metric-icon">🎯</div>
          <div class="metric-info">
            <span class="metric-value">{{ stats.substances.length }}</span>
            <span class="metric-label">Substances</span>
          </div>
        </div>
        
        <div class="metric-card">
          <div class="metric-icon">📅</div>
          <div class="metric-info">
            <span class="metric-value">{{ stats.averagePerWeek }}</span>
            <span class="metric-label">Par semaine</span>
          </div>
        </div>
        
        <div class="metric-card">
          <div class="metric-icon">⏱️</div>
          <div class="metric-info">
            <span class="metric-value">{{ stats.daysSinceFirst }}</span>
            <span class="metric-label">Jours de suivi</span>
          </div>
        </div>
      </section>

      <!-- Graphiques principaux -->
      <section class="charts-section">
        <!-- Top substances -->
        <div class="chart-card">
          <h3>🏆 Top Substances</h3>
          <div class="substance-chart">
            <div 
              v-for="(substance, index) in stats.topSubstances" 
              :key="substance.name"
              class="substance-bar"
            >
              <div class="bar-info">
                <span class="substance-name">{{ substance.name }}</span>
                <span class="substance-count">{{ substance.count }}</span>
              </div>
              <div class="bar-track">
                <div 
                  class="bar-fill" 
                  :style="{ 
                    width: (substance.count / stats.maxCount) * 100 + '%',
                    backgroundColor: getColor(index)
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Répartition par jour -->
        <div class="chart-card">
          <h3>📅 Répartition hebdomadaire</h3>
          <div class="weekday-chart">
            <div 
              v-for="day in stats.weekdays" 
              :key="day.name"
              class="day-bar"
            >
              <div 
                class="day-fill" 
                :style="{ height: (day.count / stats.maxWeekday) * 100 + '%' }"
              ></div>
              <span class="day-label">{{ day.name }}</span>
              <span class="day-count">{{ day.count }}</span>
            </div>
          </div>
        </div>

        <!-- Tendance mensuelle -->
        <div class="chart-card full-width">
          <h3>📈 Évolution mensuelle</h3>
          <div class="monthly-chart">
            <div 
              v-for="month in stats.months" 
              :key="month.name"
              class="month-bar"
            >
              <div 
                class="month-fill" 
                :style="{ height: (month.count / stats.maxMonth) * 100 + '%' }"
              ></div>
              <span class="month-label">{{ month.name }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Insights -->
      <section class="insights-section">
        <h3>💡 Insights</h3>
        <div class="insights-grid">
          <div class="insight-card" v-for="insight in insights" :key="insight.id">
            <div class="insight-icon">{{ insight.icon }}</div>
            <div class="insight-content">
              <h4>{{ insight.title }}</h4>
              <p>{{ insight.message }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Actions -->
      <section class="actions-section">
        <button class="action-btn export" @click="exportData">
          <i>📤</i>
          Exporter
        </button>
        <button class="action-btn refresh" @click="refreshData">
          <i>🔄</i>
          Actualiser
        </button>
      </section>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatistiquesConsommation',
  data() {
    return {
      entries: [],
      colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3']
    }
  },
  computed: {
    stats() {
      if (this.entries.length === 0) return this.getEmptyStats();
      
      return {
        substances: this.getUniqueSubstances(),
        topSubstances: this.getTopSubstances(),
        maxCount: this.getMaxCount(),
        weekdays: this.getWeekdayStats(),
        maxWeekday: this.getMaxWeekday(),
        months: this.getMonthlyStats(),
        maxMonth: this.getMaxMonth(),
        averagePerWeek: this.getAveragePerWeek(),
        daysSinceFirst: this.getDaysSinceFirst()
      };
    },
    insights() {
      if (this.entries.length === 0) return [];
      
      const insights = [];
      
      // Analyse fréquence
      if (this.stats.averagePerWeek > 5) {
        insights.push({
          id: 1,
          icon: '⚠️',
          title: 'Fréquence élevée',
          message: `${this.stats.averagePerWeek} consommations par semaine en moyenne`
        });
      } else if (this.stats.averagePerWeek < 1) {
        insights.push({
          id: 2,
          icon: '✅',
          title: 'Consommation modérée',
          message: 'Fréquence relativement faible'
        });
      }
      
      // Substance principale
      const topSubstance = this.stats.topSubstances[0];
      if (topSubstance) {
        const percentage = Math.round((topSubstance.count / this.entries.length) * 100);
        insights.push({
          id: 3,
          icon: '🎯',
          title: 'Substance principale',
          message: `${topSubstance.name} représente ${percentage}% de tes consommations`
        });
      }
      
      // Diversité
      if (this.stats.substances.length > 5) {
        insights.push({
          id: 4,
          icon: '🌈',
          title: 'Grande variété',
          message: `${this.stats.substances.length} substances différentes testées`
        });
      }
      
      return insights;
    }
  },
  mounted() {
    this.loadEntries();
  },
  methods: {
    loadEntries() {
      const saved = localStorage.getItem('historique_consommation');
      if (saved) {
        this.entries = JSON.parse(saved);
      }
    },
    getEmptyStats() {
      return {
        substances: [],
        topSubstances: [],
        maxCount: 1,
        weekdays: [],
        maxWeekday: 1,
        months: [],
        maxMonth: 1,
        averagePerWeek: 0,
        daysSinceFirst: 0
      };
    },
    getUniqueSubstances() {
      return [...new Set(this.entries.map(entry => entry.substance))];
    },
    getTopSubstances() {
      const counts = {};
      this.entries.forEach(entry => {
        counts[entry.substance] = (counts[entry.substance] || 0) + 1;
      });
      
      return Object.entries(counts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
    },
    getMaxCount() {
      const topSubstances = this.getTopSubstances();
      return topSubstances.length > 0 ? topSubstances[0].count : 1;
    },
    getWeekdayStats() {
      const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      const counts = new Array(7).fill(0);
      
      this.entries.forEach(entry => {
        const dayOfWeek = (new Date(entry.date).getDay() + 6) % 7;
        counts[dayOfWeek]++;
      });
      
      return days.map((name, index) => ({ name, count: counts[index] }));
    },
    getMaxWeekday() {
      const weekdays = this.getWeekdayStats();
      return Math.max(...weekdays.map(d => d.count), 1);
    },
    getMonthlyStats() {
      const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
      const counts = new Array(12).fill(0);
      
      this.entries.forEach(entry => {
        const month = new Date(entry.date).getMonth();
        counts[month]++;
      });
      
      return months.map((name, index) => ({ name, count: counts[index] }));
    },
    getMaxMonth() {
      const months = this.getMonthlyStats();
      return Math.max(...months.map(m => m.count), 1);
    },
    getAveragePerWeek() {
      if (this.entries.length === 0) return 0;
      const weeks = this.getDaysSinceFirst() / 7;
      return Math.round((this.entries.length / weeks) * 10) / 10;
    },
    getDaysSinceFirst() {
      if (this.entries.length === 0) return 0;
      const sortedEntries = [...this.entries].sort((a, b) => new Date(a.date) - new Date(b.date));
      const firstDate = new Date(sortedEntries[0].date);
      const today = new Date();
      return Math.ceil((today - firstDate) / (1000 * 60 * 60 * 24));
    },
    getColor(index) {
      return this.colors[index % this.colors.length];
    },
    goBack() {
      this.$router.go(-1);
    },
    goToHistorique() {
      this.$router.push('/historique-consommation');
    },
    exportData() {
      // Vérifier qu'il y a des données à exporter
      if (this.entries.length === 0) {
        alert('❌ Aucune donnée à exporter. Ajoute d\'abord des consommations.');
        return;
      }

      try {
        // Créer les données à exporter
        const data = {
          app: 'FestiRisque - Historique de Consommation',
          version: '1.0',
          exportDate: new Date().toISOString(),
          totalEntries: this.entries.length,
          dateRange: {
            from: this.entries.length > 0 ? [...this.entries].sort((a, b) => new Date(a.date) - new Date(b.date))[0].date : null,
            to: this.entries.length > 0 ? [...this.entries].sort((a, b) => new Date(b.date) - new Date(a.date))[0].date : null
          },
          entries: this.entries,
          statistics: this.stats,
          insights: this.insights
        };
        
        // Créer et télécharger le fichier
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const fileName = `festirisque-stats-${new Date().toISOString().split('T')[0]}.json`;
        a.download = fileName;
        
        // Ajouter temporairement au DOM pour certains navigateurs
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Nettoyer l'URL
        URL.revokeObjectURL(url);
        
        // Notification de succès
        alert(`✅ Données exportées avec succès !\nFichier: ${fileName}\n${this.entries.length} consommations exportées.`);
        
      } catch (error) {
        console.error('Erreur lors de l\'export:', error);
        alert('❌ Erreur lors de l\'export des données. Réessaie plus tard.');
      }
    },
    refreshData() {
      try {
        this.loadEntries();
        
        // Notification de succès
        if (this.entries.length > 0) {
          alert(`🔄 Données actualisées !\n${this.entries.length} consommations chargées.`);
        } else {
          alert('🔄 Données actualisées.\nAucune consommation trouvée.');
        }
      } catch (error) {
        console.error('Erreur lors du rafraîchissement:', error);
        alert('❌ Erreur lors du rafraîchissement des données.');
      }
    }
  }
}
</script>

<style scoped>
.stats-page {
  min-height: 100vh;
  background: var(--bg-color);
  padding-bottom: 2rem;
}

/* Header */
.stats-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  position: relative;
}

.back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.arrow {
  font-size: 1.2rem;
}

.header-content {
  text-align: center;
}

.header-content h1 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.header-content p {
  opacity: 0.9;
  margin: 0;
}

/* État vide */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  max-width: 400px;
  margin: 2rem auto;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h2 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: var(--light-text);
}

.empty-state p {
  color: var(--dim-text);
  margin-bottom: 2rem;
}

.primary-btn {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

/* Contenu */
.stats-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* Métriques */
.metrics-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 3rem;
}

.metric-card {
  background: var(--card-bg);
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
}

.metric-icon {
  font-size: 2rem;
}

.metric-info {
  display: flex;
  flex-direction: column;
}

.metric-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
}

.metric-label {
  font-size: 0.9rem;
  color: var(--dim-text);
}

/* Graphiques */
.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.chart-card {
  background: var(--card-bg);
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.chart-card.full-width {
  grid-column: 1 / -1;
}

.chart-card h3 {
  font-size: 1.2rem;
  margin: 0 0 1.5rem 0;
  color: var(--light-text);
}

/* Graphique substances */
.substance-chart {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.substance-bar {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.bar-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.substance-name {
  font-weight: 500;
  color: var(--light-text);
}

.substance-count {
  font-weight: 600;
  color: var(--primary-color);
}

.bar-track {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* Graphique jours */
.weekday-chart {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 150px;
  gap: 0.5rem;
}

.day-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
}

.day-fill {
  width: 100%;
  background: #45B7D1;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
  margin-bottom: auto;
  min-height: 2px;
}

.day-label {
  font-size: 0.8rem;
  color: var(--dim-text);
  margin: 0.5rem 0 0.2rem 0;
}

.day-count {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--light-text);
}

/* Graphique mensuel */
.monthly-chart {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 120px;
  gap: 0.2rem;
}

.month-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
}

.month-fill {
  width: 100%;
  background: #96CEB4;
  border-radius: 2px 2px 0 0;
  transition: height 0.3s ease;
  margin-bottom: auto;
  min-height: 1px;
}

.month-label {
  font-size: 0.7rem;
  color: var(--dim-text);
  margin-top: 0.3rem;
}

/* Insights */
.insights-section {
  margin-bottom: 3rem;
}

.insights-section h3 {
  font-size: 1.3rem;
  margin: 0 0 1.5rem 0;
  color: var(--light-text);
}

.insights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.insight-card {
  background: var(--card-bg);
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.insight-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.insight-content h4 {
  font-size: 1rem;
  margin: 0 0 0.5rem 0;
  color: var(--light-text);
}

.insight-content p {
  font-size: 0.9rem;
  color: var(--dim-text);
  margin: 0;
  line-height: 1.4;
}

/* Actions */
.actions-section {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.action-btn {
  background: var(--card-bg);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: var(--light-text);
  padding: 1rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.action-btn i {
  font-style: normal;
}

/* Responsive */
@media (max-width: 768px) {
  .stats-content {
    padding: 1rem;
  }
  
  .metrics-section {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }
  
  .metric-card {
    padding: 1rem;
  }
  
  .charts-section {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .insights-grid {
    grid-template-columns: 1fr;
  }
  
  .actions-section {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 480px) {
  .stats-header {
    padding: 1rem;
  }
  
  .header-content h1 {
    font-size: 1.5rem;
  }
  
  .metric-value {
    font-size: 1.5rem;
  }
}
</style> 