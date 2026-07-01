<template>
  <div class="quiz-container">
    <div class="header-card">
      <h1 class="page-title">Quiz RDR</h1>
      <p class="page-subtitle">Testez vos connaissances sur la réduction des risques</p>
    </div>

    <div v-if="!quizStarted && !quizFinished" class="start-screen">
      <p class="intro-text">Ce quiz vous permettra de tester vos connaissances sur les pratiques de réduction des risques liées à la consommation de substances.</p>
      <div class="quiz-categories">
        <button 
          v-for="category in categories" 
          :key="category.id"
          @click="selectCategory(category.id)"
          :class="['category-button', selectedCategory === category.id ? 'selected' : '']"
        >
          <div class="category-icon">{{ category.icon }}</div>
          <div class="category-name">{{ category.name }}</div>
        </button>
      </div>
      <button class="start-button" @click="startQuiz" :disabled="!selectedCategory">
        Commencer le quiz
      </button>
    </div>

    <div v-if="quizStarted && !quizFinished" class="quiz-content">
      <div class="progress-bar">
        <div class="progress-text">Question {{ currentQuestionIndex + 1 }}/{{ currentQuestions.length }}</div>
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: `${(currentQuestionIndex / currentQuestions.length) * 100}%` }"></div>
        </div>
      </div>

      <div class="question-card">
        <h2 class="question-text">{{ currentQuestion.question }}</h2>
        
        <div class="options-list">
          <button 
            v-for="(option, index) in currentQuestion.options" 
            :key="index"
            @click="selectAnswer(index)"
            :class="['option-button', selectedOptionIndex === index ? 'selected' : '']"
            :disabled="answerSubmitted"
          >
            {{ option }}
          </button>
        </div>

        <div v-if="answerSubmitted" class="feedback" :class="{'correct': isCorrect, 'incorrect': !isCorrect}">
          <div class="feedback-icon">{{ isCorrect ? '✓' : '✗' }}</div>
          <div class="feedback-text">
            <p class="feedback-result">{{ isCorrect ? 'Correct!' : 'Incorrect' }}</p>
            <p class="feedback-explanation">{{ currentQuestion.explanation }}</p>
          </div>
        </div>

        <button 
          v-if="!answerSubmitted" 
          class="submit-button" 
          @click="submitAnswer"
          :disabled="selectedOptionIndex === null"
        >
          Valider
        </button>
        
        <button 
          v-else 
          class="next-button" 
          @click="nextQuestion"
        >
          {{ isLastQuestion ? 'Voir les résultats' : 'Question suivante' }}
        </button>
      </div>
    </div>

    <div v-if="quizFinished" class="results-screen">
      <div class="results-card">
        <div class="results-header">
          <div class="results-icon">🏆</div>
          <h2 class="results-title">Résultats du Quiz</h2>
        </div>
        
        <div class="score-display">
          <div class="score-circle" :class="getScoreClass()">
            {{ score }}/{{ currentQuestions.length }}
          </div>
          <p class="score-text">{{ getScoreMessage() }}</p>
        </div>
        
        <div class="results-summary">
          <p>Vous avez répondu correctement à <strong>{{ score }}</strong> questions sur <strong>{{ currentQuestions.length }}</strong>.</p>
          <p>{{ getScoreComment() }}</p>
        </div>
        
        <div class="action-buttons">
          <button class="retry-button" @click="resetQuiz">Recommencer</button>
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
      quizStarted: false,
      quizFinished: false,
      selectedCategory: null,
      currentQuestionIndex: 0,
      selectedOptionIndex: null,
      answerSubmitted: false,
      isCorrect: false,
      score: 0,
      categories: [
        { id: 'general', name: 'Général', icon: '🔄' },
        { id: 'substances', name: 'Substances', icon: '💊' },
        { id: 'urgences', name: 'Urgences', icon: '🚑' },
        { id: 'pratiques', name: 'Pratiques RDR', icon: '🛡️' },
        { id: 'milieufestif', name: 'Milieu Festif', icon: '🎭' },
        { id: 'addictions', name: 'Addictions', icon: '⚠️' }
      ],
      quizQuestions: {
        general: [
          {
            question: 'Quel est le principe fondamental de la réduction des risques (RDR) ?',
            options: [
              'Interdire toute consommation de substances',
              'Accompagner sans juger pour limiter les risques',
              'Punir les consommateurs de drogues',
              'Promouvoir l\'usage de substances psychoactives'
            ],
            correctAnswer: 1,
            explanation: 'La RDR vise à accompagner les personnes qui consomment sans porter de jugement moral, avec l\'objectif de limiter les risques associés à la consommation.'
          },
          {
            question: 'Pourquoi est-il important de tester une substance avant de la consommer ?',
            options: [
              'Pour en vérifier le goût',
              'Pour identifier sa composition et sa pureté',
              'Pour savoir si elle est légale',
              'Pour évaluer sa valeur marchande'
            ],
            correctAnswer: 1,
            explanation: 'Tester une substance permet de connaître sa composition réelle et d\'éviter les produits de coupe dangereux ou les substances autres que celles attendues.'
          },
          {
            question: 'Quelle pratique n\'est PAS recommandée en matière de RDR ?',
            options: [
              'S\'hydrater régulièrement',
              'Consommer seul dans un environnement inconnu',
              'Fractionner les doses',
              'Espacer les prises'
            ],
            correctAnswer: 1,
            explanation: 'Consommer seul dans un environnement inconnu augmente considérablement les risques. Il est toujours préférable d\'être accompagné et dans un lieu sécurisant.'
          },
          {
            question: 'Qu\'est-ce que le "craving" ?',
            options: [
              'Une technique de réduction des risques',
              'Un besoin impérieux de consommer',
              'Un médicament de substitution',
              'Un outil de testing des substances'
            ],
            correctAnswer: 1,
            explanation: 'Le craving désigne l\'envie irrépressible de consommer une substance, symptôme associé à la dépendance.'
          },
          {
            question: 'Quelle affirmation est vraie concernant le mélange de substances ?',
            options: [
              'Mélanger deux substances diminue toujours les risques',
              'L\'effet combiné de plusieurs substances est toujours prévisible',
              'Mélanger des substances augmente généralement les risques',
              'Tous les mélanges produisent les mêmes effets'
            ],
            correctAnswer: 2,
            explanation: 'Mélanger des substances augmente généralement les risques car les interactions peuvent être imprévisibles et potentiellement dangereuses.'
          }
        ],
        substances: [
          {
            question: 'Quel est le risque principal lié à la consommation de GHB/GBL ?',
            options: [
              'Hyperthermie (surchauffe)',
              'Surdosage et coma, marge étroite entre dose récréative et dose toxique',
              'Hallucinations persistantes',
              'Crises convulsives'
            ],
            correctAnswer: 1,
            explanation: 'Le GHB/GBL présente une marge très étroite entre la dose récréative et la dose pouvant provoquer une perte de conscience ou un coma.'
          },
          {
            question: 'Concernant la MDMA, quelle recommandation est considérée comme une bonne pratique de RDR ?',
            options: [
              'Consommer tous les week-ends pour maintenir l\'effet',
              'Attendre au moins 6 semaines entre les prises',
              'La mélanger avec de l\'alcool pour atténuer les effets',
              'Augmenter progressivement les doses'
            ],
            correctAnswer: 1,
            explanation: 'Il est recommandé d\'attendre au moins 6 semaines entre les prises de MDMA pour permettre au cerveau de reconstituer ses réserves de sérotonine.'
          },
          {
            question: 'Quel mélange est considéré comme particulièrement dangereux ?',
            options: [
              'Cannabis et eau',
              'MDMA et vitamine C',
              'Alcool et GHB/GBL',
              'LSD et air frais'
            ],
            correctAnswer: 2,
            explanation: 'L\'association alcool et GHB/GBL est extrêmement dangereuse, pouvant entraîner une dépression respiratoire potentiellement mortelle.'
          },
          {
            question: 'Quelle substance présente le risque de "K-Hole" ?',
            options: [
              'Cannabis',
              'Cocaïne',
              'Kétamine',
              'MDMA'
            ],
            correctAnswer: 2,
            explanation: 'Le "K-Hole" est un état de dissociation profonde qui peut survenir avec une dose élevée de kétamine, caractérisé par une déconnexion complète, une immobilité et parfois une expérience effrayante.'
          },
          {
            question: 'Pour quelles substances le "set and setting" (état d\'esprit et environnement) est-il particulièrement important ?',
            options: [
              'Uniquement pour le cannabis',
              'Pour les stimulants comme la cocaïne',
              'Pour les psychédéliques (LSD, champignons, etc.)',
              'Ce concept n\'est pas pertinent en RDR'
            ],
            correctAnswer: 2,
            explanation: 'Le "set and setting" est particulièrement crucial pour les psychédéliques, car l\'environnement et l\'état d\'esprit influencent considérablement l\'expérience et peuvent réduire le risque de bad trip.'
          }
        ],
        urgences: [
          {
            question: 'Quelle est la position à adopter pour une personne inconsciente qui respire ?',
            options: [
              'Position assise',
              'Sur le dos avec les jambes surélevées',
              'Position latérale de sécurité (PLS)',
              'Debout soutenue par deux personnes'
            ],
            correctAnswer: 2,
            explanation: 'La Position Latérale de Sécurité (PLS) permet d\'éviter l\'étouffement en cas de vomissements et maintient les voies respiratoires dégagées.'
          },
          {
            question: 'Quel est le numéro d\'urgence européen ?',
            options: [
              '911',
              '112',
              '115',
              '118'
            ],
            correctAnswer: 1,
            explanation: 'Le 112 est le numéro d\'urgence européen, joignable gratuitement dans tous les pays de l\'UE.'
          },
          {
            question: 'En cas de surdose d\'opioïdes, quel médicament peut sauver la vie ?',
            options: [
              'Paracétamol',
              'Naloxone',
              'Ibuprofène',
              'Méthadone'
            ],
            correctAnswer: 1,
            explanation: 'La Naloxone est un antagoniste qui bloque temporairement les effets des opioïdes et peut inverser une dépression respiratoire due à une surdose.'
          },
          {
            question: 'Que faire en cas de bad trip (expérience psychédélique difficile) ?',
            options: [
              'Donner plus de la substance pour dépasser le stade difficile',
              'Laisser la personne seule pour qu\'elle se calme',
              'Rassurer, parler calmement et changer d\'environnement si nécessaire',
              'Donner une boisson alcoolisée pour détendre'
            ],
            correctAnswer: 2,
            explanation: 'Lors d\'un bad trip, il est important de rassurer la personne, lui parler calmement et éventuellement changer d\'environnement pour un lieu plus calme et sécurisant.'
          },
          {
            question: 'Face à une personne en hyperthermie (surchauffe) due à une substance, quelle action entreprendre ?',
            options: [
              'Lui donner une boisson chaude',
              'La couvrir pour qu\'elle transpire',
              'La rafraîchir progressivement et l\'hydrater',
              'La faire courir pour éliminer la substance'
            ],
            correctAnswer: 2,
            explanation: 'En cas d\'hyperthermie, il faut rafraîchir progressivement la personne (sans choc thermique) et l\'hydrater avec de l\'eau fraîche.'
          }
        ],
        pratiques: [
          {
            question: 'Quelle pratique est recommandée pour réduire les risques lors de soirées festives ?',
            options: [
              'Consommer plusieurs substances différentes en même temps',
              'Se renseigner uniquement auprès du vendeur sur le produit',
              'Faire des pauses régulières, boire de l\'eau et s\'aérer',
              'Augmenter les doses pour maintenir les effets toute la nuit'
            ],
            correctAnswer: 2,
            explanation: 'Faire des pauses régulières, s\'hydrater correctement et s\'aérer permet de réduire les risques de déshydratation, d\'hyperthermie et de surmenage du corps.'
          },
          {
            question: 'En matière de réduction des risques liés à l\'injection, que signifie "chacun sa seringue" ?',
            options: [
              'Utiliser une seringue différente pour chaque substance',
              'Ne jamais partager son matériel d\'injection avec d\'autres personnes',
              'Réserver certaines seringues pour certains usages',
              'Changer de seringue une fois par jour'
            ],
            correctAnswer: 1,
            explanation: 'Le partage de matériel d\'injection est l\'une des principales causes de transmission des virus (VIH, hépatites). Chacun doit utiliser son propre matériel stérile.'
          },
          {
            question: 'Quelle pratique est recommandée avant de consommer une nouvelle substance ou un nouveau lot ?',
            options: [
              'Consommer directement la dose habituelle',
              'Commencer par une très petite dose (dose d\'essai)',
              'Prendre uniquement avec de l\'alcool pour adoucir les effets',
              'Ignorer les recommandations de dosage'
            ],
            correctAnswer: 1,
            explanation: 'Il est toujours recommandé de commencer par une petite dose d\'essai (dose test) pour vérifier la réaction individuelle et la puissance du produit.'
          },
          {
            question: 'Quelle affirmation concernant les pailles de sniff est correcte ?',
            options: [
              'Les pailles peuvent être partagées sans risque',
              'Les pailles en billet de banque sont idéales car elles sont facilement accessibles',
              'Utiliser une paille propre et personnelle réduit les risques d\'infections',
              'La matière de la paille n\'a aucune importance'
            ],
            correctAnswer: 2,
            explanation: 'Utiliser une paille propre, neuve et personnelle réduit les risques de transmission de pathogènes (hépatites, infections). Les billets de banque contiennent beaucoup de bactéries et peuvent endommager les muqueuses nasales.'
          },
          {
            question: 'Pour une utilisation plus sécuritaire des médicaments psychotropes, quelle pratique est recommandée ?',
            options: [
              'Ajuster soi-même les doses selon le ressenti',
              'Arrêter brutalement le traitement quand on se sent mieux',
              'Suivre strictement la prescription médicale et informer son médecin des effets',
              'Mélanger avec d\'autres substances pour atténuer les effets indésirables'
            ],
            correctAnswer: 2,
            explanation: 'Il est essentiel de respecter la prescription médicale, les doses et la fréquence recommandées. Communiquer avec le médecin permet d\'ajuster le traitement si nécessaire.'
          }
        ],
        milieufestif: [
          {
            question: 'Dans un contexte festif, quelle recommandation est importante pour prévenir la déshydratation ?',
            options: [
              'Boire uniquement quand on a soif',
              'Remplacer l\'eau par des boissons énergisantes',
              'Boire régulièrement de l\'eau, même sans sensation de soif',
              'Ne rien boire pour éviter d\'aller aux toilettes'
            ],
            correctAnswer: 2,
            explanation: 'Il est essentiel de boire régulièrement de l\'eau, même sans sensation de soif, car certaines substances (comme la MDMA) peuvent masquer la sensation de soif tout en augmentant les risques de déshydratation.'
          },
          {
            question: 'Quelle pratique permet de réduire les risques de trauma auditif en milieu festif ?',
            options: [
              'Se placer le plus près possible des enceintes',
              'Utiliser des bouchons d\'oreilles adaptés et faire des pauses sonores',
              'Écouter de la musique dans son casque en même temps',
              'Consommer des substances pour moins ressentir le volume'
            ],
            correctAnswer: 1,
            explanation: 'Les bouchons d\'oreilles spéciaux (qui atténuent le volume tout en préservant la qualité du son) et les pauses régulières dans des zones calmes protègent l\'audition des dommages permanents.'
          },
          {
            question: 'Qu\'est-ce qu\'un "chill-out" dans un contexte festif de réduction des risques ?',
            options: [
              'Un cocktail sans alcool',
              'Un espace de repos et de récupération au calme',
              'Une technique de relaxation',
              'Un kit de premiers secours'
            ],
            correctAnswer: 1,
            explanation: 'Un "chill-out" est un espace aménagé dans les lieux festifs pour permettre aux personnes de se reposer, se rafraîchir et récupérer dans un environnement calme et confortable, réduisant ainsi les risques liés à l\'épuisement.'
          },
          {
            question: 'Pourquoi est-il important d\'informer l\'équipe de premiers secours des substances consommées en cas de malaise ?',
            options: [
              'Pour qu\'ils puissent vous juger',
              'Pour alimenter les statistiques de l\'événement',
              'Pour adapter la prise en charge médicale de façon appropriée',
              'Pour confisquer le reste de vos substances'
            ],
            correctAnswer: 2,
            explanation: 'Informer l\'équipe médicale des substances consommées est crucial pour qu\'ils puissent fournir les soins adaptés, car certains traitements peuvent interagir dangereusement avec certaines substances.'
          },
          {
            question: 'Quelle pratique n\'est PAS recommandée lorsqu\'on accompagne quelqu\'un ayant consommé des psychédéliques en milieu festif ?',
            options: [
              'Rester calme et rassurant',
              'Proposer un espace plus tranquille si nécessaire',
              'Lui dire "reprends-toi, ce n\'est pas réel" de façon insistante',
              'Maintenir une présence bienveillante sans le submerger'
            ],
            correctAnswer: 2,
            explanation: 'Confronter brutalement la personne à la "réalité" peut aggraver son anxiété. Il est préférable d\'accueillir son expérience avec bienveillance et de l\'accompagner de manière calme et rassurante.'
          }
        ],
        addictions: [
          {
            question: 'Quelle approche correspond le mieux à la philosophie de réduction des risques face aux addictions ?',
            options: [
              'Abstinence totale ou rien',
              'Tout changement positif est valorisé, même s\'il n\'est pas l\'abstinence',
              'Culpabilisation pour motiver le changement',
              'Isolement social pour éviter les tentations'
            ],
            correctAnswer: 1,
            explanation: 'La réduction des risques reconnaît que tout changement positif est valable, même s\'il ne s\'agit pas d\'abstinence. Cette approche pragmatique valorise les petits pas vers une consommation moins risquée.'
          },
          {
            question: 'Qu\'est-ce qu\'un traitement de substitution aux opiacés (TSO) ?',
            options: [
              'Un traitement qui provoque des hallucinations pour remplacer l\'effet des opiacés',
              'Un médicament qui produit les mêmes effets euphoriques que l\'héroïne',
              'Un médicament prescrit médicalement pour gérer la dépendance aux opiacés et réduire les risques associés',
              'Un placebo psychologique sans effet physiologique'
            ],
            correctAnswer: 2,
            explanation: 'Les TSO (comme la méthadone ou la buprénorphine) sont des médicaments prescrits dans un cadre médical pour traiter la dépendance aux opiacés. Bien que la méthadone puisse créer une forte dépendance (parfois plus que l\'héroïne) et provoquer de l\'euphorie quand elle est détournée de son usage médical (sniff, injection), ces traitements permettent une stabilisation quand ils sont correctement encadrés. Attention: la méthadone cause de nombreuses overdoses, surtout en usage récréatif ou en association avec d\'autres dépresseurs.'
          },
          {
            question: 'Dans le cadre de la réduction des risques, qu\'est-ce que le "microdosage" ?',
            options: [
              'La diminution progressive des doses d\'une substance pour réduire la dépendance',
              'La prise de doses infimes de psychédéliques naturels, insuffisantes pour produire des effets perceptibles mais ayant des bénéfices thérapeutiques',
              'L\'utilisation de seringues à très petite capacité',
              'L\'administration de doses pédiatriques de médicaments aux adultes'
            ],
            correctAnswer: 1,
            explanation: 'Le microdosage désigne la prise de très petites quantités de psychédéliques (principalement naturels comme les champignons ou le LSD), en-dessous du seuil des effets perceptibles. Cette pratique est utilisée à des fins thérapeutiques pour certains troubles mentaux. Contrairement aux substances addictives, les psychédéliques naturels n\'agissent pas sur les circuits dopaminergiques de récompense, ne provoquant pas de dépendance. La diminution progressive des doses pour gérer une dépendance est plutôt appelée sevrage progressif ou décroissance.'
          },
          {
            question: 'Quel est l\'intérêt des salles de consommation à moindre risque (SCMR) ?',
            options: [
              'Encourager la consommation de drogues',
              'Offrir un espace hygiénique et supervisé pour réduire les risques sanitaires et sociaux',
              'Contrôler et surveiller les usagers de drogues',
              'Vendre des drogues légalement'
            ],
            correctAnswer: 1,
            explanation: 'Les SCMR sont des dispositifs de santé publique offrant un cadre sécurisé pour consommer des substances avec du matériel stérile et un personnel formé, réduisant ainsi les overdoses, infections et consommations dans l\'espace public.'
          },
          {
            question: 'Qu\'est-ce que l\'approche "bas seuil" dans les services d\'aide aux personnes souffrant d\'addiction ?',
            options: [
              'Des services réservés aux personnes ayant une faible consommation',
              'Des services accessibles sans conditions préalables d\'abstinence ou de changement',
              'Des services de qualité inférieure pour réduire les coûts',
              'Des services destinés aux mineurs uniquement'
            ],
            correctAnswer: 1,
            explanation: 'L\'approche "bas seuil" désigne des services accessibles avec un minimum de barrières et d\'exigences, accueillant les personnes telles qu\'elles sont, sans condition d\'abstinence, de sevrage ou d\'engagement dans un processus de changement.'
          }
        ]
      }
    };
  },
  computed: {
    currentQuestions() {
      return this.selectedCategory ? this.quizQuestions[this.selectedCategory] : [];
    },
    currentQuestion() {
      return this.currentQuestions[this.currentQuestionIndex];
    },
    isLastQuestion() {
      return this.currentQuestionIndex === this.currentQuestions.length - 1;
    }
  },
  methods: {
    selectCategory(categoryId) {
      this.selectedCategory = categoryId;
    },
    startQuiz() {
      if (!this.selectedCategory) return;
      
      this.quizStarted = true;
      this.quizFinished = false;
      this.currentQuestionIndex = 0;
      this.score = 0;
      this.resetQuestionState();
    },
    selectAnswer(index) {
      if (this.answerSubmitted) return;
      this.selectedOptionIndex = index;
    },
    submitAnswer() {
      if (this.selectedOptionIndex === null) return;
      
      this.answerSubmitted = true;
      this.isCorrect = this.selectedOptionIndex === this.currentQuestion.correctAnswer;
      
      if (this.isCorrect) {
        this.score++;
      }
    },
    nextQuestion() {
      if (this.isLastQuestion) {
        this.quizFinished = true;
      } else {
        this.currentQuestionIndex++;
        this.resetQuestionState();
      }
    },
    resetQuestionState() {
      this.selectedOptionIndex = null;
      this.answerSubmitted = false;
      this.isCorrect = false;
    },
    resetQuiz() {
      this.quizStarted = false;
      this.quizFinished = false;
      this.selectedCategory = null;
      this.currentQuestionIndex = 0;
      this.score = 0;
      this.resetQuestionState();
    },
    goToHome() {
      this.$router.push('/');
    },
    getScoreClass() {
      const percentage = (this.score / this.currentQuestions.length) * 100;
      if (percentage >= 80) return 'high-score';
      if (percentage >= 50) return 'medium-score';
      return 'low-score';
    },
    getScoreMessage() {
      const percentage = (this.score / this.currentQuestions.length) * 100;
      if (percentage >= 80) return 'Excellent!';
      if (percentage >= 50) return 'Bien!';
      return 'À améliorer';
    },
    getScoreComment() {
      const percentage = (this.score / this.currentQuestions.length) * 100;
      if (percentage >= 80) {
        return 'Vous avez de solides connaissances en réduction des risques!';
      } else if (percentage >= 50) {
        return 'Vous avez de bonnes bases en réduction des risques, mais il y a encore quelques points à approfondir.';
      } else {
        return 'N\'hésitez pas à consulter les autres sections de l\'application pour améliorer vos connaissances en réduction des risques.';
      }
    }
  }
};
</script>

