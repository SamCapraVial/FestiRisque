<template>
  <div class="memory-container">
    <div class="header-card">
      <h1 class="page-title">Memory RDR</h1>
      <p class="page-subtitle">Retrouvez les paires de symboles pour découvrir des faits intéressants</p>
    </div>

    <div v-if="!gameStarted && !gameFinished" class="start-screen">
      <p class="intro-text">Testez votre mémoire tout en découvrant des faits intéressants sur les substances et la réduction des risques. Retrouvez les paires de symboles identiques pour déverrouiller des informations exclusives.</p>
      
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
          </button>
        </div>
      </div>
      
      <button class="start-button" @click="startGame" :disabled="!selectedDifficulty">
        Commencer le jeu
      </button>
    </div>

    <div v-if="gameStarted && !gameFinished" class="game-content">
      <div class="game-stats">
        <div class="moves">
          <span class="stat-label">Coups :</span>
          <span class="stat-value">{{ moves }}</span>
        </div>
        <div class="pairs">
          <span class="stat-label">Paires trouvées :</span>
          <span class="stat-value">{{ matchedPairs }} / {{ totalPairs }}</span>
        </div>
      </div>
      
      <div class="memory-grid" :class="'grid-' + cardCount">
        <div 
          v-for="(card, index) in cards" 
          :key="index"
          :class="['memory-card', 
                  card.flipped ? 'flipped' : '', 
                  card.matched ? 'matched' : '']"
          @click="flipCard(index)"
        >
          <div class="card-inner">
            <div class="card-front">
              <div class="card-icon">❓</div>
            </div>
            <div class="card-back">
              <div class="card-content">
                <div class="card-symbol">{{ card.symbol }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="info-panel" v-if="lastMatchedPair">
        <div class="info-header">
          <div class="info-icon">💡</div>
          <div class="info-title">Le saviez-vous ?</div>
        </div>
        <div class="info-content">
          <p class="info-fact">{{ lastMatchedPair.fact }}</p>
          <p class="info-prevention" v-if="lastMatchedPair.prevention">
            <strong>Conseil de réduction des risques :</strong> {{ lastMatchedPair.prevention }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="gameFinished" class="results-screen">
      <div class="results-card">
        <div class="results-header">
          <div class="results-icon">🎉</div>
          <h2 class="results-title">Félicitations !</h2>
        </div>
        
        <div class="score-display">
          <div class="moves-count">
            <span class="moves-number">{{ moves }}</span>
            <span class="moves-label">coups</span>
          </div>
          <div class="time-count" v-if="gameTime">
            <span class="time-number">{{ formatTime(gameTime) }}</span>
            <span class="time-label">temps</span>
          </div>
        </div>
        
        <div class="performance-message">
          <p>{{ getPerformanceMessage() }}</p>
        </div>
        
        <div class="action-buttons">
          <button class="retry-button" @click="resetGame">Rejouer</button>
          <button class="change-button" @click="changeLevel">Changer de niveau</button>
          <button class="home-button" @click="goToHome">Retour aux mini-jeux</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MemoryRDR',
  data() {
    return {
      gameStarted: false,
      gameFinished: false,
      selectedDifficulty: null,
      cards: [],
      cardCount: 0,
      flippedCards: [],
      matchedPairs: 0,
      totalPairs: 0,
      moves: 0,
      canFlip: true,
      lastMatchedPair: null,
      gameTime: 0,
      timer: null,
      usedFactIndices: [],
      difficultyLevels: [
        { id: 'facile', name: 'Facile', icon: '😊', cards: 8 },
        { id: 'moyen', name: 'Moyen', icon: '🤔', cards: 12 },
        { id: 'difficile', name: 'Difficile', icon: '😰', cards: 16 }
      ],
      symbolPairs: [
        {
          symbol: "🍄",
          fact: "Les champignons hallucinogènes contiennent de la psilocybine, un composé dont les recherches récentes suggèrent des effets thérapeutiques potentiels contre la dépression et les troubles de stress post-traumatique.",
          prevention: "Si vous consommez des champignons, commencez par une faible dose, surtout pour une première expérience, et assurez-vous d'être dans un environnement sécuritaire avec des personnes de confiance."
        },
        {
          symbol: "🌿",
          fact: "Le cannabis est utilisé comme médicament depuis au moins 5000 ans. La plus ancienne trace documentée date de 2800 av. J.-C. en Chine, où il était utilisé pour traiter la goutte, les rhumatismes et le paludisme.",
          prevention: "Privilégiez des modes de consommation moins nocifs que la combustion (vaporisation, ingestion) et évitez d'associer le cannabis à l'alcool qui peut intensifier ses effets de manière imprévisible."
        },
        {
          symbol: "💊",
          fact: "Le LSD a été découvert par accident en 1938 par Albert Hofmann, qui a ressenti ses effets après une absorption involontaire lors de ses recherches sur les dérivés de l'ergot de seigle.",
          prevention: "La pureté et le dosage du LSD sont très variables. Utilisez des services de drug checking quand disponibles et évitez de consommer seul ou dans un environnement inconnu ou stressant."
        },
        {
          symbol: "🧠",
          fact: "Dans les années 60, le LSD est devenu un élément clé de la culture hippie, en grande partie grâce à Timothy Leary, professeur de Harvard avec son slogan : 'Allumez-vous, connectez-vous et décrochez !'",
          prevention: "Les psychédéliques peuvent déclencher ou exacerber des troubles psychiatriques chez les personnes prédisposées. Évitez leur usage si vous avez des antécédents personnels ou familiaux de psychose."
        },
        {
          symbol: "💉",
          fact: "L'approche de réduction des risques est née dans les années 80 en réponse à l'épidémie de VIH parmi les usagers de drogues injectables, promouvant la distribution de seringues stériles pour limiter la transmission.",
          prevention: "Si vous vous injectez des substances, utilisez toujours du matériel stérile à usage unique, ne partagez jamais votre matériel et alternez les points d'injection pour préserver votre capital veineux."
        },
        {
          symbol: "🍹",
          fact: "L'alcool est la substance psychoactive la plus consommée au monde. Bien que légal dans la plupart des pays, il est associé à plus de 200 problèmes de santé et cause environ 3 millions de décès par an selon l'OMS.",
          prevention: "Buvez lentement, alternez avec des boissons non-alcoolisées, mangez avant de consommer et évitez de mélanger l'alcool avec d'autres substances, particulièrement les dépresseurs comme les benzodiazépines."
        },
        {
          symbol: "🤯",
          fact: "La MDMA (ecstasy) a d'abord été brevetée par Merck en 1914 comme médicament pour contrôler les saignements. Ses effets psychoactifs n'ont été découverts que plus tard, et elle est maintenant étudiée pour traiter les TSPT.",
          prevention: "Testez votre MDMA avant consommation, hydratez-vous régulièrement (mais sans excès), prenez des pauses en dansant et attendez au moins 6 semaines entre les prises pour limiter la neurotoxicité."
        },
        {
          symbol: "🧪",
          fact: "Les premiers tests de substances en milieu festif ont débuté dans les années 90. Aujourd'hui, de nombreux festivals dans le monde proposent des services d'analyse pour aider les usagers à éviter les produits dangereux.",
          prevention: "Même testée, une substance peut présenter des risques. Commencez toujours par une petite dose pour évaluer votre sensibilité personnelle, surtout avec une nouvelle substance ou un nouveau lot."
        },
        {
          symbol: "💤",
          fact: "La kétamine, anesthésique développé dans les années 60, est maintenant utilisée en thérapie contre la dépression résistante, avec des effets rapides là où les antidépresseurs traditionnels peuvent prendre des semaines.",
          prevention: "La kétamine peut causer des lésions à la vessie lors d'usage régulier. Évitez la consommation chronique, restez bien hydraté et ne la mélangez pas avec d'autres dépresseurs (alcool, opioïdes, GHB)."
        },
        {
          symbol: "🔬",
          fact: "Le CBD, cannabinoïde non-psychoactif du cannabis, est étudié pour ses effets anti-inflammatoires, anxiolytiques et antiépileptiques, sans l'effet intoxicant associé au THC.",
          prevention: "Le CBD peut interagir avec certains médicaments en affectant leur métabolisme hépatique. Consultez un professionnel de santé avant de l'utiliser si vous prenez des médicaments sur ordonnance."
        },
        {
          symbol: "🌵",
          fact: "Le peyotl, cactus contenant de la mescaline, est utilisé depuis plus de 5700 ans par les peuples autochtones d'Amérique dans des cérémonies religieuses, comme en témoignent des découvertes archéologiques au Texas.",
          prevention: "Les effets des psychédéliques comme la mescaline peuvent durer très longtemps (8-12h). Prévoyez suffisamment de temps, un environnement sécuritaire et une personne sobre pour vous accompagner."
        },
        {
          symbol: "🍵",
          fact: "L'ayahuasca, breuvage traditionnel amazonien, combine des plantes contenant de la DMT et des inhibiteurs de MAO. Ses effets hallucinogènes sont utilisés à des fins spirituelles et thérapeutiques depuis des millénaires.",
          prevention: "L'ayahuasca peut provoquer des interactions dangereuses avec de nombreux médicaments et aliments. Évitez sa consommation si vous prenez des antidépresseurs et respectez un régime strict avant la prise."
        },
        {
          symbol: "💨",
          fact: "La première cigarette électronique moderne a été inventée en 2003 par Hon Lik, un pharmacien chinois qui cherchait une alternative après que son père soit décédé d'un cancer du poumon lié au tabagisme.",
          prevention: "Bien que moins nocive que la cigarette traditionnelle, la cigarette électronique n'est pas sans risques. Évitez les e-liquides du marché noir et préférez des produits réglementés dont la composition est connue."
        },
        {
          symbol: "🧘",
          fact: "Des études récentes montrent que les substances psychédéliques comme la psilocybine peuvent augmenter la 'neuroplasticité', aidant le cerveau à former de nouvelles connexions et à surmonter des schémas négatifs.",
          prevention: "L'état d'esprit (set) et l'environnement (setting) sont cruciaux pour les expériences psychédéliques. Évitez de consommer dans des périodes de stress ou d'instabilité émotionnelle."
        },
        {
          symbol: "🌊",
          fact: "Le protoxyde d'azote, ou 'gaz hilarant', a été découvert en 1772. Utilisé pour ses propriétés anesthésiques en médecine, il est aussi connu pour ses effets euphorisants et les risques de carence en vitamine B12.",
          prevention: "L'usage régulier de protoxyde d'azote peut causer des neuropathies graves. Limitez votre consommation, ne consommez jamais debout, et supplémentez en vitamine B12 si vous en consommez régulièrement."
        },
        {
          symbol: "💓",
          fact: "L'ibogaïne, dérivée d'une plante africaine, est explorée comme traitement des addictions, avec certaines études suggérant qu'elle peut réduire les symptômes de sevrage des opioïdes après une seule dose.",
          prevention: "L'ibogaïne peut être cardiotoxique et provoquer des arythmies fatales. Ne l'utilisez jamais sans supervision médicale et après un bilan cardiaque complet, surtout si vous avez des problèmes cardiaques."
        },
        {
          symbol: "🔥",
          fact: "Le café est la drogue psychoactive la plus consommée au monde. Une tasse contient entre 80 et 120 mg de caféine, substance qui bloque les récepteurs d'adénosine dans le cerveau, créant un effet stimulant.",
          prevention: "Limitez votre consommation de caféine après midi pour éviter les troubles du sommeil. Si vous ressentez anxiété, tremblements ou palpitations, réduisez progressivement votre consommation quotidienne."
        },
        {
          symbol: "🧟",
          fact: "L'opium est l'une des plus anciennes drogues connues, utilisée depuis au moins 6000 ans. Son nom vient du grec 'opos' qui signifie 'jus', car il est fabriqué à partir du jus séché des capsules de pavot.",
          prevention: "Les opioïdes peuvent causer une dépression respiratoire mortelle. Ne consommez jamais seul, commencez par une très petite dose, et ayez de la naloxone à disposition en cas de surdose."
        },
        {
          symbol: "🧬",
          fact: "La tolérance croisée est un phénomène où la consommation d'une substance peut créer une tolérance à une autre substance de la même classe, comme entre différents opioïdes ou entre différents psychédéliques.",
          prevention: "La tolérance diminue après abstinence, mais votre sensibilité peut rester altérée. Si vous reprenez après une pause, réduisez significativement votre dose pour éviter une surdose accidentelle."
        },
        {
          symbol: "🧙",
          fact: "Les sorcières médiévales utilisaient un 'onguent de vol' contenant des plantes comme la belladone et la mandragore, dont les alcaloïdes pouvaient être absorbés par la peau et créer des hallucinations de vol.",
          prevention: "Les plantes contenant des alcaloïdes tropaniques comme la belladone sont extrêmement toxiques. Leur ingestion peut être mortelle et leurs effets imprévisibles, contrairement aux psychédéliques classiques."
        },
        {
          symbol: "💊",
          fact: "De nombreux comprimés vendus comme MDMA contiennent en réalité d'autres substances potentiellement plus dangereuses comme des cathinones de synthèse ou des NBOMe, avec des effets et risques différents.",
          prevention: "Utilisez toujours des kits de test colorimétriques avant consommation, et idéalement des services d'analyse plus précis (drug checking). Ne consommez jamais une substance dont vous ignorez la composition."
        },
        {
          symbol: "🧪",
          fact: "Le fentanyl, opioïde synthétique 50-100 fois plus puissant que la morphine, contamine désormais de nombreuses drogues illicites, entraînant des surdoses mortelles chez des personnes qui ne consomment pas d'opioïdes.",
          prevention: "Testez toujours vos substances pour la présence de fentanyl avec des bandelettes spécifiques, facilement disponibles. Même une quantité infime peut être mortelle pour une personne sans tolérance aux opioïdes."
        },
        {
          symbol: "🌡️",
          fact: "La MDMA peut provoquer une hyperthermie (température corporelle excessive) particulièrement en milieu festif, pouvant entraîner des complications graves comme insuffisance rénale, coagulation intravasculaire ou mort.",
          prevention: "Évitez de danser sans pause, hydratez-vous régulièrement (mais pas excessivement), portez des vêtements légers et faites des pauses dans des espaces plus frais comme les chill-out."
        },
        {
          symbol: "💧",
          fact: "Une hydratation excessive sous MDMA peut entraîner une hyponatrémie (dilution du sodium sanguin), condition potentiellement mortelle plus fréquente chez les femmes, avec des symptômes similaires à une forte intoxication.",
          prevention: "Ne buvez pas plus de 500ml d'eau par heure sous MDMA. Privilégiez des boissons isotoniques contenant des électrolytes ou ajoutez une pincée de sel dans votre eau pour maintenir l'équilibre électrolytique."
        },
        {
          symbol: "💭",
          fact: "Le cannabis à forte teneur en THC et faible en CBD peut augmenter les risques d'anxiété, de paranoïa et potentiellement déclencher des épisodes psychotiques chez les personnes prédisposées.",
          prevention: "Privilégiez si possible des variétés avec un ratio THC/CBD plus équilibré. Si vous ressentez anxiété ou paranoïa, arrêtez la consommation, respirez profondément et rappelez-vous que ces effets sont temporaires."
        },
        {
          symbol: "⏰",
          fact: "Le GHB/GBL a une courbe dose-réponse très abrupte - quelques gouttes de trop peuvent faire passer d'un état euphorique à une perte de conscience et potentiellement un arrêt respiratoire.",
          prevention: "Utilisez toujours une seringue de dosage précis (sans aiguille), notez l'heure de chaque prise, ne redosez jamais avant 2h, et ne mélangez jamais avec l'alcool ou d'autres dépresseurs."
        }
      ]
    };
  },
  methods: {
    selectDifficulty(difficultyId) {
      this.selectedDifficulty = difficultyId;
    },
    startGame() {
      this.gameStarted = true;
      const level = this.difficultyLevels.find(l => l.id === this.selectedDifficulty);
      this.cardCount = level.cards;
      this.totalPairs = this.cardCount / 2;
      
      // Sélectionner les paires de symboles selon le niveau
      let availableIndices = [];
      for (let i = 0; i < this.symbolPairs.length; i++) {
        // Si on a déjà utilisé tous les faits, on réinitialise la liste
        if (this.usedFactIndices.length >= this.symbolPairs.length - this.totalPairs) {
          this.usedFactIndices = [];
        }
        // N'ajouter que les indices qui n'ont pas été utilisés récemment
        if (!this.usedFactIndices.includes(i)) {
          availableIndices.push(i);
        }
      }
      
      // Mélanger les indices disponibles
      availableIndices = availableIndices.sort(() => 0.5 - Math.random());
      
      // Prendre le nombre de paires nécessaires
      const selectedIndices = availableIndices.slice(0, this.totalPairs);
      
      // Marquer ces indices comme utilisés
      this.usedFactIndices = [...this.usedFactIndices, ...selectedIndices];
      
      // Créer les paires à partir des indices sélectionnés
      const selectedPairs = selectedIndices.map(index => this.symbolPairs[index]);
      
      // Créer les cartes à partir des paires sélectionnées
      let cardsArray = [];
      selectedPairs.forEach((pair, index) => {
        // Ajouter chaque symbole deux fois pour former une paire
        for (let i = 0; i < 2; i++) {
        cardsArray.push({
            symbol: pair.symbol,
            pairId: index,
            factIndex: selectedIndices[index],
          flipped: false,
          matched: false
        });
        }
      });
      
      // Mélanger les cartes
      this.cards = cardsArray.sort(() => 0.5 - Math.random());
      
      // Prévisualisation des cartes pendant 5 secondes
      this.canFlip = false; // Désactiver le retournement pendant la prévisualisation
      this.cards.forEach(card => {
        card.flipped = true;
      });
      
      setTimeout(() => {
        this.cards.forEach(card => {
          card.flipped = false;
        });
        this.canFlip = true; // Réactiver le retournement
      
      // Démarrer le chronomètre
      this.gameTime = 0;
      this.timer = setInterval(() => {
        this.gameTime++;
      }, 1000);
      }, 5000); // 5 secondes de prévisualisation
    },
    flipCard(index) {
      // Si la carte est déjà retournée, déjà appariée ou si on ne peut pas retourner
      if (this.cards[index].flipped || this.cards[index].matched || !this.canFlip) return;
      
      // Si on a déjà retourné 2 cartes, on ne peut pas en retourner une autre
      if (this.flippedCards.length === 2) return;
      
      // Retourner la carte
      this.cards[index].flipped = true;
      this.flippedCards.push(index);
      
      // Si on a retourné 2 cartes
      if (this.flippedCards.length === 2) {
        this.moves++;
        const card1 = this.cards[this.flippedCards[0]];
        const card2 = this.cards[this.flippedCards[1]];
        
        // Vérifier si les deux cartes forment une paire
        if (card1.pairId === card2.pairId) {
          // Paire trouvée
          card1.matched = true;
          card2.matched = true;
          this.matchedPairs++;
          
          // Stocker le fait associé à la paire trouvée
          const factIndex = card1.factIndex;
          const pairInfo = this.symbolPairs[factIndex];
          this.lastMatchedPair = {
            fact: pairInfo.fact,
            prevention: pairInfo.prevention
          };
          
          // Réinitialiser les cartes retournées
          this.flippedCards = [];
          
          // Vérifier si la partie est terminée
          if (this.matchedPairs === this.totalPairs) {
            clearInterval(this.timer);
            setTimeout(() => {
              this.gameFinished = true;
            }, 1500);
          }
        } else {
          // Pas une paire, retourner les cartes face cachée après un délai
          this.canFlip = false;
          setTimeout(() => {
            card1.flipped = false;
            card2.flipped = false;
            this.flippedCards = [];
            this.canFlip = true;
          }, 2500); // 2.5 secondes pour avoir le temps de voir
        }
      }
    },
    resetGame() {
      this.cards = [];
      this.flippedCards = [];
      this.matchedPairs = 0;
      this.moves = 0;
      this.lastMatchedPair = null;
      this.gameFinished = false;
      if (this.timer) clearInterval(this.timer);
      this.startGame();
    },
    changeLevel() {
      this.gameStarted = false;
      this.gameFinished = false;
      this.selectedDifficulty = null;
      this.cards = [];
      this.flippedCards = [];
      this.matchedPairs = 0;
      this.moves = 0;
      this.lastMatchedPair = null;
      if (this.timer) clearInterval(this.timer);
    },
    goToHome() {
      if (this.timer) clearInterval(this.timer);
      this.$router.push('/mini-jeux');
    },
    formatTime(seconds) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    },
    getPerformanceMessage() {
      const perfectMoves = this.totalPairs * 2; // Le minimum de coups possible
      
      if (this.moves <= perfectMoves) {
        return "Mémoire parfaite ! Tu as trouvé toutes les paires avec le minimum de coups possible. N'oublie pas d'appliquer ces conseils de réduction des risques dans la vie réelle !";
      } else if (this.moves <= perfectMoves * 1.5) {
        return "Excellente performance ! Tu as une très bonne mémoire et tu as découvert des informations essentielles pour une consommation plus sécuritaire.";
      } else if (this.moves <= perfectMoves * 2) {
        return "Bien joué ! Tu as complété le jeu avec un bon score. N'hésite pas à partager ces conseils de réduction des risques avec ton entourage.";
      } else {
        return "Tu as réussi à compléter le jeu ! Avec un peu de pratique, tu amélioreras ton score. L'important est de retenir ces informations qui peuvent sauver des vies.";
      }
    }
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }
};
</script>

