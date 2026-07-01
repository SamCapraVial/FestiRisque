<template>
  <div class="checklist-container">
    <h1 class="page-title">Checklist Soirée</h1>
    <p class="page-subtitle">Préparez-vous pour sortir en toute sécurité</p>
    
    <div class="checklist-counter">
      <div class="counter-display">
        <span class="checked-count">{{ checkedItemsCount }}</span> / <span class="total-count">{{ totalItemsCount }}</span> éléments
      </div>
      <button class="reset-button" @click="resetChecklist">
        <span class="reset-icon">↺</span> Réinitialiser
      </button>
    </div>

    <!-- Essentiels -->
    <div class="checklist-section essentials-section">
      <div class="section-header">
        <h2 class="section-title">Essentiels</h2>
      </div>
      <div class="checklist-items">
        <div v-for="(item, index) in checklist.essentials" :key="'essentials-' + index" class="checklist-item">
          <label :for="'essentials-' + index" class="item-label">
            <input 
              type="checkbox" 
              :id="'essentials-' + index" 
              v-model="item.checked"
              @change="updateCheckedCount"
            >
            <span class="item-text">{{ item.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Confort & Protection -->
    <div class="checklist-section comfort-section">
      <div class="section-header">
        <h2 class="section-title">Confort & Protection</h2>
      </div>
      <div class="checklist-items">
        <div v-for="(item, index) in checklist.comfort" :key="'comfort-' + index" class="checklist-item">
          <label :for="'comfort-' + index" class="item-label">
            <input 
              type="checkbox" 
              :id="'comfort-' + index" 
              v-model="item.checked"
              @change="updateCheckedCount"
            >
            <span class="item-text">{{ item.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Réduction des risques -->
    <div class="checklist-section harm-reduction-section">
      <div class="section-header">
        <h2 class="section-title">Réduction des risques</h2>
      </div>
      <div class="checklist-items">
        <div v-for="(item, index) in checklist.harmReduction" :key="'harm-' + index" class="checklist-item">
          <label :for="'harm-' + index" class="item-label">
            <input 
              type="checkbox" 
              :id="'harm-' + index" 
              v-model="item.checked"
              @change="updateCheckedCount"
            >
            <span class="item-text">{{ item.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Mini trousse de secours -->
    <div class="checklist-section first-aid-section">
      <div class="section-header">
        <h2 class="section-title">Mini trousse de secours</h2>
      </div>
      <div class="checklist-items">
        <div v-for="(item, index) in checklist.firstAid" :key="'firstaid-' + index" class="checklist-item">
          <label :for="'firstaid-' + index" class="item-label">
            <input 
              type="checkbox" 
              :id="'firstaid-' + index" 
              v-model="item.checked"
              @change="updateCheckedCount"
            >
            <span class="item-text">{{ item.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <div class="disclaimer">
      <p>Cette checklist est fournie à titre informatif dans une démarche de réduction des risques.</p>
      <p>Adaptez-la à vos besoins et au contexte de votre soirée.</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ChecklistView',
  data() {
    return {
      checkedItemsCount: 0,
      totalItemsCount: 0,
      checklist: {
        essentials: [
          { label: "Pièce d'identité", checked: false },
          { label: "Téléphone chargé + chargeur portable", checked: false },
          { label: "Argent liquide (pour transports, nourriture...)", checked: false },
          { label: "Bouteille d'eau réutilisable", checked: false },
          { label: "Plan de retour (transport, heure)", checked: false },
          { label: "Clés de maison", checked: false }
        ],
        comfort: [
          { label: "Bouchons d'oreilles", checked: false },
          { label: "Vêtements adaptés à la météo", checked: false },
          { label: "Tenue confortable (chaussures!)", checked: false },
          { label: "Préservatifs / protection", checked: false },
          { label: "Crème solaire (événements en extérieur)", checked: false },
          { label: "Lunettes de soleil", checked: false }
        ],
        harmReduction: [
          { label: "Plan avec les ami(e)s & point de rendez-vous", checked: false },
          { label: "Snacks / barres énergétiques", checked: false },
          { label: "Recherche sur le lieu (horaires, règles)", checked: false },
          { label: "Pailles à usage unique pour sniff (si nécessaire)", checked: false },
          { label: "Kit de test de substances (si disponible)", checked: false },
          { label: "Contenant sécurisé pour substances", checked: false },
          { label: "Liste des numéros d'urgence", checked: false }
        ],
        firstAid: [
          { label: "Pansements / bandages", checked: false },
          { label: "Antidouleurs (paracétamol)", checked: false },
          { label: "Médicaments personnels", checked: false },
          { label: "Lingettes désinfectantes", checked: false },
          { label: "Spray nasal Naloxone (si disponible)", checked: false },
          { label: "Anti-nausée", checked: false }
        ]
      }
    };
  },
  mounted() {
    this.updateItemsCount();
    this.updateCheckedCount();
    
    // Check if there's saved state in localStorage
    const savedChecklist = localStorage.getItem('partyChecklist');
    if (savedChecklist) {
      try {
        const parsedChecklist = JSON.parse(savedChecklist);
        this.checklist = parsedChecklist;
        this.updateCheckedCount();
      } catch (e) {
        console.error('Error loading saved checklist', e);
      }
    }
  },
  methods: {
    updateItemsCount() {
      this.totalItemsCount = 0;
      for (const category in this.checklist) {
        this.totalItemsCount += this.checklist[category].length;
      }
    },
    updateCheckedCount() {
      this.checkedItemsCount = 0;
      for (const category in this.checklist) {
        for (const item of this.checklist[category]) {
          if (item.checked) {
            this.checkedItemsCount++;
          }
        }
      }
      
      // Save to localStorage
      localStorage.setItem('partyChecklist', JSON.stringify(this.checklist));
    },
    resetChecklist() {
      for (const category in this.checklist) {
        for (const item of this.checklist[category]) {
          item.checked = false;
        }
      }
      this.updateCheckedCount();
    }
  }
};
</script>

<style scoped>
.checklist-container {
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
  margin-bottom: 1.5rem;
}

.checklist-counter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--dark-bg);
  border-radius: var(--border-radius);
  padding: 0.8rem 1rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.counter-display {
  font-size: 1rem;
  font-weight: 500;
  color: var(--light-text);
}

.checked-count {
  color: var(--primary-color);
  font-weight: 700;
}

.reset-button {
  background-color: #FF6B6B;
  color: white;
  border: none;
  border-radius: 50px;
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.2s;
}

.reset-button:hover {
  background-color: #FF5252;
  transform: translateY(-2px);
}

.reset-icon {
  margin-right: 0.4rem;
  font-size: 1rem;
}

.checklist-section {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.section-header {
  margin-bottom: 1rem;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--light-text);
  padding-left: 0.5rem;
}

.essentials-section {
  border-left: 4px solid #9C27B0;
}

.essentials-section .section-title {
  color: #BB86FC;
}

.comfort-section {
  border-left: 4px solid #3F51B5;
}

.comfort-section .section-title {
  color: #82B1FF;
}

.harm-reduction-section {
  border-left: 4px solid #4CAF50;
}

.harm-reduction-section .section-title {
  color: #69F0AE;
}

.first-aid-section {
  border-left: 4px solid #F44336;
}

.first-aid-section .section-title {
  color: #FF8A80;
}

.checklist-items {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.checklist-item {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: var(--border-radius);
  transition: background-color 0.2s;
}

.checklist-item:hover {
  background-color: rgba(0, 0, 0, 0.3);
}

.item-label {
  display: flex;
  align-items: center;
  padding: 0.8rem;
  width: 100%;
  cursor: pointer;
}

.item-label input[type="checkbox"] {
  appearance: none;
  -webkit-appearance: none;
  width: 22px;
  height: 22px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  margin-right: 0.8rem;
  position: relative;
  cursor: pointer;
  background-color: rgba(0, 0, 0, 0.2);
}

.item-label input[type="checkbox"]:checked {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}

.item-label input[type="checkbox"]:checked::after {
  content: "✓";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 14px;
}

.item-text {
  font-size: 0.95rem;
  color: var(--light-text);
}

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

@media (min-width: 768px) {
  .checklist-container {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 2.5rem;
    margin-top: 2rem;
  }
  
  .page-subtitle {
    font-size: 1.1rem;
  }
}
</style> 