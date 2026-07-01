<template>
  <div class="evaluation-container">
    <div class="header-card">
      <h1 class="page-title">Évaluation</h1>
      <p class="page-subtitle">Formation Réduction des Risques</p>
    </div>

    <div class="quiz-progress">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
      </div>
      <div class="progress-text">Question {{ currentQuestion + 1 }} / {{ questions.length }}</div>
    </div>

    <transition name="fade" mode="out-in">
      <div v-if="quizState === 'in-progress'" class="question-card">
        <h2 class="question-title">{{ questions[currentQuestion].question }}</h2>
        <div class="options-container">
          <div 
            v-for="(option, index) in questions[currentQuestion].options" 
            :key="index"
            class="option-item"
            :class="{ 
              'selected': selectedOption === index,
              'correct': showAnswer && index === questions[currentQuestion].correctAnswer,
              'incorrect': showAnswer && selectedOption === index && index !== questions[currentQuestion].correctAnswer
            }"
            @click="selectOption(index)"
          >
            <span class="option-marker">{{ ['A', 'B', 'C', 'D'][index] }}</span>
            <span class="option-text">{{ option }}</span>
          </div>
        </div>

        <div v-if="showAnswer" class="answer-feedback">
          <div class="feedback-text" :class="isCorrect ? 'correct-feedback' : 'incorrect-feedback'">
            {{ isCorrect ? 'Correct! 👍' : 'Incorrect! 👎' }}
          </div>
          <div class="explanation">{{ questions[currentQuestion].explanation }}</div>
        </div>

        <div class="action-buttons">
          <button 
            v-if="!showAnswer" 
            class="validate-button" 
            :disabled="selectedOption === null" 
            @click="validateAnswer"
          >
            Valider
          </button>
          <button 
            v-else 
            class="next-button" 
            @click="nextQuestion"
          >
            {{ currentQuestion < questions.length - 1 ? 'Question suivante' : 'Voir les résultats' }}
          </button>
        </div>
      </div>

      <div v-else-if="quizState === 'completed'" class="results-card">
        <h2 class="results-title">Résultats de l'évaluation</h2>
        
        <div class="score-circle">
          <div class="score-value">{{ score }}/{{ questions.length }}</div>
          <div class="score-percent">{{ Math.round((score / questions.length) * 100) }}%</div>
        </div>
        
        <div class="result-message">
          <h3>{{ resultFeedback.title }}</h3>
          <p>{{ resultFeedback.message }}</p>
        </div>
        
        <div class="action-buttons">
          <button class="restart-button" @click="resetQuiz">Recommencer</button>
          <button class="back-button" @click="goToFormation">Retour à la formation</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  data() {
    return {
      quizState: 'in-progress',
      currentQuestion: 0,
      selectedOption: null,
      showAnswer: false,
      score: 0,
      questions: [
        {
          question: "Quel est le principal objectif de la réduction des risques ?",
          options: [
            "Éliminer complètement la consommation de substances",
            "Minimiser les conséquences négatives de la consommation sans nécessairement exiger l'abstinence",
            "Juger moralement les personnes qui consomment des substances",
            "Promouvoir l'utilisation de substances psychoactives en toute sécurité"
          ],
          correctAnswer: 1,
          explanation: "La réduction des risques vise à minimiser les conséquences négatives de la consommation sans nécessairement exiger l'abstinence, en privilégiant une approche pragmatique et non moralisatrice."
        },
        {
          question: "Lequel des principes suivants n'est PAS un pilier de la réduction des risques ?",
          options: [
            "L'information objective sur les substances",
            "La promotion de l'abstinence comme seule solution",
            "L'accompagnement bienveillant",
            "La distribution de matériel de prévention"
          ],
          correctAnswer: 1,
          explanation: "La promotion de l'abstinence comme seule solution va à l'encontre de l'approche de réduction des risques, qui accepte que la consommation existe et cherche à en réduire les méfaits."
        },
        {
          question: "Parmi ces signes, lequel n'est PAS un signe d'alerte en situation d'urgence ?",
          options: [
            "Personne inconsciente ou semi-consciente",
            "Légère désorientation temporaire",
            "Convulsions",
            "Difficultés respiratoires ou respiration irrégulière"
          ],
          correctAnswer: 1,
          explanation: "Une légère désorientation temporaire, bien qu'à surveiller, n'est pas un signe d'alerte urgent contrairement aux autres symptômes qui nécessitent une intervention immédiate."
        },
        {
          question: "Quelle est la première action à entreprendre face à une personne inconsciente ?",
          options: [
            "Lui donner de l'eau",
            "La secouer vigoureusement",
            "Évaluer son état de conscience et vérifier sa respiration",
            "Appeler immédiatement les secours sans vérifier son état"
          ],
          correctAnswer: 2,
          explanation: "Il faut d'abord évaluer l'état de conscience et vérifier la respiration avant toute autre action, pour orienter la suite de l'intervention."
        },
        {
          question: "Lors de l'accompagnement d'un 'bad trip', quelle approche est à éviter ?",
          options: [
            "Rassurer la personne qu'elle est en sécurité",
            "Confronter brutalement la personne à la réalité",
            "Guider des exercices de respiration lente",
            "Changer l'environnement pour un lieu plus calme"
          ],
          correctAnswer: 1,
          explanation: "Confronter brutalement la personne à la réalité pendant un bad trip peut aggraver son anxiété et sa détresse. Il est préférable d'adopter une approche douce et rassurante."
        },
        {
          question: "Quel risque est particulièrement associé à la consommation de MDMA en milieu festif ?",
          options: [
            "Hypothermie",
            "Hypoglycémie",
            "Hyperthermie et déshydratation",
            "Somnolence excessive"
          ],
          correctAnswer: 2,
          explanation: "La MDMA altère la régulation de la température corporelle et peut provoquer une hyperthermie (surchauffe), surtout combinée à la danse prolongée et un environnement chaud."
        },
        {
          question: "Quelle combinaison de substances présente un risque particulièrement élevé et potentiellement fatal ?",
          options: [
            "Café et cigarettes",
            "Cannabis et chocolat",
            "Alcool et GHB/GBL",
            "MDMA et vitamine C"
          ],
          correctAnswer: 2,
          explanation: "La combinaison d'alcool et de GHB/GBL est particulièrement dangereuse car les deux substances sont des dépresseurs du système nerveux central et peuvent entraîner une dépression respiratoire fatale."
        },
        {
          question: "Qu'est-ce que la Position Latérale de Sécurité (PLS) ?",
          options: [
            "Une technique pour faire baisser la température corporelle",
            "Une position qui permet d'éviter l'étouffement si la personne vomit",
            "Une position qui aide à stopper une crise d'épilepsie",
            "Une technique pour administrer la naloxone"
          ],
          correctAnswer: 1,
          explanation: "La PLS est une position sur le côté qui permet de maintenir les voies respiratoires dégagées et d'éviter l'étouffement en cas de vomissements chez une personne inconsciente qui respire."
        },
        {
          question: "Quelle est la bonne conduite à tenir face à une personne qui présente des signes de surdose d'opioïdes ?",
          options: [
            "Lui donner un café fort pour la stimuler",
            "La mettre sous une douche froide",
            "Administrer de la naloxone si disponible et appeler les secours",
            "Attendre qu'elle se rétablisse d'elle-même"
          ],
          correctAnswer: 2,
          explanation: "La naloxone est un antidote spécifique aux surdoses d'opioïdes qui peut sauver des vies. Son administration et l'appel aux secours sont les actions prioritaires."
        },
        {
          question: "Quelle mesure permet de réduire les risques de perte auditive en milieu festif ?",
          options: [
            "Augmenter progressivement le volume sonore",
            "Utiliser des bouchons d'oreilles et prendre des pauses sonores",
            "Consommer des substances qui détournent l'attention du bruit",
            "Se placer au plus près des enceintes pour une meilleure qualité d'écoute"
          ],
          correctAnswer: 1,
          explanation: "L'utilisation de bouchons d'oreilles et les pauses dans des zones plus calmes sont les principales mesures de protection contre les traumatismes auditifs en milieu festif."
        },
        {
          question: "Dans le cas d'une personne sous MDMA présentant une forte agitation et une température corporelle élevée, quelle action est appropriée ?",
          options: [
            "Lui donner de l'alcool pour la calmer",
            "L'emmener dans un endroit frais et lui proposer de l'eau",
            "Lui conseiller de continuer à danser pour 'évacuer' l'effet",
            "La laisser seule pour qu'elle puisse se recentrer"
          ],
          correctAnswer: 1,
          explanation: "Il est crucial de rafraîchir la personne pour éviter l'hyperthermie et de l'hydrater à petites gorgées, tout en la gardant dans un environnement calme."
        },
        {
          question: "Quel réflexe est important lors d'un bad trip sous LSD ?",
          options: [
            "Renforcer les idées paranoïaques pour les 'évacuer'",
            "Parler d'une voix douce et rassurante",
            "Confronter la personne à ses peurs",
            "Laisser la personne seule pour qu'elle se calme"
          ],
          correctAnswer: 1,
          explanation: "Une voix douce et rassurante aide à créer un ancrage rassurant pour la personne en détresse psychologique, tandis que les autres approches risquent d'aggraver son état."
        },
        {
          question: "Quelle est la combinaison qui peut provoquer un syndrome sérotoninergique potentiellement dangereux ?",
          options: [
            "Cannabis et café",
            "Alcool et tabac",
            "MDMA et antidépresseurs ISRS",
            "Cocaïne et vitamine C"
          ],
          correctAnswer: 2,
          explanation: "La MDMA et les ISRS peuvent tous deux augmenter les niveaux de sérotonine, créant un risque de syndrome sérotoninergique, une condition potentiellement mortelle."
        },
        {
          question: "Quel organisme n'est PAS spécialisé dans la réduction des risques en milieu festif ?",
          options: [
            "Techno+",
            "Médecins du Monde",
            "L'Observatoire Français des Drogues et Toxicomanies",
            "ASUD"
          ],
          correctAnswer: 2,
          explanation: "L'OFDT est un organisme d'observation et de recherche, tandis que les autres sont directement impliqués dans des actions de terrain en réduction des risques."
        },
        {
          question: "Quel est le numéro d'urgence européen à composer en cas d'urgence médicale ?",
          options: [
            "911",
            "112",
            "115",
            "119"
          ],
          correctAnswer: 1,
          explanation: "Le 112 est le numéro d'urgence européen, joignable partout en Europe et qui permet d'être mis en relation avec les services d'urgence appropriés."
        },
        {
          question: "Quelle substance se forme dans l'organisme lors de la consommation simultanée de cocaïne et d'alcool ?",
          options: [
            "Cocaéthylène",
            "Amphétamine",
            "Méthamphétamine",
            "Cathinone"
          ],
          correctAnswer: 0,
          explanation: "Le cocaéthylène est un métabolite qui se forme lorsque la cocaïne et l'alcool sont consommés ensemble, et qui est plus toxique pour le cœur que la cocaïne seule."
        },
        {
          question: "Quelle application mobile permet de consulter les interactions entre différentes substances ?",
          options: [
            "StopOD",
            "DrugsData",
            "TripSit",
            "DrugSmart"
          ],
          correctAnswer: 2,
          explanation: "TripSit est une application qui propose notamment un guide d'interactions entre substances, permettant d'identifier les combinaisons risquées."
        },
        {
          question: "Quel est le principal risque lié à une hydratation excessive après consommation de MDMA ?",
          options: [
            "Déshydratation paradoxale",
            "Hyponatrémie (taux de sodium sanguin trop bas)",
            "Acidification du sang",
            "Hypothermie"
          ],
          correctAnswer: 1,
          explanation: "La consommation excessive d'eau combinée à la MDMA peut provoquer une hyponatrémie, un déséquilibre électrolytique dangereux où le taux de sodium dans le sang devient trop bas."
        },
        {
          question: "Quelle formation est particulièrement recommandée pour les intervenants en réduction des risques ?",
          options: [
            "Formation commerciale",
            "Formation aux premiers secours (PSC1)",
            "Formation en marketing digital",
            "Formation en développement personnel"
          ],
          correctAnswer: 1,
          explanation: "La formation aux premiers secours (PSC1) est essentielle pour les intervenants en réduction des risques, car elle permet d'acquérir les gestes qui sauvent face aux situations d'urgence."
        },
        {
          question: "Selon l'approche de réduction des risques, sur quoi se base-t-on pour informer les usagers ?",
          options: [
            "Des jugements moraux sur la consommation",
            "Des preuves scientifiques et des faits objectifs",
            "Des témoignages anecdotiques uniquement",
            "Des croyances populaires"
          ],
          correctAnswer: 1,
          explanation: "L'approche de réduction des risques se base sur des preuves scientifiques et des faits objectifs, évitant les jugements moraux pour privilégier l'efficacité des interventions."
        }
      ]
    };
  },
  computed: {
    progressPercentage() {
      return ((this.currentQuestion) / this.questions.length) * 100;
    },
    isCorrect() {
      return this.selectedOption === this.questions[this.currentQuestion].correctAnswer;
    },
    resultFeedback() {
      const percentage = (this.score / this.questions.length) * 100;
      
      if (percentage >= 90) {
        return {
          title: "Expert en réduction des risques!",
          message: "Félicitations! Votre maîtrise des concepts de réduction des risques est excellente. Vous êtes prêt à informer et accompagner les autres."
        };
      } else if (percentage >= 70) {
        return {
          title: "Bonne connaissance!",
          message: "Vous avez une bonne compréhension des principes de réduction des risques. Quelques révisions ciblées vous permettront de perfectionner vos connaissances."
        };
      } else if (percentage >= 50) {
        return {
          title: "Connaissances de base acquises",
          message: "Vous connaissez les fondamentaux de la réduction des risques. Continuez à approfondir vos connaissances pour être plus à l'aise avec ces concepts."
        };
      } else {
        return {
          title: "Des notions à renforcer",
          message: "Il serait bénéfique de revoir la formation pour consolider vos connaissances en réduction des risques. N'hésitez pas à reprendre les modules qui vous ont posé difficulté."
        };
      }
    }
  },
  methods: {
    selectOption(index) {
      if (!this.showAnswer) {
        this.selectedOption = index;
      }
    },
    validateAnswer() {
      this.showAnswer = true;
      if (this.isCorrect) {
        this.score++;
      }
    },
    nextQuestion() {
      if (this.currentQuestion < this.questions.length - 1) {
        this.currentQuestion++;
        this.selectedOption = null;
        this.showAnswer = false;
        window.scrollTo(0, 0);
      } else {
        this.quizState = 'completed';
        window.scrollTo(0, 0);
      }
    },
    resetQuiz() {
      this.quizState = 'in-progress';
      this.currentQuestion = 0;
      this.selectedOption = null;
      this.showAnswer = false;
      this.score = 0;
      window.scrollTo(0, 0);
    },
    goToFormation() {
      this.$router.push('/formation');
    }
  }
};
</script>