<style scoped>
.memory-container {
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
}

.game-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.stat-label {
  color: var(--dim-text);
  margin-right: 0.5rem;
  font-size: 0.9rem;
}

.stat-value {
  font-weight: 600;
  color: var(--light-text);
}

/* Memory Grid */
.memory-grid {
  display: grid;
  gap: 10px;
  margin-bottom: 1.5rem;
}

.grid-8 {
  grid-template-columns: repeat(4, 1fr);
}

.grid-12 {
  grid-template-columns: repeat(4, 1fr);
}

.grid-16 {
  grid-template-columns: repeat(4, 1fr);
}

.memory-card {
  aspect-ratio: 3/4;
  perspective: 1000px;
  cursor: pointer;
  position: relative;
}

.card-inner {
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.8s;
  position: relative;
  border-radius: var(--border-radius);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.memory-card.flipped .card-inner {
  transform: rotateY(180deg);
}

.card-front, .card-back {
  width: 100%;
  height: 100%;
  position: absolute;
  backface-visibility: hidden;
  border-radius: var(--border-radius);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
}

.card-front {
  background-color: var(--primary-color);
}

.card-back {
  background-color: var(--card-bg);
  transform: rotateY(180deg);
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.memory-card.matched .card-back {
  background-color: rgba(76, 175, 80, 0.2);
  border-color: #4CAF50;
}

.card-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.card-symbol {
  font-size: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
}

.card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  height: 100%;
  width: 100%;
}

.card-text {
  font-size: 0.85rem;
  line-height: 1.4;
  color: var(--light-text);
  font-weight: 500;
  max-height: 80%;
  overflow-y: auto;
}

.card-type-situation .card-back {
  border-left: 3px solid #FF9800;
}

.card-type-practice .card-back {
  border-left: 3px solid #42A5F5;
}

/* Info Panel */
.info-panel {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1.2rem;
  margin-top: 1.5rem;
  border-left: 3px solid #4CAF50;
  animation: fadeIn 0.5s ease;
}

.info-header {
  display: flex;
  align-items: center;
  margin-bottom: 0.8rem;
}

.info-icon {
  font-size: 1.5rem;
  margin-right: 0.8rem;
  color: #4CAF50;
}

.info-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #4CAF50;
}

