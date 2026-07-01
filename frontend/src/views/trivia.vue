<template>
  <div class="trivia-container">
    <div class="header-card">
      <h1 class="page-title">Trivia RDR</h1>
      <p class="page-subtitle">Classez les situations par niveau de risque</p>
    </div>

    <div v-if="!gameStarted && !gameFinished && !levelSelected" class="level-selection">
      <p class="intro-text">Ce jeu vous permet d'apprendre à évaluer les niveaux de risque de différentes situations liées à la consommation de substances.</p>
      
      <div class="level-cards">
        <div class="level-card" @click="selectLevel('easy-medium')" @mousedown="console.log('Click Easy!')" style="cursor: pointer;">
          <div class="level-icon">🟢</div>
          <h3 class="level-title">Facile - Moyen</h3>
          <p class="level-description">25 situations pour débuter en réduction des risques</p>
          <div class="level-badge">DÉBUTANT</div>
        </div>
        
        <div class="level-card" @click="selectLevel('medium-hard')" @mousedown="console.log('Click Hard!')" style="cursor: pointer;">
          <div class="level-icon">🔴</div>
          <h3 class="level-title">Moyen - Difficile</h3>
          <p class="level-description">25 situations complexes pour approfondir vos connaissances</p>
          <div class="level-badge">AVANCÉ</div>
        </div>
      </div>
    </div>

    <div v-if="levelSelected && !gameStarted && !gameFinished" class="start-screen">
      <div class="selected-level-info">
        <h3>{{ currentLevelData.title }}</h3>
        <p>{{ currentLevelData.description }}</p>
      </div>
      
      <div class="game-rules">
        <h3>Règles du jeu</h3>
        <p>25 situations vous seront présentées. Pour chacune d'elles :</p>
        <ul>
          <li>Évaluez le niveau de risque : <strong>Faible</strong>, <strong>Moyen</strong> ou <strong>Élevé</strong></li>
          <li>Recevez une explication sur la bonne réponse</li>
          <li>Gagnez des points en fonction de la justesse de votre réponse</li>
        </ul>
        <div class="scoring-info">
          <p><strong>Système de score :</strong></p>
          <ul>
            <li>Réponse correcte : <span class="score-points">+10 points</span></li>
            <li>Réponse proche : <span class="score-points">+5 points</span></li>
            <li>Réponse incorrecte : <span class="score-points">0 point</span></li>
          </ul>
          <p><strong>Score maximum :</strong> 250 points</p>
        </div>
      </div>
      
      <div class="action-buttons">
        <button class="back-button" @click="goBackToLevelSelection">
          <div class="back-icon">↩</div>
          <span>Changer de niveau</span>
        </button>
        <button class="start-button" @click="startGame">
          Commencer le jeu
        </button>
      </div>
    </div>

    <div v-if="gameStarted && !gameFinished" class="game-content">
      <div class="progress-bar">
        <div class="progress-text">Situation {{ currentSituationIndex + 1 }}/{{ currentSituations.length }}</div>
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: `${((currentSituationIndex) / currentSituations.length) * 100}%` }"></div>
        </div>
      </div>

      <div class="situation-card">
        <div class="situation-text">{{ currentSituation.situation }}</div>
        
        <div class="risk-options" v-if="!answerSubmitted">
          <button 
            v-for="risk in riskLevels" 
            :key="risk.value"
            @click="selectRisk(risk.value)"
            :class="['risk-button', selectedRisk === risk.value ? 'selected' : '', risk.class]"
          >
            <div class="risk-icon">{{ risk.icon }}</div>
            <div class="risk-label">{{ risk.label }}</div>
          </button>
        </div>

        <div v-if="answerSubmitted" class="feedback" :class="{'correct': isCorrect, 'partially-correct': isPartiallyCorrect, 'incorrect': !isCorrect && !isPartiallyCorrect}">
          <div class="feedback-header">
            <div class="feedback-icon">{{ getFeedbackIcon() }}</div>
            <div class="feedback-result">{{ getFeedbackText() }}</div>
          </div>
          <div class="correct-answer" v-if="!isCorrect">
            Niveau de risque correct : <span :class="getRiskClass(currentSituation.riskLevel)">{{ getRiskLabel(currentSituation.riskLevel) }}</span>
          </div>
          <div class="feedback-explanation">{{ currentSituation.explanation }}</div>
        </div>

        <button 
          v-if="!answerSubmitted" 
          class="submit-button" 
          @click="submitAnswer"
          :disabled="selectedRisk === null"
        >
          Valider
        </button>
        
        <button 
          v-else 
          class="next-button" 
          @click="nextSituation"
        >
          {{ isLastSituation ? 'Voir les résultats' : 'Situation suivante' }}
        </button>
      </div>
    </div>

    <div v-if="gameFinished" class="results-screen">
      <div class="results-card">
        <div class="results-header">
          <div class="results-icon">🏆</div>
          <h2 class="results-title">Résultats</h2>
        </div>
        
        <div class="score-display">
          <div class="score-circle" :class="getScoreClass()">
            {{ score }}/{{ maxScore }}
          </div>
          <p class="score-text">{{ getScoreMessage() }}</p>
        </div>
        
        <div class="results-stats">
          <div class="stat-item">
            <div class="stat-label">Réponses correctes</div>
            <div class="stat-value">{{ correctAnswers }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Partiellement correctes</div>
            <div class="stat-value">{{ partiallyCorrectAnswers }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Incorrectes</div>
            <div class="stat-value">{{ incorrectAnswers }}</div>
          </div>
        </div>
        
        <div class="results-message">
          <p>{{ getFinalMessage() }}</p>
        </div>
        
        <div class="action-buttons">
          <button class="retry-button" @click="resetGame">Recommencer</button>
          <button class="home-button" @click="goToHome">Retour aux mini-jeux</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TriviaRDR',
  data() {
    return {
      levelSelected: false,
      selectedLevel: null,
      gameStarted: false,
      gameFinished: false,
      currentSituationIndex: 0,
      selectedRisk: null,
      answerSubmitted: false,
      score: 0,
      maxScore: 250, // 25 questions × 10 points
      correctAnswers: 0,
      partiallyCorrectAnswers: 0,
      incorrectAnswers: 0,
      currentSituations: [],
      riskLevels: [
        { value: 1, label: 'Faible', icon: '🟢', class: 'risk-low' },
        { value: 2, label: 'Moyen', icon: '🟠', class: 'risk-medium' },
        { value: 3, label: 'Élevé', icon: '🔴', class: 'risk-high' }
      ],
      levels: {
        'easy-medium': {
          title: 'Niveau Facile - Moyen',
          description: '25 situations pour débuter et acquérir les bases de la réduction des risques',
          icon: '🟢',
          badge: 'DÉBUTANT'
        },
        'medium-hard': {
          title: 'Niveau Moyen - Difficile', 
          description: '25 situations complexes pour approfondir vos connaissances en RDR',
          icon: '🔴',
          badge: 'AVANCÉ'
        }
      },
      easyMediumSituations: [
        {
          situation: "Alex prévoit de consommer de la MDMA dans une soirée, mais a fait un test de dépistage avant pour vérifier le contenu du produit.",
          riskLevel: 1,
          explanation: "Tester ses substances avant consommation est une pratique de réduction des risques efficace qui permet d'identifier d'éventuels produits de coupe dangereux et de connaître la concentration du produit."
        },
        {
          situation: "Dominique est à une soirée, boit de l'eau régulièrement et a prévu un ami qui ne consomme pas pour le/la raccompagner.",
          riskLevel: 1,
          explanation: "Rester hydraté et prévoir un conducteur sobre sont des pratiques de réduction des risques efficaces qui limitent la déshydratation et évitent la conduite sous influence."
        },
        {
          situation: "Lou a consommé du LSD dans un environnement familier avec des amis de confiance.",
          riskLevel: 1,
          explanation: "Pour les psychédéliques, l'environnement (setting) et l'état d'esprit (set) sont essentiels. Un cadre rassurant et des personnes de confiance réduisent significativement les risques de bad trip."
        },
        {
          situation: "Taylor s'informe auprès d'un stand de réduction des risques en festival avant de consommer.",
          riskLevel: 1,
          explanation: "S'informer auprès de professionnels de la réduction des risques est une excellente pratique qui permet d'obtenir des conseils personnalisés, fiables et actualisés sur les substances et les pratiques à risque."
        },
        {
          situation: "Charlie a décidé de fractionner sa dose de MDMA en deux prises à 2 heures d'intervalle pour éviter un pic d'effets trop intense.",
          riskLevel: 1,
          explanation: "Fractionner sa dose peut limiter les effets indésirables liés à un pic de concentration trop élevé dans le sang. C'est une pratique recommandée, à condition de prévoir ces doses à l'avance et de ne pas redoser de manière impulsive."
        },
        {
          situation: "Sasha consomme des champignons psychédéliques pour la première fois et commence par une petite dose pour tester sa sensibilité.",
          riskLevel: 1,
          explanation: "Commencer par une dose faible (approche 'start low, go slow') est une pratique prudente qui permet d'évaluer sa sensibilité individuelle et de limiter les risques de réactions indésirables, particulièrement pour une première expérience."
        },
        {
          situation: "Pat a consommé des stimulants mais veille à manger régulièrement malgré le manque d'appétit.",
          riskLevel: 1,
          explanation: "Maintenir une alimentation régulière sous stimulants est important pour éviter l'hypoglycémie et soutenir l'organisme. C'est une excellente pratique de réduction des risques même si l'appétit est diminué."
        },
        {
          situation: "Dylan utilise un doseur électronique de précision pour mesurer sa dose de kétamine.",
          riskLevel: 1,
          explanation: "L'utilisation d'un doseur de précision est une excellente pratique qui permet d'éviter les surdosages accidentels, particulièrement avec des substances puissantes comme la kétamine où quelques milligrammes peuvent faire une grande différence."
        },
        {
          situation: "Eli consomme des stimulants mais respecte toujours des périodes de sommeil suffisantes entre les prises.",
          riskLevel: 1,
          explanation: "Le sommeil est essentiel pour la récupération du corps et du cerveau. Respecter des périodes de sommeil suffisantes limite significativement les risques liés à l'épuisement, aux troubles psychiatriques et à l'affaiblissement du système immunitaire."
        },
        {
          situation: "Charlie consomme des amphétamines et prévoit des activités calmes pour éviter une surchauffe.",
          riskLevel: 1,
          explanation: "Éviter les activités intenses sous amphétamines est important pour limiter les risques d'hyperthermie et de déshydratation. Prévoir des moments de repos et rester dans un environnement à température modérée sont de bonnes pratiques."
        },
        {
          situation: "Jules consomme des stimulants et s'assure de rester correctement hydraté, sans boire excessivement.",
          riskLevel: 1,
          explanation: "Maintenir une hydratation équilibrée sous stimulants est crucial : ni trop (risque d'hyponatrémie) ni trop peu (risque de déshydratation). Boire régulièrement mais modérément est une excellente pratique."
        },
        {
          situation: "Morgan prend du GHB/GBL et utilise une seringue doseuse pour mesurer précisément sa dose.",
          riskLevel: 1,
          explanation: "Le GHB/GBL a une marge très étroite entre la dose récréative et la dose dangereuse. Utiliser un outil de dosage précis comme une seringue doseuse est essentiel pour réduire les risques de surdosage."
        },
        {
          situation: "Sam a pris de la MDMA et reste assis au calme car il se sent légèrement dépassé par les effets.",
          riskLevel: 1,
          explanation: "Prendre un moment de calme lorsque les effets sont intenses est une pratique responsable qui permet de réduire l'anxiété et de prévenir une surcharge sensorielle ou émotionnelle."
        },
        {
          situation: "Eli utilise uniquement du matériel stérile et à usage unique pour s'injecter.",
          riskLevel: 1,
          explanation: "Utiliser du matériel stérile et à usage unique est fondamental pour prévenir les infections (VIH, hépatites, abcès) et protéger son capital veineux. C'est l'une des pratiques les plus importantes en réduction des risques."
        },
        {
          situation: "Chris prend ses médicaments habituels et vérifie sur une base de données médicale les interactions possibles avec l'alcool avant d'en consommer.",
          riskLevel: 1,
          explanation: "Vérifier les interactions médicamenteuses avec l'alcool est une pratique responsable qui permet d'éviter des réactions dangereuses ou de connaître les précautions à prendre. Une base de données fiable est un bon point de départ."
        },
        {
          situation: "Morgan prend du GHB/GBL et note précisément l'heure de chaque prise pour éviter de redoser trop tôt.",
          riskLevel: 1,
          explanation: "Noter l'heure des prises de GHB/GBL est essentiel pour éviter un redosage accidentel avant la fin de l'effet, ce qui pourrait causer une surdose. C'est une pratique de réduction des risques très importante."
        },
        {
          situation: "Damien s'injecte des substances mais alterne les points d'injection pour préserver ses veines.",
          riskLevel: 1,
          explanation: "Alterner les points d'injection permet de réduire les dommages veineux, de limiter les risques d'infection localisée et de préserver le capital veineux à long terme. C'est une pratique importante pour les personnes qui s'injectent."
        },
        {
          situation: "Robin prend de l'ecstasy avec un supplément de magnésium pour réduire les tensions musculaires et la crispation de la mâchoire.",
          riskLevel: 1,
          explanation: "Le magnésium peut effectivement réduire le bruxisme (grincement des dents) et les tensions musculaires liés à la MDMA. C'est un complément utile en réduction des risques, bien que cela ne protège pas contre les autres effets indésirables."
        },
        {
          situation: "Lee a pris de la cocaïne et ne bois pas d'alcool en même temps pour éviter la formation de cocaéthylène.",
          riskLevel: 1,
          explanation: "Éviter l'alcool lors de la consommation de cocaïne est une pratique de réduction des risques efficace qui permet d'éviter la formation de cocaéthylène, métabolite plus toxique et à plus longue durée d'action que la cocaïne seule."
        },
        {
          situation: "Kelly consomme des drogues et porte sur elle une carte indiquant son groupe sanguin, ses allergies et les substances consommées en cas d'urgence médicale.",
          riskLevel: 1,
          explanation: "Porter ces informations peut sauver des vies en cas d'urgence médicale, permettant aux secours d'adapter leur prise en charge en fonction des substances consommées et d'éviter des traitements qui pourraient interagir dangereusement."
        },
        {
          situation: "Jesse utilise un réactif colorimétrique (test Marquis, etc.) pour vérifier la présence de la substance attendue dans son comprimé.",
          riskLevel: 1,
          explanation: "Les tests colorimétriques permettent de vérifier la présence de la substance attendue et d'identifier certaines substances indésirables. Bien qu'ils ne détectent pas tous les produits de coupe et ne donnent pas le dosage, ils constituent une première étape importante en réduction des risques."
        },
        {
          situation: "Casey a attendu 30 minutes après sa première dose de kétamine avant d'en reprendre, car les effets tardaient à venir.",
          riskLevel: 2,
          explanation: "Attendre avant de redoser est une bonne pratique, mais pour certaines substances comme la kétamine, les effets peuvent parfois mettre plus de 30 minutes à se manifester pleinement, surtout selon le mode de consommation. Un délai plus long (1h) serait préférable."
        },
        {
          situation: "Morgan a acheté ses substances sur le darknet en vérifiant les avis et la réputation du vendeur.",
          riskLevel: 2,
          explanation: "Bien que les avis peuvent donner une indication, ils ne garantissent pas la qualité ou la sécurité du produit. Il reste nécessaire de tester la substance, car même un vendeur bien noté peut vendre un produit dangereux."
        },
        {
          situation: "Blake a pris des stimulants et va danser intensément pendant plusieurs heures sans pause.",
          riskLevel: 2,
          explanation: "Danser intensément sous stimulants sans pauses augmente les risques d'hyperthermie, de déshydratation et d'épuisement. Il est recommandé de faire des pauses régulières, de s'hydrater et de surveiller sa température corporelle."
        },
        {
          situation: "Terry boit de l'alcool sur un estomac vide pour 'sentir les effets plus vite'.",
          riskLevel: 2,
          explanation: "Boire à jeun accélère l'absorption de l'alcool et intensifie ses effets, augmentant les risques d'intoxication rapide, de comportements imprudents et de malaises. Il est préférable de manger avant ou pendant la consommation d'alcool."
        }
      ],
      mediumHardSituations: [
        {
          situation: "Camille consomme régulièrement de la MDMA tous les week-ends depuis 2 mois.",
          riskLevel: 3,
          explanation: "La consommation fréquente de MDMA épuise les réserves de sérotonine du cerveau. Il est recommandé d'attendre au minimum 6 semaines entre les prises pour limiter les risques de dépression et de neurotoxicité."
        },
        {
          situation: "Charlie a bu beaucoup d'alcool et décide de prendre du GHB/GBL pour 'adoucir' sa soirée.",
          riskLevel: 3,
          explanation: "L'association alcool et GHB/GBL est extrêmement dangereuse et peut entraîner une dépression respiratoire sévère, un coma, voire un arrêt cardiaque. Cette combinaison est l'une des plus risquées."
        },
        {
          situation: "Sam prend un médicament sur ordonnance et consomme de l'alcool sans avoir vérifié les potentielles interactions.",
          riskLevel: 3,
          explanation: "Les interactions entre médicaments et substances psychoactives peuvent être dangereuses, voire létales. Il est crucial de se renseigner auprès d'un professionnel de santé avant de consommer de l'alcool avec des médicaments."
        },
        {
          situation: "Jordan consomme une nouvelle substance sans avoir fait de recherches sur ses effets et ses risques potentiels.",
          riskLevel: 3,
          explanation: "Consommer une substance inconnue sans information préalable expose à de nombreux risques : surdosage, effets indésirables graves, interactions dangereuses avec d'autres substances, etc."
        },
        {
          situation: "Jamie prend de la cocaïne et boit de l'alcool en même temps pour 'prolonger les effets'.",
          riskLevel: 3,
          explanation: "Cette combinaison forme du cocaéthylène dans l'organisme, substance plus toxique pour le cœur et le foie que la cocaïne seule, et prolonge sa durée d'action, augmentant les risques cardiaques et la dépendance."
        },
        {
          situation: "Remy partage une paille pour sniffer avec ses amis lors d'une soirée.",
          riskLevel: 3,
          explanation: "Le partage de matériel de consommation comme les pailles peut transmettre diverses infections (hépatites, infections respiratoires). Il est recommandé d'utiliser du matériel personnel à usage unique."
        },
        {
          situation: "Alex prend régulièrement des antidépresseurs et décide d'essayer de la MDMA sans en parler à son médecin.",
          riskLevel: 3,
          explanation: "Les antidépresseurs (notamment les ISRS/IRSN) peuvent interagir dangereusement avec la MDMA, soit en bloquant ses effets soit en provoquant un syndrome sérotoninergique potentiellement mortel. Une consultation médicale est indispensable."
        },
        {
          situation: "Luca mélange différentes catégories de drogues (stimulants, dépresseurs et hallucinogènes) en une soirée pour 'expérimenter'.",
          riskLevel: 3,
          explanation: "Mélanger des substances aux effets opposés (comme stimulants et dépresseurs) est particulièrement risqué, pouvant masquer les signaux d'alarme d'une surdose, stresser le système cardiovasculaire et créer des interactions imprévisibles."
        },
        {
          situation: "Val prend de la cocaïne tous les jours depuis deux semaines.",
          riskLevel: 3,
          explanation: "La consommation quotidienne de cocaïne entraîne rapidement une dépendance, des risques cardiovasculaires élevés, des troubles psychologiques (paranoïa) et une détérioration de la santé générale."
        },
        {
          situation: "Jordan a bu beaucoup d'alcool et décide de prendre des benzodiazépines pour diminuer l'anxiété ressentie.",
          riskLevel: 3,
          explanation: "La combinaison alcool et benzodiazépines est extrêmement dangereuse car les deux substances potentialisent mutuellement leurs effets dépresseurs sur le système nerveux central, augmentant fortement les risques de dépression respiratoire et de coma."
        },
        {
          situation: "Léo a pris des champignons psychédéliques alors qu'il traverse une période difficile avec des pensées dépressives.",
          riskLevel: 3,
          explanation: "Les psychédéliques peuvent amplifier l'état émotionnel préexistant. Les consommer pendant une période de fragilité psychologique augmente significativement les risques de bad trip, d'anxiété intense ou d'aggravation des symptômes dépressifs."
        },
        {
          situation: "Taylor achète une nouvelle pilule d'ecstasy qui a la même apparence qu'une pilule qu'il a déjà prise auparavant.",
          riskLevel: 3,
          explanation: "Se fier à l'apparence d'une pilule est très risqué. Deux pilules identiques visuellement peuvent contenir des substances et dosages complètement différents. Seul un test de dépistage peut déterminer le contenu réel."
        },
        {
          situation: "Alex consomme des opioïdes seul, sans personne à proximité.",
          riskLevel: 3,
          explanation: "Consommer des opioïdes seul est très risqué car en cas de surdose, personne ne pourra intervenir ou appeler les secours. Idéalement, il faudrait toujours être accompagné et disposer de naloxone à proximité."
        },
        {
          situation: "Casey a tellement bu qu'il ne se souvient plus de ce qui s'est passé durant la soirée (blackout alcoolique).",
          riskLevel: 3,
          explanation: "Un blackout alcoolique indique une intoxication sévère, associée à des risques immédiats (accidents, coma éthylique) et à long terme (troubles neurocognitifs). C'est un signe que la consommation a dépassé les limites sécuritaires."
        },
        {
          situation: "Noa prend des médicaments pour l'anxiété non prescrits, achetés sur internet.",
          riskLevel: 3,
          explanation: "Acheter des médicaments en ligne sans prescription expose à de nombreux risques : produits contrefaits, dosages incorrects, substances différentes de celles annoncées, absence de suivi médical pour les effets secondaires ou les interactions."
        },
        {
          situation: "Léa a pris du LSD puis doit faire face à une situation stressante imprévue (conflit, mauvaise nouvelle).",
          riskLevel: 3,
          explanation: "Les situations stressantes ou émotionnellement chargées peuvent considérablement amplifier l'anxiété et conduire à des expériences très négatives sous psychédéliques. L'environnement psychologique (set) est aussi important que l'environnement physique (setting)."
        },
        {
          situation: "Alex a pris des champignons psychédéliques alors qu'il a des antécédents personnels ou familiaux de troubles psychotiques.",
          riskLevel: 3,
          explanation: "Les psychédéliques peuvent déclencher ou aggraver des épisodes psychotiques chez les personnes prédisposées génétiquement. Les antécédents personnels ou familiaux de psychose, schizophrénie ou trouble bipolaire constituent une contre-indication majeure."
        },
        {
          situation: "Drew mélange plusieurs substances différentes sans connaître leurs interactions potentielles.",
          riskLevel: 3,
          explanation: "Mélanger des substances sans connaître leurs interactions peut engendrer des effets imprévisibles, potentiellement dangereux voire mortels. Certaines combinaisons (comme MDMA et IMAO) peuvent provoquer des syndromes graves nécessitant une hospitalisation."
        },
        {
          situation: "Robin a consommé du cannabis et s'apprête à conduire 2 heures plus tard.",
          riskLevel: 2,
          explanation: "Les effets du cannabis peuvent persister plusieurs heures. Bien que 2 heures soient passées, les capacités de réaction et la coordination peuvent encore être altérées, augmentant les risques d'accident."
        },
        {
          situation: "Morgan a acheté ses substances sur le darknet en vérifiant les avis et la réputation du vendeur.",
          riskLevel: 2,
          explanation: "Bien que les avis peuvent donner une indication, ils ne garantissent pas la qualité ou la sécurité du produit. Il reste nécessaire de tester la substance, car même un vendeur bien noté peut vendre un produit dangereux."
        },
        {
          situation: "Sam a un environnement bruyant, surpeuplé et inconnu après avoir pris du LSD.",
          riskLevel: 2,
          explanation: "Un environnement inconfortable, chaotique ou stressant augmente considérablement les risques de bad trip sous psychédéliques. Idéalement, l'environnement devrait être calme, sécurisant et familier, avec des personnes de confiance."
        },
        {
          situation: "Morgan mélange alcool et cannabis au cours de la même soirée pour 'mieux planer'.",
          riskLevel: 2,
          explanation: "L'association alcool-cannabis intensifie les effets des deux substances, augmentant les risques de nausées, vomissements, 'white-out' (malaise), confusion et amnésie. La prise d'alcool avant le cannabis augmente particulièrement l'absorption du THC."
        },
        {
          situation: "Sasha pratique le 'chemsex' mais a prévu du matériel stérile en quantité suffisante et des préservatifs.",
          riskLevel: 2,
          explanation: "Bien que le matériel stérile et les préservatifs réduisent les risques infectieux, le chemsex comporte d'autres risques : altération du jugement pouvant conduire à des comportements sexuels plus risqués, surdosage, interactions médicamenteuses, etc."
        },
        {
          situation: "Jamie conduit le lendemain matin après avoir consommé de la MDMA tard dans la nuit.",
          riskLevel: 2,
          explanation: "Les effets résiduels de la MDMA (fatigue, troubles de l'attention, temps de réaction ralenti) peuvent persister plusieurs heures après la fin des effets principaux, augmentant les risques d'accident. Un délai plus long serait préférable."
        },
        {
          situation: "Jesse prend régulièrement des anti-inflammatoires pour soulager des douleurs chroniques et consomme de l'alcool le week-end.",
          riskLevel: 2,
          explanation: "La consommation régulière d'anti-inflammatoires avec de l'alcool augmente les risques de saignements gastro-intestinaux et de dommages hépatiques. Cette combinaison devrait être évitée ou strictement limitée."
        }
      ]
    };
  },
  mounted() {
    console.log('🔧 Composant monté - État initial:', {
      levelSelected: this.levelSelected,
      gameStarted: this.gameStarted,
      gameFinished: this.gameFinished
    });
  },
  computed: {
    currentLevelData() {
      return this.levels[this.selectedLevel] || {};
    },
    currentSituation() {
      return this.currentSituations[this.currentSituationIndex];
    },
    isCorrect() {
      return this.selectedRisk === this.currentSituation.riskLevel;
    },
    isPartiallyCorrect() {
      return Math.abs(this.selectedRisk - this.currentSituation.riskLevel) === 1;
    },
    isLastSituation() {
      return this.currentSituationIndex === this.currentSituations.length - 1;
    }
  },
  methods: {
    selectLevel(level) {
      console.log('🎮 Niveau sélectionné:', level);
      this.selectedLevel = level;
      this.levelSelected = true;
      
      // Charger les situations selon le niveau
      if (level === 'easy-medium') {
        this.currentSituations = [...this.easyMediumSituations];
      } else {
        this.currentSituations = [...this.mediumHardSituations];
      }
      
      console.log('📋 Situations chargées:', this.currentSituations.length);
      
      // Lancer directement le jeu
      this.startGame();
    },
    goBackToLevelSelection() {
      this.levelSelected = false;
      this.selectedLevel = null;
      this.gameStarted = false;
      this.currentSituations = [];
      this.currentSituationIndex = 0;
      this.selectedRisk = null;
      this.answerSubmitted = false;
      this.score = 0;
      this.correctAnswers = 0;
      this.partiallyCorrectAnswers = 0;
      this.incorrectAnswers = 0;
    },
    startGame() {
      console.log('🚀 Démarrage du jeu');
      this.gameStarted = true;
      this.shuffleSituations();
    },
    shuffleSituations() {
      // Mélanger les situations pour plus de variété
      for (let i = this.currentSituations.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.currentSituations[i], this.currentSituations[j]] = [this.currentSituations[j], this.currentSituations[i]];
      }
    },
    selectRisk(risk) {
      this.selectedRisk = risk;
    },
    submitAnswer() {
      this.answerSubmitted = true;
      
      // Calcul du score
      if (this.isCorrect) {
        this.score += 10;
        this.correctAnswers++;
      } else if (this.isPartiallyCorrect) {
        this.score += 5;
        this.partiallyCorrectAnswers++;
      } else {
        this.incorrectAnswers++;
      }
    },
    nextSituation() {
      if (this.isLastSituation) {
        this.gameFinished = true;
      } else {
        this.currentSituationIndex++;
        this.selectedRisk = null;
        this.answerSubmitted = false;
      }
    },
    resetGame() {
      this.levelSelected = false;
      this.selectedLevel = null;
      this.gameStarted = false;
      this.gameFinished = false;
      this.currentSituationIndex = 0;
      this.selectedRisk = null;
      this.answerSubmitted = false;
      this.score = 0;
      this.correctAnswers = 0;
      this.partiallyCorrectAnswers = 0;
      this.incorrectAnswers = 0;
      this.currentSituations = [];
    },
    goToHome() {
      this.$router.push('/mini-jeux');
    },
    getFeedbackIcon() {
      if (this.isCorrect) return '✓';
      if (this.isPartiallyCorrect) return '↔️';
      return '✗';
    },
    getFeedbackText() {
      if (this.isCorrect) return 'Correct !';
      if (this.isPartiallyCorrect) return 'Presque !';
      return 'Incorrect';
    },
    getRiskLabel(value) {
      const risk = this.riskLevels.find(r => r.value === value);
      return risk ? risk.label : '';
    },
    getRiskClass(value) {
      const risk = this.riskLevels.find(r => r.value === value);
      return risk ? risk.class : '';
    },
    getScoreClass() {
      const percentage = (this.score / this.maxScore) * 100;
      if (percentage >= 80) return 'excellent';
      if (percentage >= 60) return 'good';
      if (percentage >= 40) return 'average';
      return 'poor';
    },
    getScoreMessage() {
      const percentage = (this.score / this.maxScore) * 100;
      if (percentage >= 80) return 'Excellent !';
      if (percentage >= 60) return 'Bien joué !';
      if (percentage >= 40) return 'Pas mal !';
      return 'À améliorer';
    },
    getFinalMessage() {
      const percentage = (this.score / this.maxScore) * 100;
      if (percentage >= 80) {
        return "Bravo ! Vous avez une excellente compréhension des pratiques de réduction des risques.";
      } else if (percentage >= 60) {
        return "Bien joué ! Vous avez de bonnes connaissances en réduction des risques, mais il y a encore quelques points à approfondir.";
      } else if (percentage >= 40) {
        return "Vous avez des bases en réduction des risques, mais n'hésitez pas à vous informer davantage pour améliorer vos connaissances.";
      } else {
        return "La réduction des risques est un sujet complexe. N'hésitez pas à consulter les ressources disponibles pour en apprendre plus.";
      }
    }
  }
};
</script>

