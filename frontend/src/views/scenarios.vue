<template>
  <div class="scenarios-container">
    <div class="header-card">
      <h1 class="page-title">Scénarios RDR</h1>
      <p class="page-subtitle">Prenez les bonnes décisions dans des situations réelles</p>
    </div>

    <div v-if="!gameStarted && !gameFinished" class="start-screen">
      <p class="intro-text">Dans ce jeu, vous serez confronté à des scénarios réalistes en lien avec la consommation de substances. Vos décisions auront un impact direct sur le déroulement de l'histoire. Saurez-vous faire les choix les plus sûrs pour réduire les risques ?</p>
      <button class="start-button" @click="startGame">Commencer l'aventure</button>
    </div>

    <div v-if="gameStarted && !gameFinished" class="game-content">
      <div class="story-card">
        <div class="scene-content">
          <h2 class="scene-title">{{ currentScene.title }}</h2>
          <p class="scene-text" v-html="currentScene.text"></p>
          
          <div v-if="currentScene.choices.length > 0" class="choices-container">
            <div 
              v-for="(choice, index) in currentScene.choices" 
              :key="index"
              class="choice-option"
            >
              <input 
                type="radio" 
                :id="'choice-' + index" 
                :name="'scene-' + currentSceneId" 
                :value="index" 
                v-model="selectedChoiceIndex"
              />
              <label :for="'choice-' + index" class="choice-label">
                {{ choice.text }}
              </label>
            </div>
            <button 
              class="submit-choice-button" 
              @click="submitChoice()" 
              :disabled="selectedChoiceIndex === null"
            >
              Confirmer mon choix
            </button>
          </div>
        </div>
      </div>

      <div v-if="showFeedback" class="feedback-card">
        <div class="feedback-header">
          <div class="feedback-icon" :class="{'positive': lastPoints > 0, 'negative': lastPoints < 0}">
            {{ lastPoints > 0 ? '✓' : '✗' }}
          </div>
          <div class="feedback-points" :class="{'positive': lastPoints > 0, 'negative': lastPoints < 0}">
            {{ lastPoints > 0 ? '+' + lastPoints : lastPoints }} points
          </div>
        </div>
        <p class="feedback-text">{{ lastFeedback }}</p>
        <button class="continue-button" @click="continueTo(nextSceneId)">Continuer</button>
      </div>

      <div class="status-bar">
        <div class="score">
          <span>Score:</span>
          <span class="score-value">{{ score }} points</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: `${(scenesVisited.length / totalScenes) * 100}%` }"></div>
        </div>
      </div>
    </div>

    <div v-if="gameFinished" class="results-screen">
      <div class="results-card">
        <div class="results-header">
          <div class="results-icon">🏆</div>
          <h2 class="results-title">Fin de l'aventure</h2>
        </div>
        
        <div class="final-score">
          <div class="score-circle" :class="getScoreClass()">
            {{ score }}
          </div>
          <p class="score-label">points</p>
        </div>
        
        <div class="results-message">
          <p>{{ getFinalMessage() }}</p>
        </div>
        
        <div class="key-learnings">
          <h3>Points clés à retenir</h3>
          <ul>
            <li v-for="(learning, index) in keyLearnings" :key="index">
              {{ learning }}
            </li>
          </ul>
        </div>
        
        <div class="action-buttons">
          <button class="retry-button" @click="resetGame">Rejouer</button>
          <button class="home-button" @click="goToHome">Retour aux mini-jeux</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ScenariosRDR',
  data() {
    return {
      gameStarted: false,
      gameFinished: false,
      currentSceneId: 'start',
      nextSceneId: null,
      score: 0,
      scenesVisited: [],
      showFeedback: false,
      lastPoints: 0,
      lastFeedback: '',
      selectedChoiceIndex: null,
      keyLearnings: [
        "Toujours tester ses substances avant consommation",
        "Ne jamais mélanger plusieurs substances sans connaître les interactions",
        "Être accompagné et avoir une personne sobre dans le groupe",
        "S'hydrater régulièrement et faire des pauses",
        "Ne jamais conduire après avoir consommé"
      ],
      scenes: {
        'start': {
          title: "Soirée entre amis",
          text: "Vous êtes invité à une soirée chez des amis ce weekend. Vous savez qu'il y aura probablement de l'alcool et d'autres substances. Que faites-vous avant d'y aller ?",
          choices: [
            {
              text: "Vous vous renseignez sur les substances qui pourraient être présentes et leurs risques",
              next: 'scene2',
              points: 10,
              feedback: "Excellente décision ! S'informer à l'avance est une démarche responsable qui vous permettra de mieux gérer les risques potentiels."
            },
            {
              text: "Vous décidez d'y aller sans préparation particulière, vous aviserez sur place",
              next: 'scene2',
              points: 0,
              feedback: "Il est préférable de se renseigner à l'avance sur les substances qui pourraient être présentes et leurs risques potentiels. La préparation est une étape importante de la réduction des risques."
            },
            {
              text: "Vous prévoyez de consommer beaucoup pour profiter au maximum de la soirée",
              next: 'scene2',
              points: -5,
              feedback: "Cette approche augmente significativement les risques. Prévoir de consommer en excès est dangereux et peut entraîner des conséquences graves sur votre santé et votre sécurité."
            }
          ]
        },
        'scene2': {
          title: "À la soirée",
          text: "Vous arrivez à la soirée et on vous propose une pilule d'ecstasy. Vous n'avez jamais essayé cette substance auparavant. Que faites-vous ?",
          choices: [
            {
              text: "Vous utilisez un kit de test pour vérifier sa composition avant de décider",
              next: 'scene3_safe',
              points: 15,
              feedback: "Parfait ! Le testing est une pratique essentielle de la réduction des risques. Il permet de vérifier la composition et d'éviter les produits de coupe dangereux."
            },
            {
              text: "Vous demandez plus d'informations à la personne qui vous l'a proposée et commencez par une petite dose",
              next: 'scene3_medium',
              points: 5,
              feedback: "Bien que demander des informations et commencer par une petite dose soit une approche prudente, le testing reste la méthode la plus sûre pour vérifier la composition d'une substance."
            },
            {
              text: "Vous acceptez et la prenez entière immédiatement pour faire comme les autres",
              next: 'scene3_risky',
              points: -10,
              feedback: "Cette décision est très risquée. Consommer une substance inconnue sans la tester et à forte dose peut entraîner des effets inattendus, voire dangereux."
            }
          ]
        },
        'scene3_safe': {
          title: "Soirée - Suite",
          text: "Après avoir testé la substance, vous découvrez qu'elle contient bien de la MDMA mais à forte concentration. Vous décidez de prendre des précautions supplémentaires. Quelques heures plus tard, un ami vous propose de boire de l'alcool. Que faites-vous ?",
          choices: [
            {
              text: "Vous refusez, expliquant que le mélange MDMA et alcool est dangereux",
              next: 'scene4',
              points: 10,
              feedback: "Excellente décision ! Le mélange MDMA et alcool augmente la déshydratation et peut causer une surchauffe dangereuse du corps. De plus, l'alcool peut masquer les effets de la MDMA, incitant à une prise supplémentaire risquée."
            },
            {
              text: "Vous acceptez un verre, pensant qu'une petite quantité ne fera pas de mal",
              next: 'scene4',
              points: -5,
              feedback: "Même en petite quantité, l'alcool peut interagir négativement avec la MDMA. Ce mélange augmente les risques de déshydratation, de surchauffe et peut entraîner des problèmes cardiaques."
            }
          ]
        },
        'scene3_medium': {
          title: "Soirée - Suite",
          text: "Vous avez pris une petite dose et commencez à ressentir les effets. La personne qui vous a donné la substance vous propose maintenant de la GHB pour 'adoucir' l'expérience. Que faites-vous ?",
          choices: [
            {
              text: "Vous refusez catégoriquement, sachant que ce mélange est extrêmement dangereux",
              next: 'scene4',
              points: 10,
              feedback: "Excellente décision ! Le mélange MDMA et GHB est extrêmement dangereux et peut provoquer une dépression respiratoire, un coma, voire un arrêt cardiaque."
            },
            {
              text: "Vous demandez plus d'informations sur cette substance avant de décider",
              next: 'scene4',
              points: 5,
              feedback: "C'est une approche prudente, mais il aurait été préférable de refuser directement. Le mélange MDMA et GHB est l'un des plus dangereux et devrait toujours être évité."
            },
            {
              text: "Vous acceptez, pensant que votre ami sait ce qu'il fait",
              next: 'scene4',
              points: -15,
              feedback: "Cette décision est extrêmement dangereuse. Le mélange MDMA et GHB peut être mortel, même à faibles doses. Ne jamais faire confiance aveuglément, même à des amis, pour des questions de santé aussi importantes."
            }
          ]
        },
        'scene3_risky': {
          title: "Malaise",
          text: "Après avoir pris la pilule entière, vous commencez à vous sentir mal. Votre cœur bat très vite, vous transpirez abondamment et vous vous sentez confus. Que faites-vous ?",
          choices: [
            {
              text: "Vous trouvez un endroit calme, buvez de l'eau et demandez à un ami de rester avec vous",
              next: 'scene4',
              points: 5,
              feedback: "Bonne réaction dans cette situation difficile. S'isoler au calme, s'hydrater et être accompagné sont des mesures appropriées en cas de malaise. Cependant, si les symptômes persistent ou s'aggravent, n'hésitez pas à chercher une aide médicale."
            },
            {
              text: "Vous prenez une autre substance pour 'équilibrer' les effets",
              next: 'scene4',
              points: -15,
              feedback: "C'est extrêmement dangereux ! Ajouter une autre substance ne fera qu'aggraver la situation et pourrait entraîner des complications graves, voire fatales."
            },
            {
              text: "Vous demandez immédiatement de l'aide médicale ou appelez les secours",
              next: 'scene4',
              points: 10,
              feedback: "C'est la meilleure décision en cas de symptômes inquiétants. Ne jamais hésiter à demander une aide médicale, votre santé est prioritaire. Les services d'urgence sont là pour aider, pas pour juger."
            }
          ]
        },
        'scene4': {
          title: "Fin de soirée",
          text: "La soirée touche à sa fin, il est 4h du matin. Vous avez consommé des substances et vous devez rentrer chez vous, à 15 km de là. Que faites-vous ?",
          choices: [
            {
              text: "Vous prenez votre voiture, pensant que vous êtes capable de conduire prudemment",
              next: 'end',
              points: -20,
              feedback: "Cette décision est extrêmement dangereuse et illégale. Même si vous vous sentez capable, les substances altèrent vos réflexes, votre perception et votre jugement. Vous mettez votre vie et celle des autres en danger."
            },
            {
              text: "Vous appelez un taxi ou utilisez un service de VTC",
              next: 'end',
              points: 15,
              feedback: "Excellente décision ! Utiliser un transport professionnel est l'une des meilleures options pour rentrer en sécurité après avoir consommé des substances."
            },
            {
              text: "Vous demandez à un ami qui n'a pas consommé de vous raccompagner",
              next: 'end',
              points: 15,
              feedback: "Parfait ! Se faire raccompagner par une personne sobre est une excellente pratique de réduction des risques. Prévoir à l'avance un conducteur désigné est d'ailleurs une approche recommandée."
            },
            {
              text: "Vous décidez de dormir sur place et de rentrer le lendemain",
              next: 'end',
              points: 10,
              feedback: "Très bonne décision ! Rester dormir sur place plutôt que de prendre la route est une option sûre et responsable qui élimine les risques d'accident."
            }
          ]
        },
        'end': {
          title: "Fin de l'aventure",
          text: "Vous avez terminé ce scénario sur la réduction des risques. Vos choix ont influencé votre score final et reflètent votre niveau de connaissance et d'application des principes de RDR.",
          choices: []
        }
      },
      selectedCell: { row: -1, col: -1 },
      selectedDirection: 'horizontal',
      selectedClue: null,
      showSuccessMessage: false,
      grid: []
    };
  },
  computed: {
    currentScene() {
      return this.scenes[this.currentSceneId] || this.scenes['start'];
    },
    totalScenes() {
      // Nombre approximatif de scènes à visiter dans un parcours complet
      return 5;
    }
  },
  methods: {
    startGame() {
      this.gameStarted = true;
      this.gameFinished = false;
      this.currentSceneId = 'start';
      this.score = 0;
      this.scenesVisited = ['start'];
      this.showFeedback = false;
      this.selectedChoiceIndex = null;
    },
    makeChoice(nextSceneId, points, feedback) {
      this.nextSceneId = nextSceneId;
      this.lastPoints = points;
      this.lastFeedback = feedback;
      this.score += points;
      this.showFeedback = true;
      this.selectedChoiceIndex = null; // Reset the selected choice
    },
    submitChoice() {
      if (this.selectedChoiceIndex !== null) {
        const choice = this.currentScene.choices[this.selectedChoiceIndex];
        this.makeChoice(choice.next, choice.points, choice.feedback);
      }
    },
    continueTo(sceneId) {
      this.currentSceneId = sceneId;
      if (!this.scenesVisited.includes(sceneId)) {
        this.scenesVisited.push(sceneId);
      }
      this.showFeedback = false;
      
      if (sceneId === 'end') {
        this.gameFinished = true;
      }
    },
    resetGame() {
      this.startGame();
    },
    goToHome() {
      this.$router.push('/mini-jeux');
    },
    getScoreClass() {
      if (this.score >= 40) return 'excellent';
      if (this.score >= 20) return 'good';
      if (this.score >= 0) return 'average';
      return 'poor';
    },
    getFinalMessage() {
      if (this.score >= 40) {
        return "Félicitations ! Vous avez démontré une excellente compréhension des principes de réduction des risques. Vos choix ont été responsables et réfléchis, minimisant les dangers potentiels.";
      } else if (this.score >= 20) {
        return "Bien joué ! Vous avez fait preuve d'une bonne connaissance des pratiques de réduction des risques, même si certains de vos choix auraient pu être plus sûrs.";
      } else if (this.score >= 0) {
        return "Vous avez fait quelques bons choix, mais plusieurs de vos décisions ont augmenté les risques. Continuez à vous informer sur les pratiques de réduction des risques.";
      } else {
        return "Vos choix ont comporté beaucoup de risques. Nous vous encourageons à vous renseigner davantage sur les pratiques de réduction des risques pour votre sécurité et celle des autres.";
      }
    }
  }
};
</script>