<style scoped>
.evaluation-container {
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

/* Quiz Progress */
.quiz-progress {
  margin-bottom: 1.5rem;
}

.progress-bar {
  height: 6px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  margin-bottom: 0.5rem;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.8rem;
  color: var(--dim-text);
  text-align: right;
}

/* Question Card */
.question-card, .results-card {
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

.question-title {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
  color: var(--light-text);
  line-height: 1.4;
}

/* Options */
.options-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.option-item {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.option-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.option-item.selected {
  background-color: rgba(93, 105, 227, 0.2);
  border: 1px solid var(--primary-color);
}

.option-item.correct {
  background-color: rgba(46, 204, 113, 0.2);
  border: 1px solid #2ecc71;
}

.option-item.incorrect {
  background-color: rgba(231, 76, 60, 0.2);
  border: 1px solid #e74c3c;
}

.option-marker {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  margin-right: 1rem;
  flex-shrink: 0;
  color: var(--light-text);
  font-weight: 600;
  font-size: 0.9rem;
}

.option-text {
  font-size: 0.95rem;
  color: var(--dim-text);
  line-height: 1.4;
}

/* Feedback */
.answer-feedback {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  padding: 1rem;
  margin-bottom: 1.5rem;
  animation: fade-in 0.3s ease-out;
}

.feedback-text {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.correct-feedback {
  color: #2ecc71;
}

.incorrect-feedback {
  color: #e74c3c;
}

.explanation {
  font-size: 0.9rem;
  color: var(--dim-text);
  line-height: 1.5;
}

/* Results */
.results-title {
  font-size: 1.4rem;
  margin-bottom: 1.5rem;
  color: var(--primary-color);
  text-align: center;
}

.score-circle {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 auto 2rem auto;
  box-shadow: 0 0 15px rgba(93, 105, 227, 0.3);
}

.score-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: white;
}

.score-percent {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.8);
}

.result-message {
  text-align: center;
  margin-bottom: 2rem;
}

.result-message h3 {
  font-size: 1.2rem;
  color: var(--light-text);
  margin-bottom: 0.5rem;
}

.result-message p {
  font-size: 0.95rem;
  color: var(--dim-text);
  line-height: 1.5;
}

/* Buttons */
.action-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 1.5rem;
}

.validate-button, .next-button, .restart-button, .back-button {
  padding: 0.8rem 1.5rem;
  border: none;
  border-radius: 30px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.validate-button {
  background-color: var(--primary-color);
  color: white;
  margin-left: auto;
}

.validate-button:hover {
  background-color: #4A56B8;
  transform: translateY(-2px);
}

.validate-button:disabled {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--dim-text);
  cursor: not-allowed;
  transform: none;
}

.next-button {
  background-color: var(--secondary-color);
  color: white;
  margin-left: auto;
}

.next-button:hover {
  background-color: #6A69D4;
  transform: translateY(-2px);
}

.restart-button {
  background-color: var(--primary-color);
  color: white;
}

.restart-button:hover {
  background-color: #4A56B8;
  transform: translateY(-2px);
}

.back-button {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--light-text);
}

.back-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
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
  .evaluation-container {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 1.8rem;
  }
  
  .page-subtitle {
    font-size: 1rem;
  }
  
  .question-card, .results-card {
    padding: 2rem;
  }
  
  .question-title {
    font-size: 1.4rem;
  }
}
</style> 