<style scoped>
.trivia-container {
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

/* Level Selection */
.level-selection {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow);
}

.level-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.level-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.03));
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.level-card:hover {
  transform: translateY(-5px);
  border-color: var(--primary-color);
  box-shadow: 0 8px 25px rgba(93, 105, 227, 0.2);
}

.level-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.level-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--light-text);
  margin-bottom: 0.8rem;
}

.level-description {
  font-size: 0.9rem;
  color: var(--dim-text);
  line-height: 1.5;
  margin-bottom: 1rem;
}

.level-badge {
  display: inline-block;
  background-color: var(--primary-color);
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Start Screen */
.start-screen {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow);
}

.selected-level-info {
  background: linear-gradient(135deg, rgba(93, 105, 227, 0.1), rgba(93, 105, 227, 0.05));
  border: 1px solid rgba(93, 105, 227, 0.3);
  border-radius: var(--border-radius);
  padding: 1.2rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.selected-level-info h3 {
  color: var(--primary-color);
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.selected-level-info p {
  color: var(--dim-text);
  font-size: 0.9rem;
  margin: 0;
}

.intro-text {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  color: var(--dim-text);
}

.game-rules {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1.2rem;
  margin-bottom: 1.5rem;
}

.game-rules h3 {
  font-size: 1.1rem;
  margin-bottom: 0.8rem;
  color: var(--light-text);
}

.game-rules p {
  font-size: 0.9rem;
  margin-bottom: 0.8rem;
  color: var(--dim-text);
}

.game-rules ul {
  padding-left: 1.5rem;
  font-size: 0.9rem;
  color: var(--dim-text);
}

.game-rules ul li {
  margin-bottom: 0.5rem;
}

.scoring-info {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1rem;
  margin-top: 1rem;
}

.scoring-info p {
  margin: 0.5rem 0;
  font-size: 0.9rem;
  color: var(--light-text);
}

.scoring-info ul {
  margin: 0.5rem 0;
  padding-left: 1.2rem;
}

.scoring-info ul li {
  font-size: 0.85rem;
  color: var(--dim-text);
  margin-bottom: 0.3rem;
}

.score-points {
  color: var(--primary-color);
  font-weight: 600;
}

.action-buttons {
  display: flex;
  gap: 1.2rem;
  margin-top: 1.5rem;
}

.start-button {
  background: linear-gradient(135deg, var(--primary-color), #4a56c9);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 1rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  flex: 1;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(93, 105, 227, 0.3);
}

.start-button:hover {
  background: linear-gradient(135deg, #4a56c9, #3742fa);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(93, 105, 227, 0.4);
}

.start-button:active {
  transform: translateY(0);
}

.back-button {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.08));
  color: var(--light-text);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius);
  padding: 1.1rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  flex: 1;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  position: relative;
  overflow: hidden;
  min-height: 50px;
}

.back-button:hover {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.12));
  border-color: rgba(255, 255, 255, 0.35);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.back-button:active {
  transform: translateY(0);
}