<style scoped>
.quiz-container {
  padding: 1rem;
  padding-bottom: 2rem;
  width: 100%;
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

/* Start Screen */
.start-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.intro-text {
  margin-bottom: 1.5rem;
  color: var(--dim-text);
  line-height: 1.6;
  max-width: 600px;
}

.quiz-categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
  width: 100%;
  max-width: 500px;
}

.category-button {
  background-color: var(--card-bg);
  border: 2px solid transparent;
  border-radius: var(--border-radius);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: all 0.3s;
  cursor: pointer;
  color: white;
}

.category-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.category-button.selected {
  border-color: var(--primary-color);
  background-color: rgba(93, 105, 227, 0.1);
}

.category-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.category-name {
  font-size: 0.9rem;
  font-weight: 500;
  color: white;
}

.start-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 30px;
  padding: 0.8rem 2rem;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s;
}

.start-button:hover {
  background-color: #4A56B8;
  transform: translateY(-2px);
}

.start-button:disabled {
  background-color: #484e6c;
  cursor: not-allowed;
  transform: none;
}

/* Quiz Content */
.quiz-content {
  margin-bottom: 2rem;
}

.progress-bar {
  margin-bottom: 1.5rem;
}

.progress-text {
  text-align: center;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  color: var(--dim-text);
}

