<template>
  <div class="pendu-container">
    <div class="header-card">
      <h1 class="page-title">Jeu du Pendu</h1>
      <p class="page-subtitle">Testez vos connaissances sur la réduction des risques</p>
    </div>

    <div v-if="!gameStarted && !gameFinished" class="start-screen">
      <p class="intro-text">Découvrez les termes importants de la réduction des risques en jouant au Pendu. Devinez le mot en proposant des lettres, mais attention à ne pas épuiser vos chances !</p>
      <div class="difficulty-selector">
        <h3>Choisissez le niveau :</h3>
        <div class="difficulty-buttons">
          <button 
            v-for="level in difficultyLevels" 
            :key="level.id"
            @click="selectDifficulty(level.id)"
            :class="['difficulty-button', selectedDifficulty === level.id ? 'selected' : '']"
          >
            <div class="difficulty-icon">{{ level.icon }}</div>
            <div class="difficulty-name">{{ level.name }}</div>
            <div class="difficulty-description">{{ level.description }}</div>
          </button>
        </div>
      </div>
      <button class="start-button" @click="startGame" :disabled="!selectedDifficulty">
        Commencer le jeu
      </button>
    </div>

    <div v-if="gameStarted && !gameFinished" class="game-content">
      <div class="game-stats">
        <div class="attempts-left">
          <span class="stat-label">Essais restants :</span>
          <span class="stat-value">{{ attemptsLeft }}</span>
        </div>
        <div class="score">
          <span class="stat-label">Score :</span>
          <span class="stat-value">{{ score }}</span>
        </div>
      </div>

      <div class="pendu-display">
        <div class="pendu-drawing">
          <svg width="200" height="200" viewBox="0 0 200 200">
            <!-- Potence -->
            <line x1="40" y1="180" x2="160" y2="180" stroke="#fff" stroke-width="4" />
            <line x1="60" y1="180" x2="60" y2="20" stroke="#fff" stroke-width="4" v-if="stageReached >= 1" />
            <line x1="60" y1="20" x2="120" y2="20" stroke="#fff" stroke-width="4" v-if="stageReached >= 2" />
            <line x1="120" y1="20" x2="120" y2="40" stroke="#fff" stroke-width="4" v-if="stageReached >= 3" />
            
            <!-- Personnage -->
            <circle cx="120" cy="60" r="20" stroke="#fff" fill="transparent" stroke-width="4" v-if="stageReached >= 4" />
            <line x1="120" y1="80" x2="120" y2="130" stroke="#fff" stroke-width="4" v-if="stageReached >= 5" />
            <line x1="120" y1="90" x2="100" y2="110" stroke="#fff" stroke-width="4" v-if="stageReached >= 6" />
            <line x1="120" y1="90" x2="140" y2="110" stroke="#fff" stroke-width="4" v-if="stageReached >= 7" />
            <line x1="120" y1="130" x2="100" y2="160" stroke="#fff" stroke-width="4" v-if="stageReached >= 8" />
            <line x1="120" y1="130" x2="140" y2="160" stroke="#fff" stroke-width="4" v-if="stageReached >= 9" />
          </svg>
        </div>
      </div>

      <div class="word-display">
        <div v-for="(letter, index) in wordToGuess" :key="index" class="letter-slot">
          <span v-if="guessedLetters.includes(letter) || gameFinished" 
            :class="{'hint-letter': (selectedDifficulty === 'facile' && (index === 0 || index === wordToGuess.length - 1)) || 
                                    (selectedDifficulty === 'moyen' && index === 0)}">
            {{ letter }}
          </span>
          <span v-else>_</span>
        </div>
      </div>

      <div class="hint-section">
        <div class="basic-hint-text">
          <strong>Question :</strong> {{ currentWord.question }}
        </div>
        <button class="hint-button" @click="showHint" v-if="!hintShown && attemptsLeft > 2">
          Indice supplémentaire <span class="hint-cost">(-2 essais)</span>
        </button>
        <div class="hint-text" v-if="hintShown">
          <strong>Indice supplémentaire :</strong> {{ currentWord.hint }}
        </div>
      </div>

      <div class="keyboard">
        <button 
          v-for="letter in alphabet" 
          :key="letter"
          @click="guessLetter(letter)"
          :class="['key-button', 
                  guessedLetters.includes(letter) ? 'used' : '',
                  correctLetters.includes(letter) ? 'correct' : '',
                  incorrectLetters.includes(letter) ? 'incorrect' : '']"
          :disabled="guessedLetters.includes(letter) || gameFinished"
        >
          {{ letter }}
        </button>
      </div>

      <div v-if="gameFinished" class="result-popup">
        <div class="result-message" :class="gameWon ? 'won' : 'lost'">
          {{ gameWon ? 'Bravo !' : 'Dommage !' }}
        </div>
        <p>Le mot était : <strong>{{ wordToGuess.join('') }}</strong></p>
        <p>{{ currentWord.definition }}</p>
      </div>
    </div>

    <div v-if="gameFinished" class="results-screen">
      <div class="results-card">
        <div class="results-header">
          <div class="results-icon">{{ gameWon ? '🎉' : '😔' }}</div>
          <h2 class="results-title">{{ gameWon ? 'Victoire !' : 'Partie terminée' }}</h2>
        </div>
        
        <div class="word-reveal">
          <p>Le mot était : <strong>{{ wordToGuess.join('') }}</strong></p>
          <p class="word-definition">{{ currentWord.definition }}</p>
        </div>
        
        <div class="game-summary">
          <p>Vous avez {{ gameWon ? 'trouvé' : 'manqué' }} le mot avec {{ maxAttempts - attemptsLeft }} erreurs.</p>
          <p>Score total : <strong>{{ score }}</strong></p>
        </div>
        
        <div class="action-buttons">
          <button class="next-word-button" @click="nextWord" v-if="remainingWords.length > 0">
            Mot suivant
          </button>
          <button class="retry-button" @click="resetGame">Recommencer</button>
          <button class="home-button" @click="goToHome">Accueil</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      gameStarted: false,
      gameFinished: false,
      selectedDifficulty: null,
      wordToGuess: [],
      guessedLetters: [],
      correctLetters: [],
      incorrectLetters: [],
      attemptsLeft: 9,
      maxAttempts: 9,
      stageReached: 0,
      score: 0,
      currentWord: null,
      remainingWords: [],
      hintShown: false,
      alphabet: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'],
      difficultyLevels: [
        { id: 'facile', name: 'Facile', icon: '😊', 
          description: 'Première et dernière lettres révélées' },
        { id: 'moyen', name: 'Moyen', icon: '🤔', 
          description: 'Première lettre révélée' },
        { id: 'difficile', name: 'Difficile', icon: '😰', 
          description: 'Aucune lettre révélée' }
      ],
      words: {
        facile: [
          { 
            word: 'DOSAGE', 
            question: 'Comment appelle-t-on la mesure précise de la quantité d\'une substance à consommer ?',
            hint: 'C\'est essentiel pour éviter les surdoses', 
            definition: 'Le dosage est la mesure précise de la quantité de substance à consommer, essentielle pour réduire les risques de surdose.'
          },
          { 
            word: 'TEST', 
            question: 'Que devrait-on faire avant de consommer une substance pour connaître sa composition ?',
            hint: 'Permet de vérifier la présence de produits dangereux', 
            definition: 'Analyser une substance avant consommation permet de vérifier sa composition et d\'éviter des produits adultérés ou inattendus.'
          },
          { 
            word: 'EAU', 
            question: 'Quel liquide est essentiel à boire régulièrement lors d\'une soirée festive ?',
            hint: 'Prévient la déshydratation', 
            definition: 'Boire régulièrement de l\'eau est une pratique fondamentale de réduction des risques, surtout avec les substances qui déshydratent.'
          },
          { 
            word: 'REPOS', 
            question: 'Que doit-on s\'accorder entre les périodes de consommation ?',
            hint: 'Permet au corps de récupérer', 
            definition: 'Des périodes de repos et d\'abstinence sont indispensables pour permettre au corps et à l\'esprit de récupérer.'
          },
          { 
            word: 'SAMU', 
            question: 'Quel service doit-on appeler en cas d\'urgence médicale liée à une consommation (15) ?',
            hint: 'Service d\'urgence médicale en France', 
            definition: 'Le SAMU (15) est l\'un des services d\'urgence à contacter en cas de situation médicale préoccupante liée à la consommation.'
          },
          { 
            word: 'PAUSE', 
            question: 'Comment appelle-t-on un temps d\'arrêt qu\'il faut prendre entre deux consommations ?',
            hint: 'Évite l\'accumulation des substances', 
            definition: 'Prendre des pauses entre les consommations permet de réduire les risques d\'accumulation et de mieux évaluer les effets.'
          },
          { 
            word: 'RISQUE', 
            question: 'Quel terme désigne un danger potentiel qu\'on cherche à réduire plutôt qu\'à éliminer complètement ?',
            hint: 'La réduction de ce concept est au cœur de l\'approche RDR', 
            definition: 'La notion de risque est centrale dans l\'approche de réduction des risques, visant à minimiser les conséquences négatives plutôt que d\'interdire.'
          },
          { 
            word: 'EFFET', 
            question: 'Comment appelle-t-on les conséquences d\'une substance sur l\'organisme ?',
            hint: 'Peut être à court ou long terme', 
            definition: 'Comprendre les effets attendus d\'une substance permet de repérer les anomalies et réagir en cas d\'effets inattendus.'
          },
          { 
            word: 'VEILLE', 
            question: 'Comment appelle-t-on la surveillance bienveillante qu\'on doit faire entre amis pendant une soirée ?',
            hint: 'Pratique consistant à surveiller ses amis pour leur sécurité', 
            definition: 'Veiller sur ses amis pendant une soirée est une pratique essentielle de réduction des risques en milieu festif.'
          },
          { 
            word: 'ALERTE', 
            question: 'Quel système permet d\'informer rapidement sur des produits dangereux en circulation ?',
            hint: 'Avertissement préventif visant à protéger les consommateurs', 
            definition: 'Le système d\'alerte permet d\'informer rapidement sur des produits particulièrement dangereux en circulation.'
          }
        ],
        moyen: [
          { 
            word: 'TOLERANCE', 
            question: 'Quel phénomène fait qu\'on a besoin de doses plus élevées pour ressentir les mêmes effets ?',
            hint: 'Se développe avec l\'usage régulier d\'une substance', 
            definition: 'Phénomène par lequel le corps s\'adapte à une substance, nécessitant des doses plus élevées pour obtenir les mêmes effets, ce qui augmente les risques.'
          },
          { 
            word: 'SERINGUE', 
            question: 'Quel matériel d\'injection doit absolument être stérile et à usage unique ?',
            hint: 'Utilisée pour l\'injection intraveineuse', 
            definition: 'Utiliser du matériel d\'injection stérile et à usage unique est fondamental pour prévenir la transmission de maladies infectieuses.'
          },
          { 
            word: 'NALOXONE', 
            question: 'Quel médicament peut bloquer temporairement les effets d\'une surdose d\'opioïdes ?',
            hint: 'Antagoniste des récepteurs opioïdes disponible en spray nasal', 
            definition: 'Médicament capable de contrer temporairement les effets d\'une surdose d\'opioïdes et de sauver des vies en attendant les secours.'
          },
          { 
            word: 'COMEDOWN', 
            question: 'Comment appelle-t-on la période difficile après les effets d\'une substance ?',
            hint: 'Phase de redescente souvent accompagnée de fatigue et d\'humeur négative', 
            definition: 'Phase de redescente après la consommation, pouvant s\'accompagner de fatigue, dépression et irritabilité. Importante à anticiper et gérer.'
          },
          { 
            word: 'POLYCONSOMMATION', 
            question: 'Comment appelle-t-on le fait de consommer plusieurs substances en même temps ?',
            hint: 'Pratique qui multiplie les risques d\'interactions dangereuses', 
            definition: 'Consommation simultanée de plusieurs substances, pratique qui augmente significativement les risques d\'interactions dangereuses.'
          },
          { 
            word: 'CHILL OUT', 
            question: 'Comment appelle-t-on l\'espace calme dans un lieu festif permettant de se reposer ?',
            hint: 'Zone de détente dans un festival ou une soirée', 
            definition: 'Espace calme dans un lieu festif permettant de se reposer, s\'hydrater et réduire l\'intensité des effets des substances.'
          },
          { 
            word: 'FLASHBACK', 
            question: 'Comment appelle-t-on la réapparition spontanée des effets d\'un psychédélique longtemps après la prise ?',
            hint: 'Reviviscence inattendue d\'expérience psychédélique', 
            definition: 'Réapparition spontanée des effets d\'une substance psychédélique longtemps après la consommation, parfois déclenchée par le stress.'
          },
          { 
            word: 'ABSTINENCE', 
            question: 'Comment appelle-t-on une période volontaire sans consommation ?',
            hint: 'Permet au corps de récupérer et de réduire la tolérance', 
            definition: 'Période sans consommation permettant à l\'organisme de récupérer et de réduire la tolérance aux substances.'
          },
          { 
            word: 'SEVRAGE', 
            question: 'Comment appelle-t-on l\'ensemble des symptômes qui surviennent lors de l\'arrêt d\'une substance ?',
            hint: 'Peut provoquer des symptômes physiques et psychologiques désagréables', 
            definition: 'Ensemble de symptômes physiques et psychologiques survenant lors de l\'arrêt ou la diminution d\'une substance après dépendance.'
          },
          { 
            word: 'OVERDOSE', 
            question: 'Comment appelle-t-on une consommation excessive pouvant être mortelle ?',
            hint: 'Urgence médicale nécessitant une intervention rapide', 
            definition: 'Consommation excessive d\'une substance entraînant des effets potentiellement mortels nécessitant une intervention d\'urgence.'
          }
        ],
        difficile: [
          { 
            word: 'PHARMACOCINETIQUE', 
            question: 'Quelle science étudie le devenir des substances dans l\'organisme (absorption, distribution, métabolisme) ?',
            hint: 'Permet de comprendre comment les substances sont transformées dans le corps', 
            definition: 'Discipline qui étudie le devenir des substances dans l\'organisme (absorption, distribution, métabolisme, élimination).'
          },
          { 
            word: 'ANTAGONISTE', 
            question: 'Comment appelle-t-on une substance qui bloque l\'action d\'une autre sur un récepteur ?',
            hint: 'S\'oppose à l\'effet d\'un agoniste', 
            definition: 'Substance qui se lie à un récepteur sans l\'activer, bloquant ainsi l\'action d\'autres substances sur ce récepteur.'
          },
          { 
            word: 'NEUROTRANSMETTEUR', 
            question: 'Comment appelle-t-on les messagers chimiques du cerveau que les drogues peuvent affecter ?',
            hint: 'Molécules assurant la communication entre neurones', 
            definition: 'Molécule chimique qui transmet les messages entre les neurones, souvent ciblée par les substances psychoactives.'
          },
          { 
            word: 'SEUIL ANALYTIQUE', 
            question: 'Comment appelle-t-on la concentration minimale détectable par un test de dépistage ?',
            hint: 'Limite de détection d\'une analyse', 
            definition: 'Concentration minimale d\'une substance pouvant être détectée par un test, important pour l\'interprétation des résultats d\'analyse.'
          },
          { 
            word: 'BIODISPONIBILITE', 
            question: 'Comment appelle-t-on la proportion d\'une substance qui atteint la circulation sanguine ?',
            hint: 'Varie selon le mode de consommation (injection, inhalation, ingestion)', 
            definition: 'Proportion d\'une substance qui atteint la circulation sanguine après administration, variant selon le mode de consommation.'
          },
          { 
            word: 'NEUROPLASTICITE', 
            question: 'Comment appelle-t-on la capacité du cerveau à se modifier suite à la consommation chronique ?',
            hint: 'Permet au cerveau de s\'adapter aux expériences et aux substances', 
            definition: 'Capacité du cerveau à modifier sa structure en réponse à l\'expérience, incluant la consommation chronique de substances psychoactives.'
          },
          { 
            word: 'POTENTIALISATION', 
            question: 'Comment appelle-t-on le phénomène où deux substances combinées produisent un effet plus fort que la somme des effets individuels ?',
            hint: 'Augmentation synergique des effets par combinaison', 
            definition: 'Phénomène par lequel l\'effet combiné de deux substances est supérieur à la somme de leurs effets individuels.'
          },
          { 
            word: 'CHROMATOGRAPHIE', 
            question: 'Quelle technique d\'analyse permet de séparer les composants d\'un mélange pour identifier une substance ?',
            hint: 'Méthode utilisée en laboratoire pour analyser la composition des drogues', 
            definition: 'Technique d\'analyse permettant de séparer les composants d\'un mélange, utilisée pour identifier la composition des substances.'
          },
          { 
            word: 'BENZODIAZEPINE', 
            question: 'Quelle classe de médicaments anxiolytiques est souvent impliquée dans des interactions dangereuses avec l\'alcool ?',
            hint: 'Incluent des médicaments comme le Valium ou le Xanax', 
            definition: 'Classe de médicaments psychoactifs aux propriétés sédatives, anxiolytiques et hypnotiques, souvent impliqués dans des interactions dangereuses.'
          },
          { 
            word: 'PSYCHONAUTISME', 
            question: 'Comment appelle-t-on la pratique d\'exploration des états modifiés de conscience par les substances psychoactives ?',
            hint: 'Démarche d\'exploration de l\'esprit et de la conscience', 
            definition: 'Pratique consistant à explorer les états modifiés de conscience à l\'aide de substances psychoactives, souvent dans une démarche d\'introspection.'
          }
        ]
      }
    }
  },
  computed: {
    gameWon() {
      return this.wordToGuess.every(letter => this.guessedLetters.includes(letter));
    }
  },
  methods: {
    selectDifficulty(difficultyId) {
      this.selectedDifficulty = difficultyId;
    },
    startGame() {
      this.gameStarted = true;
      this.remainingWords = [...this.words[this.selectedDifficulty]];
      this.setupNewWord();
    },
    setupNewWord() {
      if (this.remainingWords.length === 0) {
        this.resetGame();
        return;
      }
      
      // Sélectionner un mot aléatoire
      const randomIndex = Math.floor(Math.random() * this.remainingWords.length);
      this.currentWord = this.remainingWords.splice(randomIndex, 1)[0];
      this.wordToGuess = this.currentWord.word.split('');
      
      // Réinitialiser l'état du jeu
      this.guessedLetters = [];
      this.correctLetters = [];
      this.incorrectLetters = [];
      this.attemptsLeft = this.maxAttempts;
      this.stageReached = 0;
      this.gameFinished = false;
      this.hintShown = false;
      
      // Révéler des lettres selon le niveau de difficulté
      if (this.selectedDifficulty === 'facile') {
        // Niveau facile : révéler la première et la dernière lettre
        const firstLetter = this.wordToGuess[0];
        const lastLetter = this.wordToGuess[this.wordToGuess.length - 1];
        this.guessedLetters.push(firstLetter, lastLetter);
        this.correctLetters.push(firstLetter, lastLetter);
      } else if (this.selectedDifficulty === 'moyen') {
        // Niveau moyen : révéler seulement la première lettre
        const firstLetter = this.wordToGuess[0];
        this.guessedLetters.push(firstLetter);
        this.correctLetters.push(firstLetter);
      }
      // Niveau difficile : aucune lettre révélée (comportement par défaut)
    },
    guessLetter(letter) {
      if (this.guessedLetters.includes(letter) || this.gameFinished) return;
      
      this.guessedLetters.push(letter);
      
      if (this.wordToGuess.includes(letter)) {
        this.correctLetters.push(letter);
        
        // Vérifier si le joueur a gagné
        if (this.gameWon) {
          this.gameFinished = true;
          this.calculateScore();
        }
      } else {
        this.incorrectLetters.push(letter);
        this.attemptsLeft--;
        this.stageReached++;
        
        // Vérifier si le joueur a perdu
        if (this.attemptsLeft <= 0) {
          this.gameFinished = true;
        }
      }
    },
    showHint() {
      if (!this.hintShown && this.attemptsLeft > 2) {
        this.hintShown = true;
        this.attemptsLeft -= 2;
        this.stageReached += 2;
        
        // Vérifier si la pénalité fait perdre le joueur
        if (this.attemptsLeft <= 0) {
          this.gameFinished = true;
        }
      }
    },
    calculateScore() {
      // Base score
      let newScore = this.selectedDifficulty === 'facile' ? 10 : 
                     this.selectedDifficulty === 'moyen' ? 20 : 30;
      
      // Bonus pour les tentatives restantes
      newScore += this.attemptsLeft * 5;
      
      // Malus si indice utilisé
      if (this.hintShown) {
        newScore -= 10;
      }
      
      this.score += Math.max(newScore, 5); // Score minimum de 5
    },
    nextWord() {
      this.setupNewWord();
    },
    resetGame() {
      this.gameStarted = false;
      this.gameFinished = false;
      this.selectedDifficulty = null;
      this.score = 0;
    },
    goToHome() {
      this.$router.push('/');
    }
  }
};
</script>

