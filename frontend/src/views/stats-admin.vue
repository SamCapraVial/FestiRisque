<template>
  <div class="stats-admin-container">
    <!-- Header avec authentification -->
    <div class="admin-header">
      <h1 class="admin-title">🔐 Administration - Statistiques PWA</h1>
      <p class="admin-subtitle">Tableau de bord en temps réel</p>
      <div class="auth-status">
        <span class="auth-badge">🔑 Accès autorisé</span>
        <button @click="logout" class="logout-btn">Déconnexion</button>
        </div>
      </div>

    <!-- Loading ou erreur -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Chargement des statistiques...</p>
    </div>

    <div v-else-if="error" class="error-container">
      <p class="error-message">❌ {{ error }}</p>
      <button @click="loadStats" class="retry-btn">Réessayer</button>
    </div>

    <!-- Dashboard principal -->
    <div v-else class="admin-dashboard">
      <!-- Métriques rapides -->
      <div class="metrics-grid">
        <div class="metric-card installs">
          <div class="metric-icon">📱</div>
          <div class="metric-content">
            <h3 class="metric-value">{{ stats.total_installs }}</h3>
            <p class="metric-label">Installations PWA</p>
          </div>
        </div>
        
        <div class="metric-card users">
          <div class="metric-icon">👥</div>
          <div class="metric-content">
            <h3 class="metric-value">{{ stats.total_active_users }}</h3>
            <p class="metric-label">Utilisateurs actifs</p>
          </div>
        </div>
        
        <div class="metric-card weekly">
          <div class="metric-icon">📈</div>
          <div class="metric-content">
            <h3 class="metric-value">{{ stats.this_week_installs }}</h3>
            <p class="metric-label">Cette semaine</p>
          </div>
        </div>
        
        <div class="metric-card average">
          <div class="metric-icon">📊</div>
          <div class="metric-content">
            <h3 class="metric-value">{{ stats.avg_daily_users }}</h3>
            <p class="metric-label">Moyenne quotidienne</p>
          </div>
        </div>
      </div>

      <!-- Graphiques et analyses -->
      <div class="charts-grid">
        <!-- Répartition par appareils -->
        <div class="chart-card">
          <h3 class="chart-title">📱 Répartition par appareils</h3>
          <div v-if="stats.device_stats.length > 0" class="device-chart">
            <div 
              v-for="device in stats.device_stats" 
              :key="device.device_type"
              class="device-bar"
              :style="{ width: device.percentage + '%' }"
            >
              <span class="device-label">{{ device.device_type }}</span>
              <span class="device-count">{{ device.install_count }}</span>
            </div>
          </div>
          <p v-else class="no-data">Aucune donnée disponible</p>
        </div>
        
        <!-- Installations par heure -->
        <div class="chart-card">
          <h3 class="chart-title">⏰ Répartition horaire</h3>
          <div class="hourly-chart">
            <div 
              v-for="(count, hour) in stats.hourly_stats" 
              :key="hour"
              class="hour-bar"
              :style="{ height: getBarHeight(count, Math.max(...stats.hourly_stats)) + '%' }"
              :title="`${hour}h: ${count} installations`"
            >
              <span class="hour-label">{{ hour }}h</span>
        </div>
        </div>
        </div>
        
        <!-- Évolution quotidienne -->
        <div class="chart-card full-width">
          <h3 class="chart-title">📅 Évolution quotidienne (7 derniers jours)</h3>
          <div v-if="stats.daily_stats.length > 0" class="daily-chart">
            <div 
              v-for="day in stats.daily_stats.slice(-7)" 
              :key="day.date"
              class="day-bar"
              :style="{ height: getBarHeight(day.installs, Math.max(...stats.daily_stats.map(d => d.installs))) + '%' }"
            >
              <span class="day-label">{{ formatDate(day.date) }}</span>
              <span class="day-count">{{ day.installs }}</span>
            </div>
          </div>
          <p v-else class="no-data">Aucune donnée quotidienne disponible</p>
        </div>
      </div>

      <!-- Informations techniques -->
      <div class="tech-info">
        <h3 class="tech-title">ℹ️ Informations techniques</h3>
        <div class="tech-grid">
          <div class="tech-item">
            <span class="tech-label">Base de données :</span>
            <span class="tech-value">{{ stats.database_type }}</span>
          </div>
          <div class="tech-item">
            <span class="tech-label">Dernière mise à jour :</span>
            <span class="tech-value">{{ formatDateTime(stats.last_updated) }}</span>
          </div>
          <div class="tech-item">
            <span class="tech-label">Points de données :</span>
            <span class="tech-value">{{ stats.stats_summary?.total_data_points || 0 }}</span>
        </div>
          <div class="tech-item">
            <span class="tech-label">Taux de croissance :</span>
            <span class="tech-value">{{ stats.growth_rate }}%</span>
      </div>
    </div>
    </div>
    
      <!-- Actions -->
      <div class="admin-actions">
        <button @click="loadStats" class="action-btn refresh">🔄 Actualiser</button>
        <button @click="exportData" class="action-btn export">📄 Exporter PDF</button>
        <button @click="viewRawData" class="action-btn raw">🔍 Données brutes</button>
    </div>

      <!-- Modal données brutes -->
      <div v-if="showRawData" class="modal-overlay" @click="showRawData = false">
        <div class="modal-content" @click.stop>
          <h3>📊 Données brutes JSON</h3>
          <pre class="raw-data">{{ JSON.stringify(stats, null, 2) }}</pre>
          <button @click="showRawData = false" class="close-modal">Fermer</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// Import dynamique simplifié pour éviter les erreurs de build

