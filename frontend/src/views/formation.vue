<template>
  <div class="formation-container">
    <div class="header-card">
      <h1 class="page-title">Formation</h1>
      <p class="page-subtitle">Réduction des risques en milieu festif</p>
    </div>

    <div class="training-navigator">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressWidth + '%' }"></div>
      </div>
      <div class="step-indicators">
        <div 
          v-for="(step, index) in steps" 
          :key="index" 
          class="step-indicator"
          :class="{ 'active': currentStep >= index, 'current': currentStep === index }"
          @click="goToStep(index)"
        >
          {{ index + 1 }}
        </div>
      </div>
    </div>

    <div class="step-content">
      <transition name="fade" mode="out-in">
        <div v-if="currentStep === 0" class="step">
          <h2>Introduction à la Réduction des Risques</h2>
          <div class="step-text">
            <p>La <strong>réduction des risques</strong> est une approche de santé publique visant à minimiser les conséquences négatives de la consommation de substances psychoactives, sans nécessairement exiger l'abstinence.</p>
            
            <h3>Principes fondamentaux :</h3>
            <ul>
              <li>Pragmatisme : accepter que la consommation existe et chercher à en réduire les méfaits</li>
              <li>Respect de la dignité et des droits des personnes qui consomment</li>
              <li>Focus sur les risques et dommages plutôt que sur l'usage lui-même</li>
              <li>Basée sur des preuves scientifiques et non sur des jugements moraux</li>
            </ul>
            
            <p>Cette formation vous guidera à travers les concepts clés, les pratiques et les outils de la réduction des risques en milieu festif.</p>
          </div>
          <div class="action-buttons">
            <button class="next-button" @click="nextStep">Suivant</button>
          </div>
        </div>

        <div v-else-if="currentStep === 1" class="step">
          <h2>Les piliers de la réduction des risques</h2>
          <div class="step-text">
            <h3>1. Information objective</h3>
            <p>Fournir des informations précises et non moralisatrices sur les substances, leurs effets, risques et interactions.</p>
            
            <h3>2. Accompagnement bienveillant</h3>
            <p>Proposer un soutien sans jugement aux personnes en difficulté ou ayant des questions.</p>
            
            <h3>3. Matériel de prévention</h3>
            <p>Distribuer du matériel pour réduire les risques : eau, préservatifs, bouchons d'oreilles, etc.</p>
            
            <h3>4. Analyse de substances</h3>
            <p>Proposer des services d'analyse pour identifier les substances et leurs composants.</p>

            <h3>5. Espace de repos</h3>
            <p>Aménager des zones calmes où les personnes peuvent se reposer et se ressourcer.</p>
          </div>
          <div class="action-buttons">
            <button class="prev-button" @click="prevStep">Précédent</button>
            <button class="next-button" @click="nextStep">Suivant</button>
          </div>
        </div>

        <div v-else-if="currentStep === 2" class="step">
          <h2>Les situations d'urgence</h2>
          <div class="step-text">
            <p>Savoir reconnaître et réagir face aux situations d'urgence est essentiel pour tout intervenant en réduction des risques.</p>
            
            <h3>Signes d'alerte :</h3>
            <ul>
              <li>Personne inconsciente ou semi-consciente</li>
              <li>Difficultés respiratoires ou respiration irrégulière</li>
              <li>Température corporelle anormalement élevée ou basse</li>
              <li>Agitation extrême, comportement violent ou paranoia</li>
              <li>Convulsions</li>
              <li>Vomissements répétés</li>
            </ul>
            
            <h3>Réflexes à avoir :</h3>
            <ul>
              <li>Évaluer l'état de conscience (réponse verbale/stimulation)</li>
              <li>Vérifier la respiration</li>
              <li>Position Latérale de Sécurité (PLS) si inconscience</li>
              <li>Appeler les secours (15, 18 ou 112)</li>
              <li>Ne jamais laisser la personne seule</li>
              <li>Si possible, identifier la/les substance(s) consommée(s)</li>
            </ul>
          </div>
          <div class="action-buttons">
            <button class="prev-button" @click="prevStep">Précédent</button>
            <button class="next-button" @click="nextStep">Suivant</button>
          </div>
        </div>

        <div v-else-if="currentStep === 3" class="step">
          <h2>Accompagnement de "bad trips"</h2>
          <div class="step-text">
            <p>Les expériences difficiles ou "bad trips" sont fréquentes avec les psychédéliques et certains stimulants. Un accompagnement adapté peut grandement aider.</p>
            
            <h3>Principes d'accompagnement :</h3>
            <ul>
              <li><strong>Rassurer :</strong> "Tu es en sécurité, nous sommes là pour t'aider"</li>
              <li><strong>Normaliser :</strong> "Ce que tu vis est temporaire et va passer"</li>
              <li><strong>Rediriger :</strong> Changer l'environnement (plus calme)</li>
              <li><strong>Respiration :</strong> Guider des exercices de respiration lente</li>
              <li><strong>Réconforter :</strong> Présence calme et stable</li>
            </ul>
            
            <h3>À éviter :</h3>
            <ul>
              <li>Ne pas confronter la personne à la réalité de façon brutale</li>
              <li>Éviter les contacts physiques non consentis</li>
              <li>Ne pas surcharger d'informations ou de questions</li>
              <li>Ne pas laisser seule la personne en détresse</li>
              <li>Ne pas juger ou moraliser</li>
            </ul>
          </div>
          <div class="action-buttons">
            <button class="prev-button" @click="prevStep">Précédent</button>
            <button class="next-button" @click="nextStep">Suivant</button>
          </div>
        </div>

        <div v-else-if="currentStep === 4" class="step">
          <h2>Prévention des risques spécifiques</h2>
          <div class="step-text">
            <h3>Déshydratation et hyperthermie</h3>
            <p>Risques majeurs en contexte festif, particulièrement avec MDMA, amphétamines, et lors de danse prolongée.</p>
            <ul>
              <li>Encourager l'hydratation régulière (mais pas excessive)</li>
              <li>Prévoir des pauses, des espaces frais</li>
              <li>Reconnaître les signes : sensation de chaleur intense, confusion, peau sèche</li>
            </ul>
            
            <h3>Mélanges dangereux</h3>
            <p>Certaines combinaisons de substances augmentent considérablement les risques.</p>
            <ul>
              <li>Alcool + GHB/GBL = risque fatal élevé</li>
              <li>Opioïdes + Benzodiazépines = dépression respiratoire</li>
              <li>MDMA + ISRS = syndrome sérotoninergique</li>
              <li>Cocaïne + Alcool = cocaéthylène (toxique pour le cœur)</li>
            </ul>
            
            <h3>Perte d'audition</h3>
            <p>Risque souvent négligé mais aux conséquences durables.</p>
            <ul>
              <li>Distribuer des bouchons d'oreilles</li>
              <li>Encourager des pauses sonores</li>
            </ul>
          </div>
          <div class="action-buttons">
            <button class="prev-button" @click="prevStep">Précédent</button>
            <button class="next-button" @click="nextStep">Suivant</button>
          </div>
        </div>

        <div v-else-if="currentStep === 5" class="step">
          <h2>Mise en pratique : Études de cas</h2>
          <div class="step-text">
            <div class="case-study">
              <h3>Cas 1 : Surdose potentielle de MDMA</h3>
              <p><strong>Situation :</strong> Une personne de 25 ans présente une forte agitation, des pupilles dilatées, une température corporelle élevée, et semble déshydratée après avoir pris "plusieurs pilules" d'ecstasy.</p>
              <p><strong>Actions appropriées :</strong></p>
              <ul>
                <li>Emmener la personne dans un endroit calme et frais</li>
                <li>Proposer de l'eau (à petites gorgées)</li>
                <li>Rafraîchir avec une serviette humide sur le front/nuque</li>
                <li>Évaluer l'état de conscience et la cohérence du discours</li>
                <li>Contacter les secours si signes inquiétants persistent</li>
              </ul>
            </div>
            
            <div class="case-study">
              <h3>Cas 2 : Bad trip sous LSD</h3>
              <p><strong>Situation :</strong> Une personne est en état d'anxiété intense après avoir consommé du LSD il y a 2 heures. Elle semble terrifiée par son environnement et croit que "tout le monde veut lui faire du mal".</p>
              <p><strong>Actions appropriées :</strong></p>
              <ul>
                <li>Amener dans un espace calme avec moins de stimuli</li>
                <li>Parler d'une voix douce et rassurante</li>
                <li>Valider les émotions sans renforcer les idées paranoïaques</li>
                <li>Proposer des exercices de respiration</li>
                <li>Rester présent et patient</li>
              </ul>
            </div>
          </div>
          <div class="action-buttons">
            <button class="prev-button" @click="prevStep">Précédent</button>
            <button class="next-button" @click="nextStep">Suivant</button>
          </div>
        </div>

        <div v-else-if="currentStep === 6" class="step">
          <h2>Ressources et formation continue</h2>
          <div class="step-text">
            <h3>Associations et organismes</h3>
            <ul>
              <li><strong>AIDES</strong> - Prévention VIH et hépatites</li>
              <li><strong>Médecins du Monde</strong> - Missions RDR</li>
              <li><strong>Psychoactif</strong> - Communauté d'auto-support</li>
              <li><strong>Techno+</strong> - RDR en milieu festif</li>
              <li><strong>ASUD</strong> - Auto-support des usagers de drogues</li>
            </ul>
            
            <h3>Formations complémentaires</h3>
            <ul>
              <li>Formation aux premiers secours (PSC1)</li>
              <li>Formation FEST'IF (intervention en milieu festif)</li>
              <li>Formation à l'utilisation de la naloxone</li>
              <li>Formation à l'analyse de substances (SINTES, testing)</li>
            </ul>
            
            <h3>Applications utiles</h3>
            <ul>
              <li><strong>TripSit</strong> - Guide d'interactions entre substances</li>
              <li><strong>DrugsData</strong> - Base de données d'analyses de substances</li>
              <li><strong>StopOD</strong> - Guide d'intervention contre les overdoses</li>
            </ul>
          </div>
          <div class="action-buttons">
            <button class="prev-button" @click="prevStep">Précédent</button>
            <button class="quiz-button" @click="goToEvaluation">Évaluation</button>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      currentStep: 0,
      steps: [
        { title: "Introduction à la Réduction des Risques" },
        { title: "Les piliers de la réduction des risques" },
        { title: "Les situations d'urgence" },
        { title: "Accompagnement de bad trips" },
        { title: "Prévention des risques spécifiques" },
        { title: "Mise en pratique : Études de cas" },
        { title: "Ressources et formation continue" }
      ]
    };
  },
  computed: {
    progressWidth() {
      return (this.currentStep / (this.steps.length - 1)) * 100;
    }
  },
  methods: {
    nextStep() {
      if (this.currentStep < this.steps.length - 1) {
        this.currentStep++;
        window.scrollTo(0, 0);
      }
    },
    prevStep() {
      if (this.currentStep > 0) {
        this.currentStep--;
        window.scrollTo(0, 0);
      }
    },
    goToStep(index) {
      if (index <= this.currentStep) {
        this.currentStep = index;
        window.scrollTo(0, 0);
      }
    },
    goToEvaluation() {
      this.$router.push('/formation-evaluation');
    }
  }
};
</script>