.back-icon {
  font-size: 1.3rem;
  transition: transform 0.3s ease;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  font-weight: bold;
}

.back-button:hover .back-icon {
  transform: translateX(-3px);
}

.back-button span {
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* Game Content */
.game-content {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
}

.progress-bar {
  margin-bottom: 1.5rem;
}

.progress-text {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: var(--dim-text);
  margin-bottom: 0.5rem;
}

.progress-track {
  height: 8px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: var(--primary-color);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.situation-card {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  margin-bottom: 1rem;
}

.situation-text {
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  color: var(--light-text);
}

.risk-options {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.risk-button {
  flex: 1;
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s;
}

.risk-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.risk-button.selected {
  border-color: var(--primary-color);
  background-color: rgba(93, 105, 227, 0.1);
}

.risk-icon {
  font-size: 1.8rem;
  margin-bottom: 0.5rem;
}

.risk-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--light-text);
}

.risk-low {
  color: #4CAF50;
}

.risk-medium {
  color: #FF9800;
}

.risk-high {
  color: #F44336;
}

.feedback {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1.2rem;
  margin: 1.5rem 0;
}

.feedback-header {
  display: flex;
  align-items: center;
  margin-bottom: 0.8rem;
}

.feedback-icon {
  font-size: 1.5rem;
  margin-right: 0.8rem;
}

.feedback-result {
  font-size: 1.1rem;
  font-weight: 600;
}

.correct .feedback-header {
  color: #4CAF50;
}

.partially-correct .feedback-header {
  color: #FF9800;
}

.incorrect .feedback-header {
  color: #F44336;
}

.correct-answer {
  font-size: 0.9rem;
  margin-bottom: 0.8rem;
  color: var(--dim-text);
}

.feedback-explanation {
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--dim-text);
}