export default {
  name: 'StatsAdmin',
  data() {
    return {
      stats: {
        total_installs: 0,
        total_active_users: 0,
        this_week_installs: 0,
        avg_daily_users: 0,
        growth_rate: 0,
        device_stats: [],
        hourly_stats: Array(24).fill(0),
        daily_stats: [],
        database_type: 'Local JSON',
        last_updated: new Date().toISOString(),
        stats_summary: {
          total_data_points: 0,
          data_retention_days: 365
        }
      },
      loading: true,
      error: null,
      showRawData: false,
      refreshInterval: null
    }
  },
  async mounted() {
    await this.loadStats();
    // Auto-refresh toutes les 30 secondes
    this.refreshInterval = setInterval(() => {
      this.loadStats(false); // false = pas de spinner
    }, 30000);
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      }
  },
  methods: {
    normalizeStatsData(raw) {
      const totalInstalls = raw?.totalInstalls || 0;
      const totalActiveUsers = raw?.totalActiveUsers || 0;
      const avgDailyUsers = raw?.avgDailyUsers || 0;

      // Convertit l'objet {device: count} en tableau trié
      const deviceEntries = Object.entries(raw?.deviceStats || {});
      const device_stats = deviceEntries
        .map(([device_type, install_count]) => ({
          device_type,
          install_count,
          percentage: totalInstalls > 0 ? Math.round((install_count / totalInstalls) * 100) : 0
        }))
        .sort((a, b) => b.install_count - a.install_count);

      // Convertit l'objet {date: count} en tableau [{date, installs}]
      const daily_stats = Object.entries(raw?.dailyStats || {})
        .map(([date, installs]) => ({ date, installs }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      // Installations sur 7 jours glissants
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const thisWeekInstalls = daily_stats
        .filter((d) => new Date(d.date) >= sevenDaysAgo)
        .reduce((sum, d) => sum + (d.installs || 0), 0);

      // Croissance simple: comparaison 7 derniers jours vs 7 jours précédents
      const recent7 = daily_stats.slice(-7).reduce((sum, d) => sum + (d.installs || 0), 0);
      const previous7 = daily_stats.slice(-14, -7).reduce((sum, d) => sum + (d.installs || 0), 0);
      const growth_rate = previous7 > 0
        ? Math.round(((recent7 - previous7) / previous7) * 100)
        : (recent7 > 0 ? 100 : 0);

      return {
        total_installs: totalInstalls,
        total_active_users: totalActiveUsers,
        this_week_installs: thisWeekInstalls,
        avg_daily_users: avgDailyUsers,
        growth_rate,
        device_stats,
        hourly_stats: raw?.hourlyStats || Array(24).fill(0),
        daily_stats,
        database_type: 'Local JSON',
        last_updated: raw?.lastUpdated || new Date().toISOString(),
        stats_summary: {
          total_data_points: totalInstalls,
          data_retention_days: 365
        }
      };
    },

    async loadStats(showLoading = true) {
      if (showLoading) this.loading = true;
      this.error = null;
      
      try {
        const candidateUrls = [
          '/api/pwa-stats/sam123',
          '/api-php/pwa-stats.php?token=sam123'
        ];

        let lastError = null;
        let raw = null;

        for (const url of candidateUrls) {
          try {
            const response = await fetch(url);
            if (!response.ok) {
              throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const contentType = response.headers.get('content-type') || '';
            if (!contentType.includes('application/json')) {
              throw new Error('Réponse non JSON (HTML reçu)');
            }

            raw = await response.json();
            break;
          } catch (e) {
            lastError = e;
          }
        }

        if (!raw) {
          throw lastError || new Error('Aucune source de stats disponible');
        }

        this.stats = this.normalizeStatsData(raw);
      } catch (err) {
        this.error = `Erreur de chargement: ${err.message}`;
        console.error('Erreur stats:', err);
      } finally {
        this.loading = false;
      }
    },
    
    logout() {
      // Supprimer le token stocké et rediriger
      localStorage.removeItem('admin_authenticated');
      this.$router.push('/');
    },
    
    getBarHeight(value, max) {
      if (max === 0) return 0;
      return Math.max((value / max) * 100, 5); // Minimum 5% pour la visibilité
    },
    
    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    },
    
    formatDateTime(dateString) {
      const date = new Date(dateString);
      return date.toLocaleString('fr-FR');
    },
    
    async exportData() {
      let loadingNotification = null;
      
      try {
        // Afficher un indicateur de chargement
        loadingNotification = this.showLoadingNotification('Génération du rapport PDF...');
        
        console.log('🚀 Début génération PDF admin...');
        
        // Charger jsPDF dynamiquement
        const jsPDFModule = await import('jspdf');
        const jsPDF = jsPDFModule.default;
        
        console.log('📚 jsPDF admin chargé avec succès');
        
        // Créer le PDF
        const pdf = new jsPDF();
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        let currentY = 20;
        
        // En-tête du rapport
        pdf.setFontSize(20);
        pdf.setTextColor(51, 51, 51);
        pdf.text('📊 Rapport Statistiques FestiRisque', 20, currentY);
        currentY += 10;
        
        pdf.setFontSize(12);
        pdf.setTextColor(102, 102, 102);
        const reportDate = new Date().toLocaleDateString('fr-FR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        pdf.text(`Généré le ${reportDate}`, 20, currentY);
        currentY += 20;
        
        // Métriques principales
        pdf.setFontSize(16);
        pdf.setTextColor(51, 51, 51);
        pdf.text('📈 Métriques Principales', 20, currentY);
        currentY += 15;
        
        pdf.setFontSize(11);
        pdf.setTextColor(68, 68, 68);
        const metrics = [
          `Installations PWA totales: ${this.stats.total_installs}`,
          `Utilisateurs actifs: ${this.stats.total_active_users}`,
          `Installations cette semaine: ${this.stats.this_week_installs}`,
          `Moyenne quotidienne: ${this.stats.avg_daily_users}`,
          `Taux de croissance: ${this.stats.growth_rate}%`
        ];
        
        metrics.forEach(metric => {
          pdf.text(`• ${metric}`, 25, currentY);
          currentY += 8;
        });
        currentY += 10;
        
        // Analyse des appareils (textuelle)
        if (this.stats.device_stats && this.stats.device_stats.length > 0) {
          pdf.setFontSize(16);
          pdf.setTextColor(51, 51, 51);
          pdf.text('📱 Répartition par appareils', 20, currentY);
          currentY += 15;
          
          pdf.setFontSize(11);
          pdf.setTextColor(68, 68, 68);
          
          this.stats.device_stats.forEach(device => {
            pdf.text(`• ${device.device_type}: ${device.install_count} installations`, 25, currentY);
            currentY += 6;
          });
          currentY += 10;
        }
        
        // Analyse horaire (textuelle)
        if (this.stats.hourly_stats && this.stats.hourly_stats.some(h => h > 0)) {
          pdf.setFontSize(16);
          pdf.setTextColor(51, 51, 51);
          pdf.text('⏰ Répartition horaire', 20, currentY);
          currentY += 15;
          
          pdf.setFontSize(11);
          pdf.setTextColor(68, 68, 68);
          
          this.stats.hourly_stats.forEach((count, hour) => {
            if (count > 0) {
              pdf.text(`• ${hour}h: ${count} installations`, 25, currentY);
              currentY += 6;
            }
          });
          currentY += 10;
        }
        
        // Évolution quotidienne (textuelle)
        if (this.stats.daily_stats && this.stats.daily_stats.length > 0) {
          pdf.setFontSize(16);
          pdf.setTextColor(51, 51, 51);
          pdf.text('📅 Dernières activités', 20, currentY);
          currentY += 15;
          
          pdf.setFontSize(11);
          pdf.setTextColor(68, 68, 68);
          
          // Afficher les 7 derniers jours
          const lastWeek = this.stats.daily_stats.slice(-7);
          lastWeek.forEach(day => {
            const date = new Date(day.date).toLocaleDateString('fr-FR');
            pdf.text(`• ${date}: ${day.installs} installations`, 25, currentY);
            currentY += 6;
          });
          currentY += 10;
        }
        
        // Informations techniques
        if (currentY > pageHeight - 80) {
          pdf.addPage();
          currentY = 20;
        }
        
        pdf.setFontSize(16);
        pdf.setTextColor(51, 51, 51);
        pdf.text('ℹ️ Informations Techniques', 20, currentY);
        currentY += 15;
        
        pdf.setFontSize(11);
        pdf.setTextColor(68, 68, 68);
        const techInfo = [
          `Base de données: ${this.stats.database_type}`,
          `Dernière mise à jour: ${this.formatDateTime(this.stats.last_updated)}`,
          `Points de données: ${this.stats.stats_summary?.total_data_points || 0}`,
          `Rétention des données: ${this.stats.stats_summary?.data_retention_days || 365} jours`
        ];
        
        techInfo.forEach(info => {
          pdf.text(`• ${info}`, 25, currentY);
          currentY += 8;
        });
        
        // Pied de page
        pdf.setFontSize(8);
        pdf.setTextColor(153, 153, 153);
        pdf.text('Rapport généré automatiquement par FestiRisque Analytics', 20, pageHeight - 10);
        
        console.log('✅ PDF admin généré avec succès');
        
        // Supprimer l'indicateur de chargement
        if (loadingNotification) {
          loadingNotification.remove();
        }
        
        // Télécharger le PDF
        const fileName = `FestiRisque-Rapport-${new Date().toISOString().split('T')[0]}.pdf`;
        pdf.save(fileName);
        
        console.log('💾 Fichier admin téléchargé:', fileName);
        
        // Notification de succès
        this.showSuccessNotification('Rapport PDF généré avec succès !');
        
      } catch (error) {
        console.error('❌ Erreur génération PDF admin:', error);
        console.error('Stack:', error.stack);
        
        // S'assurer de supprimer le loading
        if (loadingNotification) {
          loadingNotification.remove();
        }
        
        this.showErrorNotification(`❌ Erreur: ${error.message || 'Problème de génération PDF'}`);
      }
    },
    
    async generateDeviceChart() {
      return new Promise((resolve) => {
        // Créer un canvas temporaire
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
        
        new Chart(ctx, {
          type: 'doughnut',
        data: {
            labels: this.stats.device_stats.map(d => d.device_type),
          datasets: [{
              data: this.stats.device_stats.map(d => d.install_count),
              backgroundColor: colors.slice(0, this.stats.device_stats.length),
              borderWidth: 2,
              borderColor: '#fff'
          }]
        },
        options: {
            responsive: false,
            plugins: {
              title: {
                display: true,
                text: '📱 Répartition par Appareils',
                font: { size: 16, weight: 'bold' },
                color: '#333'
              },
              legend: {
                position: 'bottom',
                labels: {
                  padding: 15,
                  font: { size: 12 },
                  color: '#444'
                }
              }
            },
            animation: {
              onComplete: () => {
                resolve(canvas.toDataURL('image/png'));
              }
            }
          }
        });
      });
    },
    
    async generateHourlyChart() {
      return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
      
      const hours = Array.from({length: 24}, (_, i) => `${i}h`);
      
        new Chart(ctx, {
        type: 'bar',
        data: {
          labels: hours,
          datasets: [{
            label: 'Installations',
              data: this.stats.hourly_stats,
              backgroundColor: 'rgba(102, 126, 234, 0.8)',
              borderColor: 'rgba(102, 126, 234, 1)',
            borderWidth: 1
          }]
        },
        options: {
            responsive: false,
            plugins: {
              title: {
                display: true,
                text: '⏰ Installations par Heure',
                font: { size: 16, weight: 'bold' },
                color: '#333'
              },
              legend: {
                display: false
              }
            },
          scales: {
            y: {
              beginAtZero: true,
                title: {
                  display: true,
                  text: 'Nombre d\'installations',
                  font: { size: 12 },
                  color: '#666'
                }
              },
              x: {
                title: {
                  display: true,
                  text: 'Heure de la journée',
                  font: { size: 12 },
                  color: '#666'
                }
              }
            },
            animation: {
              onComplete: () => {
                resolve(canvas.toDataURL('image/png'));
              }
            }
          }
        });
      });
    },
    
    async generateDailyChart() {
      return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        
        const lastWeekData = this.stats.daily_stats.slice(-7);
        
        new Chart(ctx, {
        type: 'line',
        data: {
            labels: lastWeekData.map(d => this.formatDate(d.date)),
          datasets: [{
              label: 'Installations quotidiennes',
              data: lastWeekData.map(d => d.installs),
              borderColor: '#FF6B6B',
              backgroundColor: 'rgba(255, 107, 107, 0.1)',
            borderWidth: 3,
            fill: true,
              tension: 0.4,
              pointBackgroundColor: '#FF6B6B',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 6
          }]
        },
        options: {
            responsive: false,
            plugins: {
              title: {
                display: true,
                text: '📅 Évolution Quotidienne (7 derniers jours)',
                font: { size: 16, weight: 'bold' },
                color: '#333'
              },
              legend: {
                display: false
              }
            },
          scales: {
            y: {
              beginAtZero: true,
                title: {
                  display: true,
                  text: 'Installations',
                  font: { size: 12 },
                  color: '#666'
                }
              },
              x: {
                title: {
                  display: true,
                  text: 'Date',
                  font: { size: 12 },
                  color: '#666'
                }
              }
            },
            animation: {
              onComplete: () => {
                resolve(canvas.toDataURL('image/png'));
              }
            }
          }
        });
      });
    },
    
    showLoadingNotification(message) {
      const notification = document.createElement('div');
      notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 20px; height: 20px; border: 2px solid #f3f3f3; border-top: 2px solid #667eea; border-radius: 50%; animation: spin 1s linear infinite;"></div>
          ${message}
        </div>
      `;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #667eea;
        color: white;
        padding: 1rem 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
      `;
      document.body.appendChild(notification);
      return notification;
    },
    
    showSuccessNotification(message) {
      const notification = document.createElement('div');
      notification.innerHTML = `✅ ${message}`;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #66BB6A;
        color: white;
        padding: 1rem 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideInOut 3s ease-in-out;
      `;
      document.body.appendChild(notification);
      setTimeout(() => notification.remove(), 3000);
    },
    
    showErrorNotification(message) {
      const notification = document.createElement('div');
      notification.innerHTML = `❌ ${message}`;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #FF6B6B;
        color: white;
        padding: 1rem 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideInOut 3s ease-in-out;
      `;
      document.body.appendChild(notification);
      setTimeout(() => notification.remove(), 3000);
    },
    
    viewRawData() {
      this.showRawData = true;
    }
  }
}
</script>