<style scoped>
.formation-container {
  padding: 1rem;
  padding-bottom: 2rem;
  width: 100%;
  overflow-y: auto;
  min-height: calc(100vh - 60px);
}

.header-card {
  margin-bottom: 1.5rem;
  text-align: center;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  font-size: 0.9rem;
  color: var(--dim-text);
  font-weight: 400;
}

/* Training Navigator */
.training-navigator {
  margin-bottom: 2rem;
}

.progress-bar {
  height: 6px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  margin-bottom: 1rem;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  border-radius: 3px;
  transition: width 0.3s ease;
}

.step-indicators {
  display: flex;
  justify-content: space-between;
}

.step-indicator {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--dim-text);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
}

.step-indicator.active {
  background-color: var(--primary-color);
  color: white;
}

.step-indicator.current {
  transform: scale(1.2);
  box-shadow: 0 0 10px rgba(93, 105, 227, 0.5);
}

/* Step Content */
.step {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: fade-in 0.3s ease-out;
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.step h2 {
  font-size: 1.4rem;
  margin-bottom: 1.5rem;
  color: var(--primary-color);
  text-align: center;
}

.step-text {
  margin-bottom: 1.5rem;
}

.step-text h3 {
  font-size: 1.1rem;
  margin: 1.5rem 0 0.8rem 0;
  color: var(--light-text);
}

.step-text p {
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--dim-text);
  margin-bottom: 1rem;
}

.step-text ul {
  padding-left: 1.2rem;
  margin-bottom: 1.5rem;
}

.step-text li {
  font-size: 0.9rem;
  line-height: 1.4;
  color: var(--dim-text);
  margin-bottom: 0.5rem;
}

.case-study {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: var(--border-radius);
  padding: 1rem;
  margin-bottom: 1.5rem;
}

/* Buttons */
.action-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 2rem;
}

.prev-button, .next-button, .quiz-button {
  padding: 0.8rem 1.5rem;
  border: none;
  border-radius: 30px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.prev-button {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--light-text);
}

.prev-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.next-button, .quiz-button {
  background-color: var(--primary-color);
  color: white;
}

.next-button:hover, .quiz-button:hover {
  background-color: #4A56B8;
  transform: translateY(-2px);
}

.quiz-button {
  background-color: var(--secondary-color);
}

/* Animation transitions */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* Responsive Adjustments */
@media (min-width: 768px) {
  .formation-container {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 1.8rem;
  }
  
  .page-subtitle {
    font-size: 1rem;
  }
  
  .step {
    padding: 2rem;
  }
  
  .step h2 {
    font-size: 1.6rem;
  }
}
</style> 