.submit-button, .next-button {
  width: 100%;
  padding: 0.8rem;
  border: none;
  border-radius: var(--border-radius);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 1rem;
}

.submit-button {
  background-color: var(--primary-color);
  color: white;
}

.submit-button:hover {
  background-color: #4a56c9;
}

.submit-button:disabled {
  background-color: rgba(93, 105, 227, 0.5);
  cursor: not-allowed;
}

.next-button {
  background-color: var(--secondary-color);
  color: white;
}

.next-button:hover {
  background-color: #637ce0;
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
}

.results-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.results-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.results-title {
  font-size: 1.5rem;
  font-weight: 700;
}

.score-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2rem;
}

.score-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 1rem;
  background-color: rgba(255, 255, 255, 0.1);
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

.score-text {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--light-text);
}

.results-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 2rem;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 0.8rem;
  color: var(--dim-text);
  margin-bottom: 0.3rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--light-text);
}

.results-message {
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  padding: 1rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.results-message p {
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--dim-text);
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

@media (max-width: 600px) {
  .level-cards {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .level-card {
    padding: 1.2rem;
  }
  
  .level-icon {
    font-size: 2.5rem;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 0.8rem;
  }
  
  .back-button, .start-button {
    padding: 1rem;
    font-size: 1rem;
    min-height: 48px;
  }
  
  .back-icon {
    font-size: 1.2rem;
  }
  
  .back-button span {
    font-size: 1rem;
  }
  
  .risk-options {
    flex-direction: column;
  }
  
  .results-stats {
    flex-direction: column;
    gap: 1rem;
  }
}
</style> 