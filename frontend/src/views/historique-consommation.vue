<template>
  <div class="historique-container">
    <!-- Header -->
    <div class="page-header">
      <h1 class="page-title">Historique de Consommation</h1>
    </div>

    <!-- Bouton d'ajout rapide -->
    <div class="quick-add-section">
      <button class="quick-add-button" @click="showAddForm = true">
        <span class="add-icon">➕</span>
        <span>Ajouter une consommation</span>
      </button>
      
      <!-- Boutons d'actions -->
      <div class="action-buttons" v-if="entries.length > 0">
        <button class="stats-button" @click="goToStats">
          <span class="stats-icon">📊</span>
          <span>Voir les statistiques détaillées</span>
        </button>
        
        <button class="export-button" @click="exportToPDF">
          <span class="export-icon">📊</span>
          <span>Rapport professionnel PDF</span>
        </button>
      </div>
    </div>

    <!-- Statistiques rapides -->
    <div class="stats-section" v-if="entries.length > 0">
      <div class="stat-card">
        <div class="stat-number">{{ entries.length }}</div>
        <div class="stat-label">Entrées totales</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ uniqueSubstances.length }}</div>
        <div class="stat-label">Substances différentes</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ entriesThisMonth }}</div>
        <div class="stat-label">Ce mois-ci</div>
      </div>
    </div>

    <!-- Formulaire d'ajout -->
    <div v-if="showAddForm" class="add-form-overlay" @click="!isSubmitting && closeAddForm()">
              <div class="add-form-container" @click.stop :class="{ 'submitting': isSubmitting }">
                  <div class="form-header">
            <h3>Ajouter une consommation</h3>
            <button class="close-btn" @click="closeAddForm" :disabled="isSubmitting" :class="{ 'disabled': isSubmitting }">×</button>
          </div>
        
        <form @submit.prevent="addEntry" class="add-form">
          <div class="form-group">
            <label for="substance">Substance consommée *</label>
            <input 
              type="text" 
              id="substance" 
              v-model="newEntry.substance" 
              required 
              placeholder="Ex: Alcool, Cannabis, MDMA..."
            >
          </div>

          <div class="form-group">
            <label for="dose">Dose</label>
            <input 
              type="text" 
              id="dose" 
              v-model="newEntry.dose" 
              placeholder="Ex: 1 verre, 0.5g, 100mg..."
            >
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="date">Date *</label>
              <input 
                type="date" 
                id="date" 
                v-model="newEntry.date" 
                required
              >
            </div>

            <div class="form-group">
              <label for="time">Heure *</label>
              <input 
                type="time" 
                id="time" 
                v-model="newEntry.time" 
                required
              >
            </div>
          </div>

          <div class="form-group">
            <label for="comment">Commentaire</label>
            <textarea 
              id="comment" 
              v-model="newEntry.comment" 
              placeholder="Contexte, ressenti, notes..."
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="photo">Photo (optionnel)</label>
            <input 
              type="file" 
              id="photo" 
              @change="handlePhotoUpload" 
              accept="image/*"
              :disabled="isPhotoProcessing"
            >
            
            <!-- Indicateur de traitement photo -->
            <div v-if="isPhotoProcessing" class="photo-processing">
              <div class="processing-spinner"></div>
              <span class="processing-text">Traitement de l'image...</span>
            </div>
            
            <!-- Aperçu photo -->
            <div v-if="newEntry.photo && !isPhotoProcessing" class="photo-preview">
              <img :src="newEntry.photo" alt="Aperçu" class="preview-image">
              <button type="button" @click="removePhoto" class="remove-photo" title="Supprimer la photo">
                <span class="remove-icon">🗑️</span>
              </button>
              <div class="photo-overlay">
                <span class="photo-size">{{ getPhotoSize() }}</span>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="cancel-btn" @click="closeAddForm" :disabled="isSubmitting || isPhotoProcessing">Annuler</button>
            <button type="submit" class="save-btn" :disabled="isSubmitting || isPhotoProcessing" 
                    :class="{ 'submitting': isSubmitting, 'processing': isPhotoProcessing }">
              <span v-if="isSubmitting" class="loading-icon">⏳</span>
              <span v-else-if="isPhotoProcessing" class="loading-icon">📷</span>
              <span v-else>✅</span>
              {{ isSubmitting ? 'Enregistrement...' : isPhotoProcessing ? 'Traitement image...' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Liste des entrées -->
    <div class="entries-section">
      <div v-if="entries.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>Aucune consommation enregistrée</h3>
        <p>Commence à tenir un journal de tes consommations pour mieux les comprendre et les gérer.</p>
        <button class="empty-cta" @click="showAddForm = true">Ajouter ma première entrée</button>
      </div>

      <div v-else class="entries-list">
        <div class="entries-header">
          <h3>Ton historique ({{ entries.length }} entrées)</h3>
          <div class="sort-options">
            <button 
              :class="{ active: sortBy === 'date' }" 
              @click="sortBy = 'date'"
            >
              📅 Date
            </button>
            <button 
              :class="{ active: sortBy === 'substance' }" 
              @click="sortBy = 'substance'"
            >
              💊 Substance
            </button>
          </div>
        </div>

        <div class="entries-grid">
          <div 
            v-for="entry in sortedEntries" 
            :key="entry.id" 
            class="entry-card"
          >
            <div class="entry-header">
              <div class="entry-substance">{{ entry.substance }}</div>
              <div class="entry-actions">
                <button class="edit-btn" @click="editEntry(entry)">✏️</button>
                <button class="delete-btn" @click="deleteEntry(entry.id)">🗑️</button>
              </div>
            </div>

            <div class="entry-details">
              <div class="entry-datetime">
                <span class="entry-date">📅 {{ formatDate(entry.date) }}</span>
                <span class="entry-time">🕐 {{ entry.time }}</span>
              </div>
              
              <div v-if="entry.dose" class="entry-dose">
                <span class="dose-label">Dose:</span>
                <span class="dose-value">{{ entry.dose }}</span>
              </div>

              <div v-if="entry.comment" class="entry-comment">
                <p>{{ entry.comment }}</p>
              </div>

              <div v-if="entry.photo" class="entry-photo">
                <img :src="entry.photo" alt="Photo" class="entry-image" @click="openPhotoModal(entry.photo)">
              </div>
            </div>
          </div>
        </div>

        <!-- Bouton de suppression totale -->
        <div class="danger-zone">
          <button class="danger-btn" @click="deleteAllEntries">
            🗑️ Supprimer tout l'historique
          </button>
        </div>
      </div>
    </div>

    <!-- Informations sur la confidentialité -->
    <div class="privacy-info">
      <div class="privacy-header">
        <span class="privacy-icon">🔒</span>
        <h4>Confidentialité</h4>
      </div>
      <p>Tes données sont stockées uniquement sur ton appareil. Personne d'autre ne peut y accéder, même pas nous. Tu peux les supprimer à tout moment.</p>
    </div>

    <!-- Modal Photo -->
    <div v-if="showPhotoModal" class="photo-modal-overlay" @click="closePhotoModal">
      <div class="photo-modal-container" @click.stop>
        <button class="photo-modal-close" @click="closePhotoModal">×</button>
        <img :src="modalPhoto" alt="Photo en grand" class="photo-modal-image">
        <div class="photo-modal-controls">
          <button class="photo-modal-download" @click="downloadPhoto">
            📥 Télécharger
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// Import dynamique de jsPDF et Chart.js
let jsPDF;
let Chart;

// Import dynamique de jsPDF
async function loadJsPDF() {
  if (!jsPDF) {
    const module = await import('jspdf');
    jsPDF = module.default;
  }
  return jsPDF;
}

// Import dynamique de Chart.js
async function loadChart() {
  if (!Chart) {
    const module = await import('chart.js/auto');
    Chart = module.default;
  }
  return Chart;
}

export default {
  name: 'HistoriqueConsommation',
  data() {
    return {
      entries: [],
      showAddForm: false,
      sortBy: 'date',
      showPhotoModal: false,
      modalPhoto: null,
      isSubmitting: false,
      isPhotoProcessing: false,
      photoProcessingPromise: null,
      newEntry: {
        substance: '',
        dose: '',
        date: '',
        time: '',
        comment: '',
        photo: null
      }
    }
  },
  computed: {
    sortedEntries() {
      const sorted = [...this.entries].sort((a, b) => {
        if (this.sortBy === 'date') {
          const dateA = new Date(a.date + ' ' + a.time);
          const dateB = new Date(b.date + ' ' + b.time);
          return dateB - dateA;
        } else if (this.sortBy === 'substance') {
          return a.substance.localeCompare(b.substance);
        }
        return 0;
      });
      return sorted;
    },
    uniqueSubstances() {
      const substances = new Set(this.entries.map(entry => entry.substance));
      return Array.from(substances);
    },
    entriesThisMonth() {
      const now = new Date();
      const thisMonth = now.getMonth();
      const thisYear = now.getFullYear();
      
      return this.entries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate.getMonth() === thisMonth && entryDate.getFullYear() === thisYear;
      }).length;
    }
  },
  mounted() {
    this.loadEntries();
    this.setDefaultDateTime();
    
    // Écouter la touche Escape pour fermer le modal photo
    document.addEventListener('keydown', this.handleKeydown);
  },
  beforeUnmount() {
    // Nettoyer l'écouteur d'événements
    document.removeEventListener('keydown', this.handleKeydown);
  },
  methods: {
    loadEntries() {
      const saved = localStorage.getItem('historique_consommation');
      if (saved) {
        this.entries = JSON.parse(saved);
      }
    },
    saveEntries() {
      localStorage.setItem('historique_consommation', JSON.stringify(this.entries));
    },
    setDefaultDateTime() {
      const now = new Date();
      this.newEntry.date = now.toISOString().split('T')[0];
      this.newEntry.time = now.toTimeString().split(':').slice(0, 2).join(':');
    },
    async addEntry() {
      // Empêcher les soumissions multiples
      if (this.isSubmitting) return;
      
      // Validation des champs requis
      if (!this.newEntry.substance.trim()) {
        this.showErrorMessage('❌ La substance est obligatoire');
        return;
      }
      if (!this.newEntry.date) {
        this.showErrorMessage('❌ La date est obligatoire');
        return;
      }
      if (!this.newEntry.time) {
        this.showErrorMessage('❌ L\'heure est obligatoire');
        return;
      }
      
      this.isSubmitting = true;
      
      try {
        // Attendre que l'image soit complètement traitée si en cours
        if (this.isPhotoProcessing) {
          await this.waitForPhotoProcessing();
        }
        
        // Créer l'entrée
        const entry = {
          id: Date.now(),
          substance: this.newEntry.substance,
          dose: this.newEntry.dose,
          date: this.newEntry.date,
          time: this.newEntry.time,
          comment: this.newEntry.comment,
          photo: this.newEntry.photo,
          createdAt: new Date().toISOString()
        };
        
        // Ajouter l'entrée
        this.entries.unshift(entry);
        this.saveEntries();
        
        // Fermer le formulaire et reset (sans délai artificiel)
        this.resetNewEntry();
        this.showAddForm = false;
        
        // Message de succès
        this.showSuccessMessage('✅ Consommation enregistrée avec succès !');
        
      } catch (error) {
        console.error('Erreur lors de l\'ajout:', error);
        this.showErrorMessage('❌ Erreur lors de l\'enregistrement. Réessaie.');
      } finally {
        this.isSubmitting = false;
      }
    },
    editEntry(entry) {
      const newSubstance = prompt('Nouvelle substance:', entry.substance);
      if (newSubstance !== null) {
        entry.substance = newSubstance || entry.substance;
        const newDose = prompt('Nouvelle dose:', entry.dose);
        if (newDose !== null) {
          entry.dose = newDose;
        }
        const newComment = prompt('Nouveau commentaire:', entry.comment);
        if (newComment !== null) {
          entry.comment = newComment;
        }
        this.saveEntries();
        this.showSuccessMessage('Entrée modifiée !');
      }
    },
    deleteEntry(id) {
      if (confirm('Supprimer cette entrée ?')) {
        this.entries = this.entries.filter(entry => entry.id !== id);
        this.saveEntries();
        this.showSuccessMessage('Entrée supprimée');
      }
    },
    deleteAllEntries() {
      if (confirm(`Supprimer définitivement toutes les ${this.entries.length} entrées ?`)) {
        this.entries = [];
        this.saveEntries();
        this.showSuccessMessage('Historique supprimé');
      }
    },
    handlePhotoUpload(event) {
      const file = event.target.files[0];
      if (file) {
        this.isPhotoProcessing = true;
        
        // Créer une promesse pour attendre la fin du traitement
        this.photoProcessingPromise = new Promise((resolve, reject) => {
          const reader = new FileReader();
          
          reader.onload = (e) => {
            this.newEntry.photo = e.target.result;
            this.isPhotoProcessing = false;
            resolve(e.target.result);
          };
          
          reader.onerror = (error) => {
            this.isPhotoProcessing = false;
            console.error('Erreur lecture image:', error);
            reject(error);
          };
          
          reader.readAsDataURL(file);
        });
      } else {
        // Si aucun fichier sélectionné, réinitialiser
        this.isPhotoProcessing = false;
        this.photoProcessingPromise = null;
        this.newEntry.photo = null;
      }
    },

    async waitForPhotoProcessing() {
      if (this.photoProcessingPromise) {
        try {
          await this.photoProcessingPromise;
        } catch (error) {
          console.error('Erreur traitement photo:', error);
          this.showErrorMessage('❌ Erreur lors du traitement de l\'image');
          throw error;
        }
      }
    },
    removePhoto() {
      // Animation de suppression
      const photoPreview = document.querySelector('.photo-preview');
      if (photoPreview) {
        photoPreview.style.transform = 'scale(0.8)';
        photoPreview.style.opacity = '0.5';
        
        setTimeout(() => {
          this.newEntry.photo = null;
          // Reset le champ file input
          const fileInput = document.getElementById('photo');
          if (fileInput) fileInput.value = '';
        }, 200);
      } else {
        this.newEntry.photo = null;
        const fileInput = document.getElementById('photo');
        if (fileInput) fileInput.value = '';
      }
    },
    getPhotoSize() {
      if (!this.newEntry.photo) return '';
      // Estimer la taille en Ko à partir de la longueur de la chaîne base64
      const sizeInBytes = (this.newEntry.photo.length * 3) / 4;
      const sizeInKB = Math.round(sizeInBytes / 1024);
      return sizeInKB > 1024 ? `${(sizeInKB / 1024).toFixed(1)} MB` : `${sizeInKB} KB`;
    },
    openPhotoModal(photo) {
      this.modalPhoto = photo;
      this.showPhotoModal = true;
      // Empêcher le scroll du body
      document.body.style.overflow = 'hidden';
    },
    closePhotoModal() {
      this.showPhotoModal = false;
      this.modalPhoto = null;
      // Restaurer le scroll du body
      document.body.style.overflow = 'auto';
    },
    downloadPhoto() {
      if (this.modalPhoto) {
        const link = document.createElement('a');
        link.href = this.modalPhoto;
        link.download = `photo-consommation-${Date.now()}.jpg`;
        link.click();
      }
    },
    handleKeydown(event) {
      // Fermer le modal photo avec la touche Escape
      if (event.key === 'Escape' && this.showPhotoModal) {
        this.closePhotoModal();
      }
    },
    goToStats() {
      this.$router.push('/statistiques-consommation');
    },
    closeAddForm() {
      // Empêcher la fermeture pendant l'envoi
      if (this.isSubmitting) return;
      
      this.showAddForm = false;
      this.resetNewEntry();
    },
    resetNewEntry() {
      this.newEntry = {
        substance: '',
        dose: '',
        date: '',
        time: '',
        comment: '',
        photo: null
      };
      // Réinitialiser les variables de traitement photo
      this.isPhotoProcessing = false;
      this.photoProcessingPromise = null;
      
      // Réinitialiser le champ file input
      const fileInput = document.getElementById('photo');
      if (fileInput) fileInput.value = '';
      
      this.setDefaultDateTime();
    },
    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    },
    showSuccessMessage(message) {
      this.showToast(message, 'success', '#4CAF50');
    },
    showErrorMessage(message) {
      this.showToast(message, 'error', '#FF6B6B');
    },
    showToast(message, type, color) {
      const toast = document.createElement('div');
      toast.className = `${type}-toast`;
      toast.textContent = message;
      toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${color};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideIn 0.3s ease-out;
      `;
      
      // Ajouter l'animation CSS
      if (!document.getElementById('toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
          @keyframes slideIn {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `;
        document.head.appendChild(style);
      }
      
      document.body.appendChild(toast);
      
      // Animation de sortie
      setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => {
          toast.remove();
        }, 300);
      }, 3000);
    },
    
    // ===== EXPORT PDF PROFESSIONNEL ET MODERNE =====
    async exportToPDF() {
      if (this.entries.length === 0) {
        this.showErrorMessage('Aucune donnée à exporter');
        return;
      }
      
      let loadingNotification = null;
      
      try {
        loadingNotification = this.showLoadingNotification('Génération du rapport corrigé...');
        console.log('Début génération PDF corrigé...');
        
        // Import jsPDF
        const { jsPDF } = await import('jspdf');
        const pdf = new jsPDF('portrait', 'mm', 'a4');
        
        // ===== PAGE 1: COUVERTURE MODERNE =====
        
        // Bannière colorée
        pdf.setFillColor(41, 128, 185);
        pdf.rect(0, 0, 210, 50, 'F');
        
        // Titre (SANS emojis)
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.setFont('helvetica', 'bold');
        pdf.text('RAPPORT PERSONNEL DE CONSOMMATION', 105, 30, { align: 'center' });
        
        // Informations principales
        let currentY = 70;
        pdf.setTextColor(51, 51, 51);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('INFORMATIONS DU RAPPORT', 20, currentY);
        
        currentY += 15;
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        
        const reportDate = new Date().toLocaleDateString('fr-FR');
        const infoItems = [
          `Date de generation: ${reportDate}`,
          `Entrees analysees: ${this.entries.length} consommations`,
          `Substances differentes: ${this.uniqueSubstances.length}`,
          `Periode: ${this.getSimpleDateRange()}`
        ];
        
        infoItems.forEach(item => {
          pdf.text(item, 20, currentY);
          currentY += 8;
        });
        
        // Zone avertissement colorée
        currentY += 20;
        pdf.setFillColor(255, 248, 220);
        pdf.rect(20, currentY - 5, 170, 30, 'F');
        
        pdf.setTextColor(138, 109, 59);
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text('IMPORTANT', 25, currentY + 5);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        const warningText = 'Ce rapport est un outil d\'auto-analyse. En cas de questionnement, consultez un professionnel de sante.';
        const warningLines = pdf.splitTextToSize(warningText, 160);
        warningLines.forEach((line, index) => {
          pdf.text(line, 25, currentY + 12 + (index * 5));
        });
        
        // ===== PAGE 2: STATISTIQUES AVEC DESIGN MODERNE =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Génération.*/, 'Calcul des statistiques...');
        }
        
        // En-tête section colorée
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('STATISTIQUES PRINCIPALES', 25, currentY + 2);
        
        currentY += 25;
        
        // Boîtes de stats colorées modernes
        const stats = this.calculateAdvancedStats();
        this.addModernStatBox(pdf, 'Entrees totales', stats.totalEntries, [231, 76, 60], 20, currentY, 80);
        this.addModernStatBox(pdf, 'Substances', stats.uniqueSubstances, [52, 152, 219], 110, currentY, 80);
        
        currentY += 35;
        this.addModernStatBox(pdf, 'Periode (jours)', stats.periodDays, [155, 89, 182], 20, currentY, 80);
        this.addModernStatBox(pdf, 'Frequence/jour', stats.frequency, [241, 196, 15], 110, currentY, 80);
        
        currentY += 50;
        
        // Insights clés
        pdf.setTextColor(41, 128, 185);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Points cles de l\'analyse', 20, currentY);
        currentY += 12;
        
        const insights = this.generateKeyInsights();
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        
        insights.forEach(insight => {
          const lines = pdf.splitTextToSize(`• ${insight}`, 170);
          lines.forEach(line => {
            if (currentY > 270) {
              pdf.addPage();
              currentY = 20;
            }
            pdf.text(line, 25, currentY);
            currentY += 5.5;
          });
          currentY += 3;
        });
        
        // ===== PAGE 3: ANALYSE DES SUBSTANCES AVEC GRAPHIQUE CORRIGÉ =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Calcul.*/, 'Analyse des substances...');
        }
        
        // En-tête colorée
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('ANALYSE DES SUBSTANCES', 25, currentY + 2);
        
        currentY += 25;
        
        // Graphique corrigé avec debug
        const substanceChart = await this.createWorkingSubstanceChart();
        if (substanceChart) {
          pdf.addImage(substanceChart, 'PNG', 20, currentY, 170, 100);
          currentY += 110;
        } else {
          // Fallback avec style
          pdf.setFillColor(255, 235, 235);
          pdf.rect(20, currentY, 170, 30, 'F');
          pdf.setTextColor(200, 50, 50);
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Graphique temporairement indisponible', 25, currentY + 15);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(10);
          pdf.text('Voir l\'analyse detaillee ci-dessous', 25, currentY + 22);
          currentY += 40;
        }
        
        // Analyse textuelle TOUJOURS présente
        currentY = this.addColorfulSection(pdf, 'Repartition detaillee', this.getDetailedSubstanceAnalysis(), [52, 152, 219], currentY);
        
        // ===== PAGE 4: RECOMMANDATIONS COLORÉES =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Analyse.*/, 'Recommandations personnalisées...');
        }
        
        // En-tête
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('RECOMMANDATIONS PERSONNALISEES', 25, currentY + 2);
        
        currentY += 25;
        
        // Sections colorées
        currentY = this.addColorfulSection(pdf, 'Conseils de securite', this.getSecurityTips(), [46, 204, 113], currentY);
        currentY = this.addColorfulSection(pdf, 'Amelioration du suivi', this.getTrackingTips(), [241, 196, 15], currentY);
        currentY = this.addColorfulSection(pdf, 'Contacts utiles', this.getEmergencyContacts(), [155, 89, 182], currentY);
        
        // ===== PAGE 5: HISTORIQUE DÉTAILLÉ =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Recommandations.*/, 'Historique détaillé...');
        }
        
        // En-tête
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('HISTORIQUE DETAILLE', 25, currentY + 2);
        
        currentY += 25;
        
        // Historique avec design amélioré
        const sortedEntries = [...this.entries].sort((a, b) => {
          const dateA = new Date(a.date + ' ' + a.time);
          const dateB = new Date(b.date + ' ' + b.time);
          return dateB - dateA;
        });
        
        let entryCount = 0;
        
        sortedEntries.forEach(entry => {
          if (currentY > 250) {
            pdf.addPage();
            currentY = 20;
            // En-tête de continuation
            pdf.setFillColor(41, 128, 185);
            pdf.rect(20, currentY - 8, 170, 16, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.text('HISTORIQUE DETAILLE (suite)', 25, currentY + 2);
            currentY += 25;
          }
          
          entryCount++;
          
          // Séparateur visuel moderne
          if (entryCount > 1) {
            pdf.setDrawColor(200, 200, 200);
            pdf.setLineWidth(0.5);
            pdf.line(20, currentY - 5, 190, currentY - 5);
          }
          
          // En-tête de l'entrée avec style
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(41, 128, 185);
          pdf.text(`${entryCount}. ${entry.substance}`, 20, currentY);
          
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(100, 100, 100);
          const entryDate = new Date(entry.date).toLocaleDateString('fr-FR');
          pdf.text(`${entryDate} a ${entry.time}`, 140, currentY);
          currentY += 8;
          
          // Détails avec wrapping sécurisé
          pdf.setFontSize(10);
          pdf.setTextColor(60, 60, 60);
          
          if (entry.dose) {
            pdf.text(`Dose: ${entry.dose}`, 25, currentY);
            currentY += 6;
          }
          
          if (entry.comment) {
            const commentLines = pdf.splitTextToSize(`Commentaire: ${entry.comment}`, 165);
            commentLines.forEach(line => {
              if (currentY > 270) {
                pdf.addPage();
                currentY = 20;
              }
              pdf.text(line, 25, currentY);
              currentY += 5;
            });
          }
          
          currentY += 8;
        });
        
        // Footer professionnel sur toutes les pages
        this.addModernFooter(pdf);
        
        // Supprimer loading et télécharger
        if (loadingNotification) {
          loadingNotification.remove();
        }
        
        const fileName = `Rapport-Consommation-Moderne-${new Date().toISOString().split('T')[0]}.pdf`;
        pdf.save(fileName);
        
        this.showSuccessMessage('Rapport PDF généré avec succès !');
        
      } catch (error) {
        console.error('Erreur PDF moderne:', error);
        
        if (loadingNotification) {
          loadingNotification.remove();
        }
        
        this.showErrorMessage('Erreur: ' + (error.message || 'Problème de génération'));
      }
    },

    // ===== FONCTIONS DESIGN PDF =====

    addModernCover(pdf, pageWidth, pageHeight) {
      // Bannière principale
      pdf.setFillColor(41, 98, 255); // Bleu moderne
      pdf.rect(0, 0, pageWidth, 50, 'F');
      
      // Titre principal
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(32);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RAPPORT PERSONNEL', pageWidth/2, 25, { align: 'center' });
      pdf.text('DE CONSOMMATION', pageWidth/2, 40, { align: 'center' });
      
      // Sous-titre élégant
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text('Analyse détaillée avec graphiques et recommandations', pageWidth/2, 70, { align: 'center' });
      
      // Informations principales
      const reportDate = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long', 
        day: 'numeric'
      });
      
      // Boîte d'informations
      pdf.setFillColor(248, 249, 250);
      pdf.rect(30, 90, pageWidth - 60, 80, 'F');
      pdf.setDrawColor(41, 98, 255);
      pdf.setLineWidth(0.5);
      pdf.rect(30, 90, pageWidth - 60, 80);
      
      let infoY = 105;
      pdf.setTextColor(51, 51, 51);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('INFORMATIONS DU RAPPORT', 40, infoY);
      
      infoY += 12;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(11);
      
      const infoItems = [
        `Date de génération: ${reportDate}`,
        `Entrées analysées: ${this.entries.length} consommations`,
        `Période couverte: ${this.getDateRange()}`,
        `Substances différentes: ${this.uniqueSubstances.length}`,
        `Type d'analyse: Complète avec graphiques et statistiques`
      ];
      
      infoItems.forEach(item => {
        pdf.text(item, 40, infoY);
        infoY += 8;
      });
      
      // Avertissement important
      pdf.setFillColor(255, 249, 196);
      pdf.rect(30, 190, pageWidth - 60, 50, 'F');
      pdf.setDrawColor(255, 193, 7);
      pdf.setLineWidth(0.8);
      pdf.rect(30, 190, pageWidth - 60, 50);
      
      pdf.setTextColor(133, 100, 4);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('IMPORTANT', 40, 205);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      const warningText = 'Ce rapport est un outil d\'auto-analyse personnelle. En cas de questionnement sur vos habitudes, consultez un professionnel de santé spécialisé en addictologie.';
      const wrappedWarning = pdf.splitTextToSize(warningText, pageWidth - 80);
      pdf.text(wrappedWarning, 40, 218);
      
      // Branding en bas
      pdf.setTextColor(41, 98, 255);
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.text('FestiRisque', pageWidth/2, pageHeight - 25, { align: 'center' });
      
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Application de réduction des risques', pageWidth/2, pageHeight - 15, { align: 'center' });
    },

    addModernHeader(pdf, title, y) {
      pdf.setFillColor(41, 98, 255);
      pdf.rect(20, y - 8, 170, 16, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, 25, y + 2);
    },

    addSubHeader(pdf, title, y) {
      pdf.setTextColor(41, 98, 255);
      pdf.setFontSize(13);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, 20, y);
      
      // Ligne décorative
      pdf.setDrawColor(41, 98, 255);
      pdf.setLineWidth(0.5);
      pdf.line(20, y + 2, 120, y + 2);
      
      return y + 8;
    },

    addModernStatBox(pdf, label, value, color, x, y, width) {
      const height = 25;
      
      // Fond coloré
      pdf.setFillColor(...color);
      pdf.rect(x, y, width, height, 'F');
      
      // Valeur en blanc
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(String(value), x + width/2, y + 10, { align: 'center' });
      
      // Label en blanc
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text(label, x + width/2, y + 19, { align: 'center' });
    },

    addBulletList(pdf, items, startY) {
      let currentY = startY;
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);
      
      items.forEach(item => {
        const lines = pdf.splitTextToSize(`• ${item}`, 165);
        lines.forEach(line => {
          if (currentY > 270) {
            pdf.addPage();
            currentY = 20;
          }
          pdf.text(line, 25, currentY);
          currentY += 5;
        });
        currentY += 2;
      });
      
      return currentY;
    },

    addRiskBadge(pdf, level, y) {
      const colors = {
        'Faible': [76, 175, 80],
        'Modéré': [255, 193, 7], 
        'Élevé': [244, 67, 54]
      };
      
      const color = colors[level] || [158, 158, 158];
      
      pdf.setFillColor(...color);
      pdf.rect(20, y, 170, 14, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`NIVEAU DE RISQUE: ${level.toUpperCase()}`, 25, y + 8);
      
      return y + 14;
    },

    // ===== FONCTIONS D'ANALYSE =====

    calculateAdvancedStats() {
      const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
      const periodDays = Math.max(1, Math.ceil((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24)));
      const frequency = (this.entries.length / periodDays).toFixed(1);
      
      return {
        periodDays,
        frequency,
        totalEntries: this.entries.length,
        uniqueSubstances: this.uniqueSubstances.length
      };
    },

    generateKeyInsights() {
      const insights = [];
      
      // Substance principale
      const substanceCounts = {};
      this.entries.forEach(e => {
        substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
      });
      
      const topSubstance = Object.entries(substanceCounts).sort((a, b) => b[1] - a[1])[0];
      if (topSubstance) {
        const percentage = ((topSubstance[1] / this.entries.length) * 100).toFixed(1);
        insights.push(`Votre substance principale est ${topSubstance[0]} avec ${topSubstance[1]} consommations (${percentage}%)`);
      }
      
      // Fréquence
      const stats = this.calculateAdvancedStats();
      const avgFreq = parseFloat(stats.frequency);
      if (avgFreq > 1.5) {
        insights.push('Frequence elevee detectee - envisager des pauses pour maintenir l\'efficacite');
      } else if (avgFreq < 0.5) {
        insights.push('Frequence espacee maintenue - approche favorable pour la gestion des risques');
      }
      
      // Diversité
      if (this.uniqueSubstances.length === 1) {
        insights.push('Consommation concentree sur une seule substance - reduit les risques d\'interactions');
      } else if (this.uniqueSubstances.length > 4) {
        insights.push('Grande diversite de substances - important de connaitre les interactions possibles');
      }
      
      // Documentation
      const withDose = this.entries.filter(e => e.dose && e.dose.trim()).length;
      const doseRate = (withDose / this.entries.length) * 100;
      
      if (doseRate > 80) {
        insights.push('Excellente documentation des doses - facilite l\'analyse des habitudes');
      } else if (doseRate < 40) {
        insights.push('Documentation des doses perfectible - ameliorer pour un suivi plus precis');
      }
      
      return insights;
    },

    analyzeSubstanceDistribution() {
      const analysis = [];
      const substanceCounts = {};
      
      this.entries.forEach(e => {
        substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
      });
      
      const sorted = Object.entries(substanceCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);
      
      sorted.forEach(([substance, count], index) => {
        const percentage = ((count / this.entries.length) * 100).toFixed(1);
        const rank = index === 0 ? '1ère' : index === 1 ? '2ème' : index === 2 ? '3ème' : `${index + 1}ème`;
        analysis.push(`${rank} substance: ${substance} - ${count} consommations (${percentage}% du total)`);
      });
      
      return analysis;
    },

    analyzeTemporalBehavior() {
      const patterns = [];
      
      // Analyse mensuelle
      const monthlyData = {};
      this.entries.forEach(e => {
        const monthKey = e.date.substring(0, 7);
        monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
      });
      
      const months = Object.keys(monthlyData).sort();
      if (months.length > 1) {
        const values = months.map(m => monthlyData[m]);
        const trend = this.calculateTrend(values);
        
        if (trend > 0.2) {
          patterns.push('Tendance mensuelle: augmentation progressive des consommations');
        } else if (trend < -0.2) {
          patterns.push('Tendance mensuelle: diminution progressive des consommations'); 
        } else {
          patterns.push('Fréquence mensuelle relativement stable dans le temps');
        }
      }
      
      // Analyse horaire
      const hourCounts = {};
      this.entries.forEach(e => {
        const hour = parseInt(e.time.split(':')[0]);
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      });
      
      const peakHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
      if (peakHour) {
        patterns.push(`Heure de pic: ${peakHour[0]}h avec ${peakHour[1]} consommations`);
      }
      
      return patterns;
    },

    analyzeWeekdayPattern() {
      const patterns = [];
      const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
      const weekData = new Array(7).fill(0);
      
      this.entries.forEach(e => {
        const dayOfWeek = new Date(e.date).getDay();
        weekData[dayOfWeek]++;
      });
      
      const maxDayIndex = weekData.indexOf(Math.max(...weekData));
      const minDayIndex = weekData.indexOf(Math.min(...weekData.filter(d => d > 0)));
      
      patterns.push(`Jour le plus fréquent: ${dayNames[maxDayIndex]} (${weekData[maxDayIndex]} consommations)`);
      
      if (minDayIndex !== -1 && minDayIndex !== maxDayIndex) {
        patterns.push(`Jour le moins fréquent: ${dayNames[minDayIndex]} (${weekData[minDayIndex]} consommations)`);
      }
      
      // Week-end vs semaine
      const weekendTotal = weekData[0] + weekData[6];
      const weekdayTotal = weekData.slice(1, 6).reduce((a, b) => a + b, 0);
      
      if (weekendTotal > weekdayTotal) {
        patterns.push('Pattern week-end: consommations concentrées sur samedi/dimanche');
      } else if (weekdayTotal > weekendTotal * 1.5) {
        patterns.push('Pattern semaine: consommations plutôt réparties en semaine');
      }
      
      return patterns;
    },

    performComprehensiveRiskAssessment() {
      const stats = this.calculateAdvancedStats();
      const avgFreq = parseFloat(stats.frequency);
      
      let riskScore = 0;
      const factors = [];
      const recommendations = [];
      
      // Évaluation fréquence
      if (avgFreq > 2) {
        riskScore += 3;
        factors.push('Fréquence très élevée (>2 consommations/jour en moyenne)');
        recommendations.push('Envisager des pauses prolongées pour réduire la tolérance');
      } else if (avgFreq > 1) {
        riskScore += 2;
        factors.push('Fréquence élevée (>1 consommation/jour en moyenne)');
        recommendations.push('Planifier des jours de pause réguliers');
      }
      
      // Évaluation diversité
      if (this.uniqueSubstances.length > 6) {
        riskScore += 3;
        factors.push(`Très grande diversité (${this.uniqueSubstances.length} substances différentes)`);
        recommendations.push('Se renseigner impérativement sur toutes les interactions possibles');
      } else if (this.uniqueSubstances.length > 3) {
        riskScore += 2;
        factors.push(`Diversité importante (${this.uniqueSubstances.length} substances différentes)`);
        recommendations.push('Vérifier les interactions entre substances');
      }
      
      // Évaluation documentation
      const withDose = this.entries.filter(e => e.dose && e.dose.trim()).length;
      const doseRate = (withDose / this.entries.length) * 100;
      
      if (doseRate < 30) {
        riskScore += 1;
        factors.push('Documentation insuffisante des doses (< 30%)');
        recommendations.push('Améliorer le suivi des dosages pour plus de sécurité');
      }
      
      // Détermination niveau
      let level;
      if (riskScore <= 1) level = 'Faible';
      else if (riskScore <= 4) level = 'Modéré';
      else level = 'Élevé';
      
      // Recommandations générales
      recommendations.push('Toujours tester les substances si des kits sont disponibles');
      recommendations.push('Ne jamais mélanger avec l\'alcool sans connaître les interactions');
      recommendations.push('S\'entourer de personnes de confiance lors des consommations');
      recommendations.push('Avoir toujours accès à de l\'eau et à un environnement sûr');
      
      if (factors.length === 0) {
        factors.push('Aucun facteur de risque majeur identifié dans vos données');
      }
      
      return {
        level,
        factors,
        recommendations
      };
    },

    generateDetailedRecommendations(stats) {
      const recommendations = [];
      const avgFreq = parseFloat(stats.frequency);
      
      // Recommandations fréquence
      if (avgFreq > 1) {
        recommendations.push({
          title: 'Gestion de la fréquence',
          items: [
            'Planifier des périodes de pause de 2-3 jours entre les consommations',
            'Identifier les déclencheurs émotionnels ou situationnels',
            'Développer des activités alternatives pour gérer le stress',
            'Tenir un journal des motivations de chaque consommation',
            'Fixer des objectifs de réduction progressive si nécessaire'
          ]
        });
      }
      
      // Recommandations sécurité
      recommendations.push({
        title: 'Renforcement de la sécurité',
        items: [
          'Utiliser des kits de test de substances si disponibles',
          'Commencer toujours par des micro-doses pour tester la réaction',
          'Éviter absolument les mélanges de substances sans recherche préalable',
          'Informer systématiquement une personne de confiance',
          'Préparer un environnement sûr avec accès à l\'eau et aux secours',
          'Conserver les numéros d\'urgence facilement accessibles'
        ]
      });
      
      // Recommandations suivi
      const withDose = this.entries.filter(e => e.dose && e.dose.trim()).length;
      const doseRate = (withDose / this.entries.length) * 100;
      
      if (doseRate < 70) {
        recommendations.push({
          title: 'Amélioration du suivi',
          items: [
            'Documenter systématiquement les doses avec une balance précise',
            'Noter les effets ressentis et leur durée',
            'Enregistrer le contexte (lieu, personnes, humeur)',
            'Photographier les substances pour comparaison future',
            'Tenir à jour ce journal pour identifier les patterns'
          ]
        });
      }
      
      // Recommandations bien-être
      recommendations.push({
        title: 'Bien-être général et intégration',
        items: [
          'Maintenir une alimentation équilibrée et une bonne hydratation',
          'Assurer 7-9h de sommeil de qualité, surtout après consommation',
          'Pratiquer une activité physique régulière pour l\'équilibre mental',
          'Cultiver des relations sociales positives et soutenantes',
          'Pratiquer la méditation ou des techniques de gestion du stress',
          'Consulter un professionnel en cas de questionnement persistant'
        ]
      });
      
      return recommendations;
    },

    // ===== GÉNÉRATION GRAPHIQUES =====

    async createModernSubstanceChart() {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        
        // Préparer les données
        const substanceCounts = {};
        this.entries.forEach(e => {
          substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
        });
        
        const sortedData = Object.entries(substanceCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8);
        
        const labels = sortedData.map(([substance]) => substance);
        const data = sortedData.map(([, count]) => count);
        const percentages = data.map(count => ((count / this.entries.length) * 100).toFixed(1));
        
        // Couleurs modernes et élégantes
        const colors = [
          '#2196F3', '#4CAF50', '#FF9800', '#E91E63',
          '#9C27B0', '#00BCD4', '#795548', '#607D8B'
        ];
        
        // Vérifier que Chart.js est disponible
        if (typeof window.Chart === 'undefined') {
          const ChartModule = await import('chart.js/auto');
          window.Chart = ChartModule.default;
        }
        
        const chart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: labels.map((label, i) => `${label} (${percentages[i]}%)`),
            datasets: [{
              data: data,
              backgroundColor: colors,
              borderWidth: 4,
              borderColor: '#ffffff',
              hoverBorderWidth: 6
            }]
          },
          options: {
            responsive: false,
            plugins: {
              legend: {
                position: 'right',
                labels: {
                  font: { size: 12, family: 'Helvetica' },
                  padding: 15,
                  usePointStyle: true,
                  pointStyle: 'circle'
                }
              },
              title: {
                display: true,
                text: 'Répartition des substances consommées',
                font: { size: 18, weight: 'bold', family: 'Helvetica' },
                padding: 20,
                color: '#2c3e50'
              }
            },
            layout: {
              padding: 25
            }
          }
        });
        
        // Attendre le rendu
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const imageData = canvas.toDataURL('image/png', 0.9);
        
        chart.destroy();
        canvas.remove();
        
        return imageData;
      } catch (error) {
        console.error('Erreur graphique substances:', error);
        return null;
      }
    },

    // ===== FONCTIONS UTILITAIRES =====

    calculateTrend(data) {
      if (data.length < 2) return 0;
      const n = data.length;
      const sumX = (n * (n - 1)) / 2;
      const sumY = data.reduce((a, b) => a + b, 0);
      const sumXY = data.reduce((sum, y, x) => sum + x * y, 0);
      const sumXX = data.reduce((sum, _, x) => sum + x * x, 0);
      return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    },

    getDateRange() {
      if (this.entries.length === 0) return 'Aucune donnée';
      const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
      const first = dates[0].toLocaleDateString('fr-FR');
      const last = dates[dates.length - 1].toLocaleDateString('fr-FR');
      return first === last ? first : `${first} - ${last}`;
    },

    addDetailedHistory(pdf, startY) {
      let currentY = startY;
      
      const sortedEntries = [...this.entries].sort((a, b) => {
        const dateA = new Date(a.date + ' ' + a.time);
        const dateB = new Date(b.date + ' ' + b.time);
        return dateB - dateA;
      });
      
      let entryCount = 0;
      
      sortedEntries.forEach(entry => {
        if (currentY > 250) {
          pdf.addPage();
          currentY = 20;
          this.addModernHeader(pdf, 'HISTORIQUE DÉTAILLÉ (suite)', currentY);
          currentY += 25;
        }
        
        entryCount++;
        
        // Séparateur visuel
        if (entryCount > 1) {
          pdf.setDrawColor(220, 220, 220);
          pdf.line(20, currentY - 3, 190, currentY - 3);
        }
        
        // En-tête de l'entrée
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(41, 98, 255);
        pdf.text(`${entryCount}. ${entry.substance}`, 20, currentY);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        const entryDate = new Date(entry.date).toLocaleDateString('fr-FR');
        pdf.text(`${entryDate} à ${entry.time}`, 140, currentY);
        currentY += 8;
        
        // Détails
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        
        if (entry.dose) {
          pdf.text(`Dose: ${entry.dose}`, 25, currentY);
          currentY += 6;
        }
        
        if (entry.comment) {
          const commentLines = pdf.splitTextToSize(`Commentaire: ${entry.comment}`, 165);
          commentLines.forEach(line => {
            pdf.text(line, 25, currentY);
            currentY += 5;
          });
        }
        
        currentY += 8;
      });
      
      return currentY;
    },

    addResourcesSection(pdf, startY) {
      let currentY = startY;
      
      const resources = [
        {
          title: 'Numéros d\'urgence et d\'aide',
          items: [
            'SAMU: 15 (urgences médicales vitales)',
            'SOS Médecins: 3624 (consultations urgentes)',
            'Drogues Info Service: 0 800 23 13 13 (gratuit, anonyme, 24h/24)',
            'Écoute Cannabis: 0 980 980 930 (spécialisé cannabis)',
            'SOS Amitié: 09 72 39 40 50 (soutien psychologique 24h/24)'
          ]
        },
        {
          title: 'Sites web de référence',
          items: [
            'www.drogues-info-service.fr - Information officielle gouvernementale',
            'www.psychoactif.org - Communauté et réduction des risques',
            'www.addictaide.fr - Accompagnement personnalisé en ligne',
            'www.sos-addictions.org - Association de soutien'
          ]
        },
        {
          title: 'Conseils de réduction des risques',
          items: [
            'Tester les substances avec des kits si disponibles',
            'Ne jamais consommer seul(e) dans un environnement inconnu',
            'Éviter les mélanges sans connaître les interactions',
            'Maintenir une hydratation régulière',
            'Respecter les dosages et commencer petit',
            'Prévoir du repos et de la récupération',
            'Éviter la consommation en cas de mal-être psychologique'
          ]
        }
      ];
      
      resources.forEach(category => {
        if (currentY > 240) {
          pdf.addPage();
          currentY = 20;
        }
        
        currentY = this.addSubHeader(pdf, category.title, currentY);
        currentY = this.addBulletList(pdf, category.items, currentY);
        currentY += 10;
      });
      
      // Message final
      if (currentY > 220) {
        pdf.addPage();
        currentY = 20;
      }
      
      pdf.setFillColor(240, 248, 255);
      pdf.rect(20, currentY, 170, 30, 'F');
      
      pdf.setTextColor(41, 98, 255);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Prenez soin de vous', 25, currentY + 10);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);
      const finalText = 'Ce rapport vous appartient. Utilisez ces informations pour prendre des décisions éclairées concernant votre santé. N\'hésitez jamais à consulter un professionnel si vous en ressentez le besoin.';
      const finalLines = pdf.splitTextToSize(finalText, 160);
      
      finalLines.forEach((line, index) => {
        pdf.text(line, 25, currentY + 18 + (index * 5));
      });
    },

    addModernFooter(pdf) {
      const pageCount = pdf.internal.getNumberOfPages();
      
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        const pageHeight = pdf.internal.pageSize.getHeight();
        
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text('Rapport confidentiel • Données stockées localement • Généré par FestiRisque', 20, pageHeight - 12);
        pdf.text(`Page ${i}/${pageCount}`, pdf.internal.pageSize.getWidth() - 25, pageHeight - 12);
      }
    },

    showLoadingNotification(message) {
      const notification = document.createElement('div');
      notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 20px; height: 20px; border: 2px solid #f3f3f3; border-top: 2px solid #FF6B6B; border-radius: 50%; animation: spin 1s linear infinite;"></div>
          ${message}
        </div>
      `;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #FF6B6B, #FF8E8E);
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

    // ===== CORRECTION COMPLÈTE DU PDF =====
    async generateCorrectedPDF() {
      let loadingNotification = null;
      
      try {
        loadingNotification = this.showLoadingNotification('Génération du rapport corrigé...');
        
        // Import jsPDF
        const { jsPDF } = await import('jspdf');
        const pdf = new jsPDF('portrait', 'mm', 'a4');
        
        let currentY = 20;
        
        // ===== PAGE 1: COUVERTURE MODERNE =====
        
        // Bannière colorée
        pdf.setFillColor(41, 128, 185);
        pdf.rect(0, 0, 210, 50, 'F');
        
        // Titre (SANS emojis)
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.setFont('helvetica', 'bold');
        pdf.text('RAPPORT PERSONNEL DE CONSOMMATION', 105, 30, { align: 'center' });
        
        // Informations principales
        currentY = 70;
        pdf.setTextColor(51, 51, 51);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('INFORMATIONS DU RAPPORT', 20, currentY);
        
        currentY += 15;
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        
        const reportDate = new Date().toLocaleDateString('fr-FR');
        const infoItems = [
          `Date de generation: ${reportDate}`,
          `Entrees analysees: ${this.entries.length} consommations`,
          `Substances differentes: ${this.uniqueSubstances.length}`,
          `Periode: ${this.getSimpleDateRange()}`
        ];
        
        infoItems.forEach(item => {
          pdf.text(item, 20, currentY);
          currentY += 8;
        });
        
        // Zone avertissement
        currentY += 20;
        pdf.setFillColor(255, 248, 220);
        pdf.rect(20, currentY - 5, 170, 30, 'F');
        
        pdf.setTextColor(138, 109, 59);
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text('IMPORTANT', 25, currentY + 5);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        const warningText = 'Ce rapport est un outil d\'auto-analyse. En cas de questionnement, consultez un professionnel de sante.';
        const warningLines = pdf.splitTextToSize(warningText, 160);
        warningLines.forEach((line, index) => {
          pdf.text(line, 25, currentY + 12 + (index * 5));
        });
        
        // ===== PAGE 2: STATISTIQUES =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Génération.*/, 'Calcul des statistiques...');
        }
        
        // En-tête section
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('STATISTIQUES PRINCIPALES', 25, currentY + 2);
        
        currentY += 25;
        
        // Boîtes de stats colorées
        const stats = this.calculateSimpleStats();
        this.addColoredStatBox(pdf, 'Entrees totales', stats.totalEntries, [231, 76, 60], 20, currentY, 80);
        this.addColoredStatBox(pdf, 'Substances', stats.uniqueSubstances, [52, 152, 219], 110, currentY, 80);
        
        currentY += 35;
        this.addColoredStatBox(pdf, 'Periode (jours)', stats.periodDays, [155, 89, 182], 20, currentY, 80);
        this.addColoredStatBox(pdf, 'Frequence/jour', stats.frequency, [241, 196, 15], 110, currentY, 80);
        
        currentY += 50;
        
        // ===== PAGE 3: ANALYSE DES SUBSTANCES =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Calcul.*/, 'Analyse des substances...');
        }
        
        // En-tête
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('ANALYSE DES SUBSTANCES', 25, currentY + 2);
        
        currentY += 25;
        
        // Graphique corrigé
        const substanceChart = await this.createFixedSubstanceChart();
        if (substanceChart) {
          pdf.addImage(substanceChart, 'PNG', 20, currentY, 170, 100);
          currentY += 110;
        } else {
          // Fallback textuel si graphique échoue
          pdf.setTextColor(200, 50, 50);
          pdf.setFontSize(11);
          pdf.text('Graphique non disponible - Voir analyse detaillee ci-dessous', 20, currentY);
          currentY += 20;
        }
        
        // Analyse textuelle (TOUJOURS présente)
        pdf.setTextColor(41, 128, 185);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Repartition detaillee', 20, currentY);
        currentY += 10;
        
        const analysis = this.getSubstanceAnalysisText();
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        
        analysis.forEach(item => {
          const lines = pdf.splitTextToSize(item, 170);
          lines.forEach(line => {
            if (currentY > 270) {
              pdf.addPage();
              currentY = 20;
            }
            pdf.text(line, 25, currentY);
            currentY += 5;
          });
          currentY += 2;
        });
        
        // ===== PAGE 4: RECOMMANDATIONS =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Analyse.*/, 'Recommandations...');
        }
        
        // En-tête
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('RECOMMANDATIONS PERSONNALISEES', 25, currentY + 2);
        
        currentY += 25;
        
        // Recommandations de sécurité
        currentY = this.addColoredSection(pdf, 'Conseils de securite', this.getSecurityRecommendations(), [46, 204, 113], currentY);
        
        // Ressources utiles
        currentY = this.addColoredSection(pdf, 'Contacts utiles', this.getUsefulContacts(), [155, 89, 182], currentY);
        
        // ===== PAGE 5: HISTORIQUE =====
        
        pdf.addPage();
        currentY = 20;
        
        if (loadingNotification) {
          loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Recommandations.*/, 'Historique détaillé...');
        }
        
        // En-tête
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('HISTORIQUE DETAILLE', 25, currentY + 2);
        
        currentY += 25;
        
        // Historique des entrées
        const sortedEntries = [...this.entries].sort((a, b) => {
          const dateA = new Date(a.date + ' ' + a.time);
          const dateB = new Date(b.date + ' ' + b.time);
          return dateB - dateA;
        });
        
        let entryCount = 0;
        
        sortedEntries.forEach(entry => {
          if (currentY > 250) {
            pdf.addPage();
            currentY = 20;
            // En-tête de continuation
            pdf.setFillColor(41, 128, 185);
            pdf.rect(20, currentY - 8, 170, 16, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.text('HISTORIQUE DETAILLE (suite)', 25, currentY + 2);
            currentY += 25;
          }
          
          entryCount++;
          
          // Séparateur visuel
          if (entryCount > 1) {
            pdf.setDrawColor(200, 200, 200);
            pdf.line(20, currentY - 5, 190, currentY - 5);
          }
          
          // En-tête de l'entrée
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(41, 128, 185);
          pdf.text(`${entryCount}. ${entry.substance}`, 20, currentY);
          
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(100, 100, 100);
          const entryDate = new Date(entry.date).toLocaleDateString('fr-FR');
          pdf.text(`${entryDate} a ${entry.time}`, 140, currentY);
          currentY += 8;
          
          // Détails avec wrapping sécurisé
          pdf.setFontSize(10);
          pdf.setTextColor(60, 60, 60);
          
          if (entry.dose) {
            pdf.text(`Dose: ${entry.dose}`, 25, currentY);
            currentY += 6;
          }
          
          if (entry.comment) {
            const commentLines = pdf.splitTextToSize(`Commentaire: ${entry.comment}`, 165);
            commentLines.forEach(line => {
              if (currentY > 270) {
                pdf.addPage();
                currentY = 20;
              }
              pdf.text(line, 25, currentY);
              currentY += 5;
            });
          }
          
          currentY += 8;
        });
        
        // Footer professionnel
        this.addProfessionalFooter(pdf);
        
        // Supprimer loading et télécharger
        if (loadingNotification) {
          loadingNotification.remove();
        }
        
        const fileName = `Rapport-Consommation-${new Date().toISOString().split('T')[0]}.pdf`;
        pdf.save(fileName);
        
        this.showSuccessMessage('Rapport corrigé généré avec succès !');
        
      } catch (error) {
        console.error('Erreur PDF corrigé:', error);
        
        if (loadingNotification) {
          loadingNotification.remove();
        }
        
        this.showErrorMessage('Erreur: ' + (error.message || 'Problème de génération'));
      }
    },

    // ===== FONCTIONS UTILITAIRES CORRIGÉES =====

    calculateSimpleStats() {
      const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
      const periodDays = Math.max(1, Math.ceil((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24)));
      const frequency = (this.entries.length / periodDays).toFixed(1);
      
      return {
        totalEntries: this.entries.length,
        uniqueSubstances: this.uniqueSubstances.length,
        periodDays,
        frequency
      };
    },

    getSimpleDateRange() {
      if (this.entries.length === 0) return 'Aucune donnee';
      const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
      const first = dates[0].toLocaleDateString('fr-FR');
      const last = dates[dates.length - 1].toLocaleDateString('fr-FR');
      return first === last ? first : `${first} - ${last}`;
    },

    addColoredStatBox(pdf, label, value, color, x, y, width) {
      const height = 25;
      
      // Fond coloré
      pdf.setFillColor(...color);
      pdf.rect(x, y, width, height, 'F');
      
      // Valeur en blanc
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(String(value), x + width/2, y + 10, { align: 'center' });
      
      // Label en blanc
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text(label, x + width/2, y + 19, { align: 'center' });
    },

    async createFixedSubstanceChart() {
      try {
        console.log('Création graphique corrigé...');
        
        // Canvas visible pour debug
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 400;
        
        // Le rendre temporairement visible pour debug
        canvas.style.position = 'fixed';
        canvas.style.top = '10px';
        canvas.style.left = '10px';
        canvas.style.zIndex = '10000';
        canvas.style.border = '2px solid blue';
        document.body.appendChild(canvas);
        
        const ctx = canvas.getContext('2d');
        
        // Données simples
        const substanceCounts = {};
        this.entries.forEach(e => {
          substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
        });
        
        const sortedData = Object.entries(substanceCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6);
        
        const labels = sortedData.map(([substance]) => substance);
        const data = sortedData.map(([, count]) => count);
        
        console.log('Données graphique:', { labels, data });
        
        // Couleurs vives
        const colors = ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6', '#1ABC9C'];
        
        // Charger Chart.js si nécessaire
        if (!window.Chart) {
          const ChartModule = await import('chart.js/auto');
          window.Chart = ChartModule.default;
        }
        
        // Configuration simple et robuste
        const chart = new Chart(ctx, {
          type: 'pie',
          data: {
            labels: labels,
            datasets: [{
              data: data,
              backgroundColor: colors,
              borderWidth: 3,
              borderColor: '#ffffff'
            }]
          },
          options: {
            responsive: false,
            plugins: {
              legend: {
                position: 'right',
                labels: {
                  font: { size: 12 },
                  padding: 10
                }
              },
              title: {
                display: true,
                text: 'Repartition des substances',
                font: { size: 14, weight: 'bold' }
              }
            }
          }
        });
        
        console.log('Graphique créé, attente rendu...');
        
        // Attendre le rendu
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        console.log('Conversion en image...');
        const imageData = canvas.toDataURL('image/png', 0.8);
        
        console.log('Image créée, taille:', imageData.length);
        
        // Nettoyer
        chart.destroy();
        document.body.removeChild(canvas);
        
        return imageData;
        
      } catch (error) {
        console.error('Erreur graphique:', error);
        
        // Nettoyer le canvas en cas d'erreur
        const existingCanvas = document.querySelector('canvas[style*="position: fixed"]');
        if (existingCanvas) {
          document.body.removeChild(existingCanvas);
        }
        
        return null;
      }
    },

    getSubstanceAnalysisText() {
      const substanceCounts = {};
      this.entries.forEach(e => {
        substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
      });
      
      return Object.entries(substanceCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([substance, count], index) => {
          const percentage = ((count / this.entries.length) * 100).toFixed(1);
          const rank = index === 0 ? '1ere' : index === 1 ? '2eme' : `${index + 1}eme`;
          return `• ${rank} substance: ${substance} - ${count} consommations (${percentage}%)`;
        });
    },

    addColoredSection(pdf, title, items, color, startY) {
      let currentY = startY;
      
      // Titre coloré avec fond
      pdf.setFillColor(...color, 0.1);
      pdf.rect(20, currentY - 5, 170, 15, 'F');
      
      pdf.setTextColor(...color);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, 25, currentY + 5);
      
      currentY += 20;
      
      // Items
      pdf.setTextColor(60, 60, 60);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      items.forEach(item => {
        const lines = pdf.splitTextToSize(`• ${item}`, 165);
        lines.forEach(line => {
          if (currentY > 270) {
            pdf.addPage();
            currentY = 20;
          }
          pdf.text(line, 25, currentY);
          currentY += 5;
        });
        currentY += 2;
      });
      
      return currentY + 15;
    },

    getSecurityRecommendations() {
      return [
        'Tester les substances avec des kits si disponibles',
        'Ne jamais melanger plusieurs substances sans recherche prealable',
        'Toujours informer une personne de confiance de vos intentions',
        'Maintenir une hydratation reguliere pendant la consommation',
        'Eviter la consommation en cas de mal-etre psychologique',
        'Commencer par de petites doses pour tester la reaction',
        'Prevoir un environnement sur et confortable'
      ];
    },

    getUsefulContacts() {
      return [
        'Drogues Info Service: 0 800 23 13 13 (gratuit, anonyme, 24h/24)',
        'SAMU: 15 (urgences medicales vitales)',
        'SOS Medecins: 3624 (consultations urgentes)',
        'Ecoute Cannabis: 0 980 980 930 (specialise cannabis)',
        'Site web: www.drogues-info-service.fr'
      ];
    },

    addProfessionalFooter(pdf) {
      const pageCount = pdf.internal.getNumberOfPages();
      
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        const pageHeight = pdf.internal.pageSize.getHeight();
        
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text('Rapport confidentiel - Donnees locales - FestiRisque', 20, pageHeight - 10);
        pdf.text(`Page ${i}/${pageCount}`, 180, pageHeight - 10);
      }
    },

    // ===== TOUTES LES FONCTIONS MANQUANTES AJOUTÉES =====

    calculateAdvancedStats() {
      const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
      const periodDays = Math.max(1, Math.ceil((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24)));
      const frequency = (this.entries.length / periodDays).toFixed(1);
      
      return {
        periodDays,
        frequency,
        totalEntries: this.entries.length,
        uniqueSubstances: this.uniqueSubstances.length
      };
    },

    addModernStatBox(pdf, label, value, color, x, y, width) {
      const height = 25;
      
      // Fond coloré
      pdf.setFillColor(...color);
      pdf.rect(x, y, width, height, 'F');
      
      // Valeur en blanc
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(String(value), x + width/2, y + 10, { align: 'center' });
      
      // Label en blanc
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text(label, x + width/2, y + 19, { align: 'center' });
    },

    generateKeyInsights() {
      const insights = [];
      
      // Substance principale
      const substanceCounts = {};
      this.entries.forEach(e => {
        substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
      });
      
      const topSubstance = Object.entries(substanceCounts).sort((a, b) => b[1] - a[1])[0];
      if (topSubstance) {
        const percentage = ((topSubstance[1] / this.entries.length) * 100).toFixed(1);
        insights.push(`Votre substance principale est ${topSubstance[0]} avec ${topSubstance[1]} consommations (${percentage}%)`);
      }
      
      // Fréquence
      const stats = this.calculateAdvancedStats();
      const avgFreq = parseFloat(stats.frequency);
      if (avgFreq > 1.5) {
        insights.push('Frequence elevee detectee - envisager des pauses pour maintenir l\'efficacite');
      } else if (avgFreq < 0.5) {
        insights.push('Frequence espacee maintenue - approche favorable pour la gestion des risques');
      }
      
      // Diversité
      if (this.uniqueSubstances.length === 1) {
        insights.push('Consommation concentree sur une seule substance - reduit les risques d\'interactions');
      } else if (this.uniqueSubstances.length > 4) {
        insights.push('Grande diversite de substances - important de connaitre les interactions possibles');
      }
      
      return insights;
    },

    async createWorkingSubstanceChart() {
      try {
        console.log('🎯 Début génération graphique...');
        
        // Vérifier qu'on a des données
        if (this.entries.length === 0) {
          console.warn('⚠️ Aucune donnée pour le graphique');
          return null;
        }
        
        // Préparer les données AVANT la création du canvas
        const substanceCounts = {};
        this.entries.forEach(e => {
          substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
        });
        
        const sortedData = Object.entries(substanceCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8);
        
        if (sortedData.length === 0) {
          console.warn('⚠️ Aucune substance trouvée');
          return null;
        }
        
        const labels = sortedData.map(([substance]) => substance);
        const data = sortedData.map(([, count]) => count);
        const colors = [
          '#E74C3C', '#3498DB', '#2ECC71', '#F39C12',
          '#9B59B6', '#1ABC9C', '#E67E22', '#34495E'
        ];
        
        console.log('📊 Données préparées:', { labels, data });
        
        // Forcer le chargement de Chart.js AVANT tout
        let Chart;
        try {
          if (typeof window !== 'undefined' && window.Chart) {
            Chart = window.Chart;
            console.log('✅ Chart.js déjà disponible');
          } else {
            console.log('📚 Chargement dynamique de Chart.js...');
            const chartModule = await import('chart.js/auto');
            Chart = chartModule.default || chartModule.Chart || chartModule;
            window.Chart = Chart;
            console.log('✅ Chart.js chargé dynamiquement');
          }
        } catch (importError) {
          console.error('❌ Erreur import Chart.js:', importError);
          return null;
        }
        
        if (!Chart) {
          console.error('❌ Chart.js non disponible');
          return null;
        }
        
        // Créer le canvas avec dimensions fixes
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 500;
        canvas.style.width = '800px';
        canvas.style.height = '500px';
        
        // Style très visible pour debug
        canvas.style.position = 'fixed';
        canvas.style.top = '50%';
        canvas.style.left = '50%';
        canvas.style.transform = 'translate(-50%, -50%)';
        canvas.style.zIndex = '99999';
        canvas.style.background = '#ffffff';
        canvas.style.border = '4px solid #2196F3';
        canvas.style.borderRadius = '16px';
        canvas.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)';
        canvas.style.padding = '20px';
        
        // Label de progression
        const progressLabel = document.createElement('div');
        progressLabel.innerHTML = `
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 24px; height: 24px; border: 3px solid #f3f3f3; border-top: 3px solid #2196F3; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            <span style="font-weight: bold; font-size: 16px;">📊 Génération du graphique...</span>
          </div>
        `;
        progressLabel.style.cssText = `
          position: fixed;
          top: calc(50% - 180px);
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #2196F3, #21CBF3);
          color: white;
          padding: 16px 24px;
          border-radius: 25px;
          z-index: 100000;
          box-shadow: 0 8px 24px rgba(33, 150, 243, 0.4);
          font-family: Arial, sans-serif;
        `;
        
        // Style pour l'animation de rotation
        if (!document.getElementById('chart-spinner-style')) {
          const style = document.createElement('style');
          style.id = 'chart-spinner-style';
          style.textContent = `
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `;
          document.head.appendChild(style);
        }
        
        document.body.appendChild(canvas);
        document.body.appendChild(progressLabel);
        
        // Petite attente pour que le DOM soit prêt
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          console.error('❌ Impossible de créer le contexte 2D');
          document.body.removeChild(canvas);
          document.body.removeChild(progressLabel);
          return null;
        }
        
        console.log('🎨 Création du graphique Chart.js...');
        
        // Configuration robuste du graphique
        const chartConfig = {
          type: 'doughnut',
          data: {
            labels: labels.map((label, i) => {
              const percentage = ((data[i] / this.entries.length) * 100).toFixed(1);
              return `${label} (${percentage}%)`;
            }),
            datasets: [{
              data: data,
              backgroundColor: colors.slice(0, data.length),
              borderWidth: 6,
              borderColor: '#ffffff',
              hoverBorderWidth: 8,
              hoverBorderColor: '#333333',
              hoverBackgroundColor: colors.slice(0, data.length).map(color => color + 'CC')
            }]
          },
          options: {
            responsive: false,
            maintainAspectRatio: false,
            animation: {
              duration: 1000,
              easing: 'easeOutQuart'
            },
            plugins: {
              legend: {
                position: 'right',
                labels: {
                  font: { 
                    size: 14, 
                    family: 'Arial, sans-serif', 
                    weight: 'bold' 
                  },
                  padding: 20,
                  usePointStyle: true,
                  pointStyle: 'circle',
                  boxWidth: 18,
                  boxHeight: 18,
                  generateLabels: function(chart) {
                    const data = chart.data;
                    if (data.labels.length && data.datasets.length) {
                      return data.labels.map((label, i) => ({
                        text: label,
                        fillStyle: data.datasets[0].backgroundColor[i],
                        strokeStyle: data.datasets[0].borderColor,
                        lineWidth: data.datasets[0].borderWidth,
                        pointStyle: 'circle',
                        hidden: false,
                        index: i
                      }));
                    }
                    return [];
                  }
                }
              },
              title: {
                display: true,
                text: 'Répartition des substances consommées',
                font: { 
                  size: 20, 
                  weight: 'bold', 
                  family: 'Arial, sans-serif' 
                },
                padding: 25,
                color: '#2c3e50'
              },
              tooltip: {
                enabled: true,
                backgroundColor: 'rgba(0,0,0,0.9)',
                titleColor: 'white',
                bodyColor: 'white',
                borderColor: '#2196F3',
                borderWidth: 3,
                cornerRadius: 12,
                displayColors: true,
                callbacks: {
                  label: function(context) {
                    const percentage = ((context.raw / context.dataset.data.reduce((a, b) => a + b, 0)) * 100).toFixed(1);
                    return `${context.label}: ${context.raw} (${percentage}%)`;
                  }
                }
              }
            },
            layout: {
              padding: 30
            },
            cutout: '45%',
            radius: '85%'
          }
        };
        
        let chart;
        try {
          chart = new Chart(ctx, chartConfig);
          console.log('✅ Graphique Chart.js créé !');
        } catch (chartError) {
          console.error('❌ Erreur création Chart.js:', chartError);
          document.body.removeChild(canvas);
          document.body.removeChild(progressLabel);
          return null;
        }
        
        // Attendre que le graphique soit complètement rendu
        console.log('⏳ Attente du rendu complet...');
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        // Mettre à jour le label
        progressLabel.innerHTML = `
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 24px; height: 24px; background: #4CAF50; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">✓</div>
            <span style="font-weight: bold; font-size: 16px;">🖼️ Conversion en image...</span>
          </div>
        `;
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
        console.log('🖼️ Conversion en image PNG...');
        
        let imageData;
        try {
          imageData = canvas.toDataURL('image/png', 1.0);
          
          if (!imageData || imageData === 'data:,') {
            throw new Error('Image vide générée');
          }
          
          console.log('✅ Image générée ! Taille:', Math.round(imageData.length / 1024), 'KB');
          
        } catch (imageError) {
          console.error('❌ Erreur conversion image:', imageError);
          chart.destroy();
          document.body.removeChild(canvas);
          document.body.removeChild(progressLabel);
          return null;
        }
        
        // Nettoyer
        chart.destroy();
        document.body.removeChild(canvas);
        document.body.removeChild(progressLabel);
        
        // Retourner l'image
        return imageData;
        
      } catch (error) {
        console.error('❌ Erreur globale génération graphique:', error);
        
        // Nettoyer tout en cas d'erreur
        try {
          const existingCanvas = document.querySelector('canvas[style*="position: fixed"]');
          const existingLabel = document.querySelector('div[style*="Génération du graphique"]');
          
          if (existingCanvas) document.body.removeChild(existingCanvas);
          if (existingLabel) document.body.removeChild(existingLabel);
        } catch (cleanupError) {
          console.warn('Erreur nettoyage:', cleanupError);
        }
        
        return null;
      }
    },

    addColorfulSection(pdf, title, items, color, startY) {
      let currentY = startY;
      
      // Titre coloré avec fond
      pdf.setFillColor(...color, 0.1);
      pdf.rect(20, currentY - 5, 170, 15, 'F');
      
      pdf.setTextColor(...color);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, 25, currentY + 5);
      
      currentY += 20;
      
      // Items
      pdf.setTextColor(60, 60, 60);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      items.forEach(item => {
        const lines = pdf.splitTextToSize(`• ${item}`, 165);
        lines.forEach(line => {
          if (currentY > 270) {
            pdf.addPage();
            currentY = 20;
          }
          pdf.text(line, 25, currentY);
          currentY += 5;
        });
        currentY += 2;
      });
      
      return currentY + 15;
    },

    getDetailedSubstanceAnalysis() {
      const substanceCounts = {};
      this.entries.forEach(e => {
        substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
      });
      
      return Object.entries(substanceCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([substance, count], index) => {
          const percentage = ((count / this.entries.length) * 100).toFixed(1);
          const rank = index === 0 ? '1ere' : index === 1 ? '2eme' : `${index + 1}eme`;
          return `${rank} substance: ${substance} - ${count} consommations (${percentage}%)`;
        });
    },

    getSecurityTips() {
      return [
        'Tester les substances avec des kits si disponibles',
        'Ne jamais melanger plusieurs substances sans recherche prealable',
        'Toujours informer une personne de confiance de vos intentions',
        'Maintenir une hydratation reguliere pendant la consommation',
        'Eviter la consommation en cas de mal-etre psychologique',
        'Commencer par de petites doses pour tester la reaction',
        'Prevoir un environnement sur et confortable'
      ];
    },

    getTrackingTips() {
      return [
        'Noter systematiquement la dose pour mieux evaluer la tolerance',
        'Documenter le contexte et l\'humeur avant la consommation',
        'Enregistrer les effets ressentis pour identifier les patterns',
        'Utiliser cette app regulierement pour maintenir un suivi precis',
        'Programmer des pauses regulieres entre les consommations',
        'Fixer des objectifs personnels de reduction ou d\'espacement'
      ];
    },

    getEmergencyContacts() {
      return [
        'Drogues Info Service: 0 800 23 13 13 (gratuit, anonyme, 24h/24)',
        'SAMU: 15 (urgences medicales vitales)',
        'SOS Medecins: 3624 (consultations urgentes)',
        'Ecoute Cannabis: 0 980 980 930 (specialise cannabis)',
        'Site web: www.drogues-info-service.fr',
        'En cas d\'urgence immediate: appeler le 15 ou le 112'
      ];
    },

    addModernFooter(pdf) {
      const pageCount = pdf.internal.getNumberOfPages();
      
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        const pageHeight = pdf.internal.pageSize.getHeight();
        
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text('Rapport confidentiel - Donnees locales - FestiRisque', 20, pageHeight - 10);
        pdf.text(`Page ${i}/${pageCount}`, 180, pageHeight - 10);
      }
    }
  }
}
</script>

<style scoped>
.historique-container {
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
  padding-bottom: 2rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  color: var(--light-text);
}

.quick-add-section {
  text-align: center;
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
}

.quick-add-button {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 50px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.quick-add-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.add-icon {
  font-size: 1.3rem;
}

.stats-button {
  background: linear-gradient(135deg, #FF9800, #FFB74D);
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 50px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 3px 12px rgba(255, 152, 0, 0.3);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stats-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 16px rgba(255, 152, 0, 0.4);
}

.stats-icon {
  font-size: 1.2rem;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
}

.export-button {
  background: linear-gradient(135deg, #4CAF50, #66BB6A);
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 50px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 3px 12px rgba(76, 175, 80, 0.3);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.export-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 16px rgba(76, 175, 80, 0.4);
}

.export-icon {
  font-size: 1.2rem;
}

@media (min-width: 768px) {
  .action-buttons {
    flex-direction: row;
    justify-content: center;
  }
}

.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: var(--card-bg);
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.9rem;
  color: var(--dim-text);
}

.add-form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.add-form-container {
  background: var(--card-bg);
  border-radius: 15px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}

.add-form-container.submitting {
  opacity: 0.95;
}

.add-form-container.submitting .add-form {
  position: relative;
}

.add-form-container.submitting .add-form::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(76, 175, 80, 0.1);
  pointer-events: none;
  border-radius: 15px;
}

.form-header {
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Styles pour l'indicateur de traitement photo */
.photo-processing {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.8rem;
  background: rgba(41, 128, 185, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(41, 128, 185, 0.3);
}

.processing-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(41, 128, 185, 0.3);
  border-top: 2px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.processing-text {
  font-size: 0.9rem;
  color: var(--primary-color);
  font-weight: 500;
}

.save-btn.processing {
  background: linear-gradient(135deg, #3498db, #5dade2);
  cursor: not-allowed;
  opacity: 0.8;
}

.save-btn.processing:hover {
  transform: none;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.form-header h3 {
  margin: 0;
  color: var(--light-text);
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--dim-text);
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.close-btn.disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.close-btn.disabled:hover {
  background: none;
}

.add-form {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: var(--light-text);
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--light-text);
  font-size: 1rem;
  transition: border-color 0.2s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}

.photo-preview {
  position: relative;
  margin-top: 0.5rem;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  border: 2px dashed rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  animation: photoAppear 0.4s ease-out;
}

@keyframes photoAppear {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.photo-preview:hover {
  border-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.preview-image {
  width: 100%;
  max-height: 200px;
  border-radius: 8px;
  object-fit: cover;
  display: block;
}

.remove-photo {
  position: absolute;
  top: 10px;
  right: 10px;
  background: linear-gradient(135deg, #FF4757, #FF3838);
  color: white;
  border: none;
  border-radius: 12px;
  width: 40px;
  height: 40px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 71, 87, 0.4);
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.remove-photo:hover {
  background: linear-gradient(135deg, #FF3838, #FF2F2F);
  transform: scale(1.1) rotate(5deg);
  box-shadow: 0 6px 20px rgba(255, 71, 87, 0.6);
}

.remove-photo:active {
  transform: scale(0.95);
}

.remove-icon {
  font-size: 1.2rem;
  transition: transform 0.2s ease;
}

.remove-photo:hover .remove-icon {
  transform: scale(1.1);
  animation: pulse 0.6s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.photo-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  padding: 1rem 0.5rem 0.5rem;
  color: white;
  font-size: 0.8rem;
  text-align: right;
}

.photo-size {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  backdrop-filter: blur(5px);
  font-weight: 500;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.cancel-btn {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: var(--dim-text);
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.save-btn {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
}

.save-btn:hover {
  background: var(--secondary-color);
}

.save-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none !important;
}

.save-btn.submitting {
  background: linear-gradient(135deg, #4CAF50, #45A049);
  animation: buttonPulse 1.5s infinite;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes buttonPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(76, 175, 80, 0);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.cancel-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  background: var(--card-bg);
  border-radius: 15px;
  margin-bottom: 2rem;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: var(--light-text);
  margin-bottom: 1rem;
}

.empty-state p {
  color: var(--dim-text);
  margin-bottom: 2rem;
  line-height: 1.6;
}

.empty-cta {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.empty-cta:hover {
  background: var(--secondary-color);
  transform: translateY(-2px);
}

.entries-section {
  background: var(--card-bg);
  border-radius: 15px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.entries-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.entries-header h3 {
  color: var(--light-text);
  margin: 0;
}

.sort-options {
  display: flex;
  gap: 0.5rem;
}

.sort-options button {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  color: var(--dim-text);
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
}

.sort-options button.active,
.sort-options button:hover {
  background: var(--primary-color);
  color: white;
}

.entries-grid {
  display: grid;
  gap: 1rem;
  margin-bottom: 2rem;
}

.entry-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 1.5rem;
  border-left: 4px solid var(--primary-color);
  transition: all 0.2s ease;
}

.entry-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-2px);
}

.entry-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.entry-substance {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--light-text);
}

.entry-actions {
  display: flex;
  gap: 0.5rem;
}

.edit-btn,
.delete-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 1rem;
}

.edit-btn:hover {
  background: rgba(255, 193, 7, 0.3);
}

.delete-btn:hover {
  background: rgba(255, 107, 107, 0.3);
}

.entry-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.entry-datetime {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.entry-date,
.entry-time {
  background: rgba(255, 255, 255, 0.1);
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.9rem;
  color: var(--dim-text);
}

.entry-dose {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.dose-label {
  font-weight: 600;
  color: var(--light-text);
}

.dose-value {
  background: rgba(255, 255, 255, 0.1);
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.9rem;
}

.entry-comment {
  background: rgba(255, 255, 255, 0.05);
  padding: 1rem;
  border-radius: 8px;
  border-left: 3px solid var(--secondary-color);
}

.entry-comment p {
  margin: 0;
  color: var(--dim-text);
  line-height: 1.5;
}

.entry-photo {
  text-align: center;
}

.entry-image {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.entry-image:hover {
  transform: scale(1.05);
  border-color: var(--primary-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.danger-zone {
  text-align: center;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.danger-btn {
  background: transparent;
  border: 1px solid #FF6B6B;
  color: #FF6B6B;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.danger-btn:hover {
  background: #FF6B6B;
  color: white;
}

.privacy-info {
  background: rgba(76, 175, 80, 0.1);
  border-left: 4px solid #4CAF50;
  padding: 1.5rem;
  border-radius: 8px;
  margin-top: 2rem;
}

.privacy-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.privacy-icon {
  font-size: 1.5rem;
}

.privacy-header h4 {
  margin: 0;
  color: var(--light-text);
}

.privacy-info p {
  margin: 0;
  color: var(--dim-text);
  line-height: 1.6;
}

@media (max-width: 768px) {
  .historique-container {
    padding: 0.5rem;
  }
  
  .page-header {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 1.5rem;
  }
  
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .entries-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .sort-options {
    justify-content: center;
  }
  
  .entry-datetime {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .remove-photo {
    width: 35px;
    height: 35px;
    top: 8px;
    right: 8px;
  }
  
  .remove-icon {
    font-size: 1rem;
  }
  
  .photo-overlay {
    padding: 0.8rem 0.4rem 0.4rem;
    font-size: 0.7rem;
  }
}

/* Modal Photo */
.photo-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
  backdrop-filter: blur(5px);
}

.photo-modal-container {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.photo-modal-close {
  position: absolute;
  top: -50px;
  right: 0;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  font-size: 2rem;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  z-index: 2001;
}

.photo-modal-close:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.photo-modal-image {
  max-width: 100%;
  max-height: 80vh;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  object-fit: contain;
  animation: modalImageAppear 0.3s ease-out;
}

.photo-modal-controls {
  margin-top: 1rem;
  display: flex;
  gap: 1rem;
}

.photo-modal-download {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
}

.photo-modal-download:hover {
  background: var(--secondary-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

@keyframes modalImageAppear {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Responsive pour modal photo */
@media (max-width: 768px) {
  .photo-modal-close {
    top: -40px;
    font-size: 1.5rem;
    width: 35px;
    height: 35px;
  }
  
  .photo-modal-image {
    max-height: 75vh;
  }
  
  .photo-modal-controls {
    margin-top: 0.5rem;
  }
  
  .photo-modal-download {
    padding: 0.6rem 1.2rem;
    font-size: 0.9rem;
  }
}
</style> 