<style scoped>
.pendu-container {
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
}

.intro-text {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  color: var(--dim-text);
}

.difficulty-selector {
  margin-bottom: 1.5rem;
}

.difficulty-selector h3 {
  margin-bottom: 1rem;
  font-size: 1.1rem;
  color: var(--light-text);
}

.difficulty-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.difficulty-button {
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  padding: 1rem;
  cursor: pointer;
  flex: 1;
  min-width: 100px;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: var(--dim-text);
}

.difficulty-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

.difficulty-button.selected {
  background-color: rgba(93, 105, 227, 0.2);
  border-color: var(--primary-color);
  color: var(--light-text);
}

.difficulty-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.difficulty-name {
  font-weight: 500;
}

.difficulty-description {
  font-size: 0.8rem;
  color: var(--dim-text);
  text-align: center;
  margin-top: 0.5rem;
}

.start-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 1rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  transition: background-color 0.2s;
}

.start-button:hover {
  background-color: #4a56c9;
}

.start-button:disabled {
  background-color: rgba(93, 105, 227, 0.5);
  cursor: not-allowed;
}

/* Game Content */
.game-content {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
  position: relative;
}

.game-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-label {
  color: var(--dim-text);
  margin-right: 0.5rem;
}

.stat-value {
  font-weight: 600;
  color: var(--light-text);
}