<style scoped>
.scenarios-container {
  padding: 1rem;
  max-width: 700px;
  margin: 0 auto;
}

.header-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  text-align: center;
  box-shadow: var(--shadow);
}

.page-title {
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: var(--primary-color);
}

.page-subtitle {
  font-size: 1rem;
  color: var(--dim-text);
}

/* Start Screen */
.start-screen {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow);
  text-align: center;
}

.intro-text {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  color: var(--dim-text);
}

.start-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.start-button:hover {
  background-color: #4a56c9;
}

/* Game Content */
.game-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.story-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: var(--shadow);
}

.scene-content {
  padding: 1.5rem;
}

.scene-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: var(--primary-color);
}

.scene-text {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  color: var(--light-text);
}

.choices-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.choice-option {
  display: flex;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.choice-option input[type="radio"] {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.choice-label {
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  padding: 1rem;
  text-align: left;
  font-size: 1rem;
  color: var(--light-text);
  cursor: pointer;
  transition: all 0.2s;
  flex-grow: 1;
  display: block;
  width: 100%;
}

.choice-option input[type="radio"]:checked + .choice-label {
  background-color: rgba(93, 105, 227, 0.2);
  border-color: var(--primary-color);
}

.choice-label:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.submit-choice-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 1rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 1rem;
}

.submit-choice-button:hover:not(:disabled) {
  background-color: #4a56c9;
}

.submit-choice-button:disabled {
  background-color: rgba(93, 105, 227, 0.5);
  cursor: not-allowed;
}

.choice-button {
  display: none;
}

.feedback-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
  animation: fadeIn 0.3s ease;
}