<style scoped>
.stats-admin-container {
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
}

/* Header */
.admin-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  border-radius: 15px;
  margin-bottom: 2rem;
  position: relative;
}

.admin-title {
  font-size: 1.8rem;
  margin: 0 0 0.5rem 0;
  font-weight: 700;
}

.admin-subtitle {
  font-size: 1rem;
  margin: 0;
  opacity: 0.9;
}

.auth-status {
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.auth-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
}

.logout-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Loading & Error */
.loading-container, .error-container {
  text-align: center;
  padding: 3rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes slideInOut {
  0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
  20%, 80% { opacity: 1; transform: translateX(-50%) translateY(0); }
  100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
}

.error-message {
  color: #FF6B6B;
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.retry-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
}

/* Métriques */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.metric-card {
  background: var(--card-bg);
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.metric-icon {
  font-size: 2rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}

.installs .metric-icon { background: rgba(255, 107, 107, 0.1); }
.users .metric-icon { background: rgba(66, 165, 245, 0.1); }
.weekly .metric-icon { background: rgba(102, 187, 106, 0.1); }
.average .metric-icon { background: rgba(171, 71, 188, 0.1); }

.metric-value {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.2rem 0;
  color: var(--light-text);
}

.metric-label {
  font-size: 0.9rem;
  color: var(--dim-text);
  margin: 0;
}

/* Graphiques */
.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-card {
  background: var(--card-bg);
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.full-width {
  grid-column: 1 / -1;
}

.chart-title {
  font-size: 1.2rem;
  margin: 0 0 1rem 0;
  color: var(--light-text);
}

/* Graphique appareils */
.device-chart {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.device-bar {
  background: linear-gradient(90deg, #667eea, #764ba2);
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1rem;
  color: white;
  font-weight: 600;
  min-width: 150px;
}

/* Graphique horaire */
.hourly-chart {
  display: flex;
  align-items: end;
  gap: 2px;
  height: 150px;
  padding-bottom: 20px;
}

.hour-bar {
  flex: 1;
  background: linear-gradient(to top, #667eea, #764ba2);
  border-radius: 3px 3px 0 0;
  position: relative;
  min-height: 5px;
  cursor: pointer;
}

.hour-label {
  position: absolute;
  bottom: -18px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.7rem;
  color: var(--dim-text);
}

/* Graphique quotidien */
.daily-chart {
  display: flex;
  align-items: end;
  gap: 0.5rem;
  height: 200px;
  padding-bottom: 30px;
}

.day-bar {
  flex: 1;
  background: linear-gradient(to top, #FF6B6B, #FF8E8E);
  border-radius: 6px 6px 0 0;
  position: relative;
  min-height: 10px;
  display: flex;
  flex-direction: column;
  justify-content: end;
  align-items: center;
  cursor: pointer;
}

.day-label {
  position: absolute;
  bottom: -25px;
  font-size: 0.8rem;
  color: var(--dim-text);
}

.day-count {
  color: white;
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.no-data {
  text-align: center;
  color: var(--dim-text);
  font-style: italic;
  padding: 2rem;
}

/* Informations techniques */
.tech-info {
  background: var(--card-bg);
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.tech-title {
  font-size: 1.2rem;
  margin: 0 0 1rem 0;
  color: var(--light-text);
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.tech-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.tech-label {
  font-weight: 500;
  color: var(--dim-text);
}

.tech-value {
  font-weight: 600;
  color: var(--light-text);
}

/* Actions */
.admin-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
}

.action-btn {
  padding: 0.8rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

.refresh { background: #66BB6A; color: white; }
.export { background: #42A5F5; color: white; }
.raw { background: #AB47BC; color: white; }

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--card-bg);
  padding: 2rem;
  border-radius: 12px;
  max-width: 80vw;
  max-height: 80vh;
  overflow: auto;
}

.raw-data {
  background: rgba(0, 0, 0, 0.2);
  padding: 1rem;
  border-radius: 8px;
  font-size: 0.8rem;
  max-height: 400px;
  overflow: auto;
  white-space: pre-wrap;
  margin: 1rem 0;
}

.close-modal {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 768px) {
  .admin-header {
    padding: 1.5rem 1rem;
  }
  
  .auth-status {
    position: static;
    margin-top: 1rem;
    justify-content: center;
  }
  
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .admin-actions {
    flex-direction: column;
    align-items: center;
  }
}
</style>