.info-content p {
  margin-bottom: 0.5rem;
  line-height: 1.5;
  color: var(--light-text);
}

.info-fact {
  font-size: 1rem;
  color: var(--light-text);
  line-height: 1.6;
  padding: 0.5rem;
  border-radius: var(--border-radius);
  background-color: rgba(255, 255, 255, 0.03);
}

.info-prevention {
  font-size: 0.9rem;
  color: var(--light-text);
  line-height: 1.6;
  padding: 0.5rem;
  border-radius: var(--border-radius);
  background-color: rgba(255, 255, 255, 0.05);
  border-left: 3px solid #FF9800;
  margin-top: 0.8rem;
}

.info-explanation {
  font-size: 0.9rem;
  color: var(--dim-text);
  font-style: italic;
  margin-top: 0.5rem;
}

/* Results */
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

.score-display {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 2rem;
}

.moves-count, .time-count {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.moves-number, .time-number {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
}

.moves-label, .time-label {
  font-size: 0.9rem;
  color: var(--dim-text);
}

.performance-message {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.performance-message p {
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--dim-text);
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.retry-button, .change-button, .home-button {
  flex: 1;
  padding: 0.8rem;
  border: none;
  border-radius: var(--border-radius);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  min-width: 120px;
}

.retry-button {
  background-color: var(--primary-color);
  color: white;
}

.retry-button:hover {
  background-color: #4a56c9;
}

.change-button {
  background-color: var(--secondary-color);
  color: white;
}

.change-button:hover {
  background-color: #637ce0;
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
  .difficulty-buttons {
    flex-direction: column;
  }
  
  .grid-8, .grid-12, .grid-16 {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .action-buttons {
    flex-direction: column;
  }
}
</style> 