.feedback-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.feedback-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 1rem;
}

.feedback-icon.positive {
  background-color: rgba(76, 175, 80, 0.2);
  color: #4CAF50;
}

.feedback-icon.negative {
  background-color: rgba(244, 67, 54, 0.2);
  color: #F44336;
}

.feedback-points {
  font-weight: bold;
  font-size: 1.1rem;
}

.feedback-points.positive {
  color: #4CAF50;
}

.feedback-points.negative {
  color: #F44336;
}

.feedback-text {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  color: var(--dim-text);
}

.continue-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 0.8rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  width: 100%;
}

.continue-button:hover {
  background-color: #4a56c9;
}

.status-bar {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--shadow);
}

.score {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--dim-text);
}

.score-value {
  font-weight: bold;
  color: var(--primary-color);
}

.progress-bar {
  height: 10px;
  flex-grow: 1;
  max-width: 200px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  overflow: hidden;
  margin-left: 1rem;
}

.progress-fill {
  height: 100%;
  background-color: var(--primary-color);
  border-radius: 5px;
  transition: width 0.3s ease;
}

/* Results */
.results-screen {
  animation: fadeIn 0.5s ease;
}

.results-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
}

.results-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.results-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #FFD700;
}

.results-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--light-text);
}

.final-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1.5rem;
}