.pendu-display {
  display: flex;
  justify-content: center;
  margin-bottom: 2rem;
}

.word-display {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.letter-slot {
  width: 30px;
  height: 40px;
  border-bottom: 2px solid var(--dim-text);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--light-text);
}

.hint-letter {
  color: var(--accent-color);
  font-weight: 700;
}

.hint-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1.5rem;
  gap: 0.8rem;
}

.basic-hint-text {
  color: var(--light-text);
  text-align: center;
  padding: 0.5rem;
  border-radius: var(--border-radius);
  background-color: rgba(255, 255, 255, 0.05);
  width: 100%;
}

.hint-button {
  background-color: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: var(--border-radius);
  padding: 0.5rem 1rem;
  color: var(--light-text);
  cursor: pointer;
  transition: background-color 0.2s;
}

.hint-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.hint-cost {
  color: var(--accent-color);
  font-size: 0.8rem;
}

.hint-text {
  color: var(--dim-text);
  text-align: center;
  padding: 0.5rem;
  border-radius: var(--border-radius);
  background-color: rgba(255, 255, 255, 0.05);
}

.keyboard {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
  margin-bottom: 1rem;
}

.key-button {
  background-color: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 4px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: var(--light-text);
  cursor: pointer;
  transition: all 0.2s;
}