.progress-track {
  height: 6px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  transition: width 0.3s ease;
}

.question-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.question-text {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
  line-height: 1.4;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.option-button {
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  padding: 1rem;
  text-align: left;
  transition: all 0.2s;
  cursor: pointer;
  color: white;
}

.option-button:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.1);
}

.option-button.selected {
  border-color: var(--primary-color);
  background-color: rgba(93, 105, 227, 0.1);
}

.option-button:disabled {
  cursor: default;
}

.feedback {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: var(--border-radius);
  padding: 1rem;
  margin-bottom: 1.5rem;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.feedback.correct {
  border-left: 4px solid #66BB6A;
}

.feedback.incorrect {
  border-left: 4px solid #FF5252;
}

.feedback-icon {
  font-size: 1.4rem;
}

.feedback.correct .feedback-icon {
  color: #66BB6A;
}

.feedback.incorrect .feedback-icon {
  color: #FF5252;
}

.feedback-text {
  flex: 1;
}

.feedback-result {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.feedback-explanation {
  font-size: 0.9rem;
  color: var(--dim-text);
  line-height: 1.5;
}

.submit-button, .next-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 30px;
  padding: 0.8rem 2rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s;
  width: 100%;
}

.submit-button:hover, .next-button:hover {
  background-color: #4A56B8;
}

.submit-button:disabled {
  background-color: #484e6c;
  cursor: not-allowed;
}

/* Results Screen */
.results-screen {
  display: flex;
  justify-content: center;
}

.results-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 500px;
  text-align: center;
}

.results-header {
  margin-bottom: 1.5rem;
}

.results-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.results-title {
  font-size: 1.4rem;
}

.score-display {
  margin-bottom: 1.5rem;
}

.score-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  font-size: 1.8rem;
  font-weight: 700;
}

.high-score {
  background-color: rgba(102, 187, 106, 0.15);
  color: #66BB6A;
}

.medium-score {
  background-color: rgba(255, 167, 38, 0.15);
  color: #FFA726;
}

.low-score {
  background-color: rgba(255, 82, 82, 0.15);
  color: #FF5252;
}

.score-text {
  font-size: 1.2rem;
  font-weight: 600;
}

.results-summary {
  margin-bottom: 2rem;
  color: var(--dim-text);
  line-height: 1.5;
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

.retry-button, .home-button {
  flex: 1;
  padding: 0.8rem;
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 500;
}

.retry-button {
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: var(--light-text);
}

.home-button {
  background-color: var(--primary-color);
  border: none;
  color: white;
}

.retry-button:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

.home-button:hover {
  background-color: #4A56B8;
}

@media (min-width: 768px) {
  .quiz-container {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 1.8rem;
  }
  
  .page-subtitle {
    font-size: 1rem;
  }
  
  .quiz-categories {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style> 