.score-circle {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.score-circle.excellent {
  background-color: rgba(76, 175, 80, 0.2);
  color: #4CAF50;
  border: 3px solid #4CAF50;
}

.score-circle.good {
  background-color: rgba(255, 152, 0, 0.2);
  color: #FF9800;
  border: 3px solid #FF9800;
}

.score-circle.average {
  background-color: rgba(255, 193, 7, 0.2);
  color: #FFC107;
  border: 3px solid #FFC107;
}

.score-circle.poor {
  background-color: rgba(244, 67, 54, 0.2);
  color: #F44336;
  border: 3px solid #F44336;
}

.score-label {
  font-size: 1rem;
  color: var(--dim-text);
}

.results-message {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.results-message p {
  line-height: 1.6;
  color: var(--dim-text);
}

.key-learnings {
  margin-bottom: 1.5rem;
}

.key-learnings h3 {
  font-size: 1.2rem;
  margin-bottom: 1rem;
  color: var(--primary-color);
}

.key-learnings ul {
  list-style-type: disc;
  padding-left: 1.5rem;
  color: var(--dim-text);
}

.key-learnings li {
  margin-bottom: 0.5rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

.retry-button, .home-button {
  flex: 1;
  padding: 0.8rem;
  border: none;
  border-radius: var(--border-radius);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.retry-button {
  background-color: var(--primary-color);
  color: white;
}

.retry-button:hover {
  background-color: #4a56c9;
}

.home-button {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--light-text);
}

.home-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (max-width: 600px) {
  .action-buttons {
    flex-direction: column;
  }

  .scene-title {
    font-size: 1.3rem;
  }
  
  .scene-text {
    font-size: 0.95rem;
  }
}

@media (max-width: 400px) {
  .scene-title {
    font-size: 1.3rem;
  }
  
  .scene-text {
    font-size: 0.95rem;
  }
}
</style> 