.key-button:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.2);
}

.key-button.used {
  opacity: 0.5;
  cursor: not-allowed;
}

.key-button.correct {
  background-color: rgba(39, 174, 96, 0.3);
  color: #2ecc71;
}

.key-button.incorrect {
  background-color: rgba(231, 76, 60, 0.3);
  color: #e74c3c;
}

.key-button:disabled {
  cursor: not-allowed;
}

/* Results Screen */
.results-screen {
  margin-top: 1.5rem;
}

.results-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
  animation: fadeIn 0.5s ease;
}

.results-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1.5rem;
}

.results-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.results-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--light-text);
}

.word-reveal {
  text-align: center;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
}

.word-definition {
  margin-top: 0.5rem;
  color: var(--dim-text);
  font-style: italic;
  line-height: 1.5;
}

.game-summary {
  text-align: center;
  margin-bottom: 1.5rem;
  color: var(--dim-text);
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.next-word-button, .retry-button, .home-button {
  flex: 1;
  padding: 0.8rem;
  border: none;
  border-radius: var(--border-radius);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.next-word-button {
  background-color: var(--primary-color);
  color: white;
}

.next-word-button:hover {
  background-color: #4a56c9;
}

.retry-button {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--light-text);
}

.retry-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.home-button {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--dim-text);
}

.home-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--light-text);
}

.result-popup {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.9);
  padding: 2rem;
  border-radius: var(--border-radius);
  text-align: center;
  z-index: 10;
  animation: scaleIn 0.3s ease;
  width: 80%;
  max-width: 350px;
}

.result-message {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.result-message.won {
  color: #2ecc71;
}

.result-message.lost {
  color: #e74c3c;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
  to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}

@media (max-width: 480px) {
  .difficulty-buttons {
    flex-direction: column;
  }
  
  .letter-slot {
    width: 25px;
    height: 35px;
    font-size: 1.2rem;
  }
  
  .key-button {
    width: 35px;
    height: 35px;
    font-size: 0.9rem;
  }
  
  .action-buttons {
    flex-direction: column;
  }
}
</style> 