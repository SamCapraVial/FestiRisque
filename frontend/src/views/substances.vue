<template>
  <div class="substances-container">
    <div class="header-card">
      <h1 class="page-title">Substances</h1>
      <p class="page-subtitle">Information pour une consommation à moindre risque</p>
    </div>

    <div class="search-container">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Rechercher une substance..." 
          class="search-input"
        />
      </div>
      
      <div class="category-filter">
        <select 
          v-model="selectedCategory" 
          @change="filterByCategory"
          class="category-dropdown"
        >
          <option value="">Toutes les catégories</option>
          <option v-for="tag in availableTags" :key="tag" :value="tag">
            {{ tag }}
          </option>
        </select>
        <button 
          v-if="selectedCategory" 
          @click="clearCategoryFilter" 
          class="clear-category-button"
        >
          ✕
        </button>
      </div>
    </div>

    <div class="substances-grid">
      <div 
        v-for="substance in filteredSubstances" 
        :key="substance.name"
        class="substance-card"
        @click="selectSubstance(substance.name)"
        :class="{'selected': selectedSubstance === substance.name}"
      >
        <div class="substance-color-bar" :style="{ backgroundColor: substance.color }"></div>
        <div class="substance-content">
          <div class="substance-icon" :style="{ backgroundColor: substance.color }">
            {{ substance.name.charAt(0) }}
          </div>
          <div class="substance-info">
            <h3 class="substance-name">{{ substance.name }}</h3>
            <div class="substance-tags">
              <span v-for="tag in substance.tags.slice(0, 2)" :key="tag" class="substance-tag">
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="filteredSubstances.length === 0" class="empty-state">
      <div class="empty-icon">🔎</div>
      <p class="empty-text">Aucune substance trouvée</p>
      <button @click="resetFilters" class="reset-button">Réinitialiser</button>
    </div>

    <!-- Substance detail modal -->
    <div 
      v-if="selectedSubstance" 
      class="substance-detail-overlay"
      @click="closeDetail"
    >
      <div 
        class="substance-detail" 
        @click.stop
        v-if="currentSubstance"
      >
        <div class="detail-header" :style="{ backgroundColor: currentSubstance.color + '22' }">
          <div class="substance-icon large" :style="{ backgroundColor: currentSubstance.color }">
            {{ currentSubstance.name.charAt(0) }}
          </div>
          <div class="detail-title">
            <h2>{{ currentSubstance.name }}</h2>
            <div class="substance-tags">
              <span v-for="tag in currentSubstance.tags" :key="tag" class="substance-tag">
                {{ tag }}
              </span>
            </div>
          </div>
          <button class="close-button" @click="selectedSubstance = ''">
            ×
          </button>
        </div>

        <div class="detail-content">
          <div class="detail-section warning">
            <div class="section-icon">⚠️</div>
            <div class="section-content">
              <h3>Important</h3>
              <p>{{ currentSubstance.warning }}</p>
            </div>
          </div>

          <div class="detail-section duration">
            <div class="section-icon">⏱️</div>
            <div class="section-content">
              <h3>Durée</h3>
              <p>{{ currentSubstance.duration }}</p>
            </div>
          </div>

          <div class="tabs">
            <button 
              class="tab-button" 
              :class="{ active: activeTab === 'effets' }" 
              @click="activeTab = 'effets'"
            >
              Effets
            </button>
            <button 
              class="tab-button" 
              :class="{ active: activeTab === 'risques' }" 
              @click="activeTab = 'risques'"
            >
              Risques
            </button>
            <button 
              class="tab-button" 
              :class="{ active: activeTab === 'interactions' }" 
              @click="activeTab = 'interactions'"
            >
              Interactions
            </button>
            <button 
              class="tab-button" 
              :class="{ active: activeTab === 'urgence' }" 
              @click="activeTab = 'urgence'"
            >
              Urgence
            </button>
            <button 
              v-if="currentSubstance.antidotes && currentSubstance.antidotes.length > 0"
              class="tab-button" 
              :class="{ active: activeTab === 'antidotes' }" 
              @click="activeTab = 'antidotes'"
            >
              Antidotes
            </button>
          </div>

          <div class="tab-content">
            <div v-show="activeTab === 'effets'" class="tab-pane effets">
              <ul class="info-list">
                <li v-for="effet in currentSubstance.effets" :key="effet">{{ effet }}</li>
              </ul>
            </div>

            <div v-show="activeTab === 'risques'" class="tab-pane risques">
              <ul class="info-list">
                <li v-for="risque in currentSubstance.risques" :key="risque">{{ risque }}</li>
              </ul>
            </div>

            <div v-show="activeTab === 'interactions'" class="tab-pane interactions">
              <div class="interaction-table" v-if="currentSubstance.interactions">
                <div v-for="(risk, substance) in currentSubstance.interactions" :key="substance" class="interaction-row">
                  <div class="interaction-substance">{{ substance }}</div>
                  <div :class="['interaction-risk', 'risk-' + risk.level]">
                    {{ risk.text }}
                  </div>
                </div>
              </div>
              <ul class="info-list" v-if="currentSubstance.conseils">
                <li v-for="conseil in currentSubstance.conseils" :key="conseil">{{ conseil }}</li>
              </ul>
            </div>

            <div v-show="activeTab === 'urgence'" class="tab-pane urgence">
              <ul class="info-list urgence">
                <li v-for="urgence in currentSubstance.urgence" :key="urgence">{{ urgence }}</li>
              </ul>
            </div>

            <div v-show="activeTab === 'antidotes'" class="tab-pane antidotes">
              <ul class="info-list antidotes">
                <li v-for="antidote in currentSubstance.antidotes" :key="antidote">{{ antidote }}</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="detail-footer">
          <button class="close-detail-button" @click="selectedSubstance = ''">
            Fermer
          </button>
        </div>
      </div>
    </div>

    <div class="disclaimer">
      <p>Ces informations sont fournies à titre éducatif uniquement.</p>
      <p>En cas d'urgence, appelez le 15 ou le 112.</p>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      selectedSubstance: '',
      activeTab: 'effets',
      searchQuery: '',
      selectedCategory: '',
      substances: [
        {
          name: 'MDMA',
          color: '#E83F6F',
          tags: ['Empatogène', 'Stimulant'],
          duration: '4-6 heures',
          warning: 'Le MDMA peut épuiser les réserves de sérotonine. Espacez les prises d\'au moins 6 semaines.',
          effets: [
            'Euphorie intense',
            'Empathie accrue et connexion sociale',
            'Energie et éveil',
            'Sensations tactiles amplifiées',
            'Diminution des inhibitions sociales'
          ],
          risques: [
            'Déshydratation et hyperthermie',
            'Neurotoxicité à doses élevées ou usage fréquent',
            'Hyponatrémie (si consommation excessive d\'eau)',
            'Dépression post-MDMA ("Tuesday Blues")',
            'Bruxisme (grincement des dents)'
          ],
          conseils: [
            'Doser avec précision (1-1.5mg/kg)',
            'Boire de l\'eau régulièrement (500ml/h maximum)',
            'Faire des pauses dans un espace frais',
            'Attendre minimum 6 semaines entre chaque prise',
            'Tester votre substance (kit de test)',
            'Éviter de mélanger avec d\'autres substances'
          ],
          urgence: [
            'Si hyperthermie : rafraîchir immédiatement la personne',
            'Si déshydratation : réhydrater progressivement',
            'Si convulsions : Position Latérale de Sécurité (PLS)',
            'Si forte anxiété : espace calme, respiration lente',
            'Si inconscience : appeler le 15/112 immédiatement'
          ],
          antidotes: [
            'Pas d\'antidote spécifique',
            'Traitement médical symptomatique en cas d\'urgence',
            'Benzodiazépines pour les convulsions ou l\'agitation extrême',
            'Refroidissement corporel pour l\'hyperthermie'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque élevé - Déshydratation accrue' },
            'ISRS/Antidépresseurs': { level: 'medium', text: 'Risque modéré - Effets atténués, risque sérotoninergique à surveiller' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Stress cardiovasculaire' },
            'Cannabis': { level: 'medium', text: 'Risque modéré - Peut masquer les signes d\'alerte' }
          }
        },
        {
          name: 'Kétamine',
          color: '#9C27B0',
          tags: ['Dissociatif', 'Anesthésique'],
          duration: '1-2 heures',
          warning: 'La kétamine peut causer une dépendance psychologique. L\'usage régulier peut provoquer des problèmes urinaires graves (cystite).',
          effets: [
            'Dissociation et détachement du corps',
            'Expériences "hors du corps" (K-hole à hautes doses)',
            'Distorsion de la perception du temps et de l\'espace',
            'Effet anesthésique et analgésique',
            'Sensations de flottement et légèreté'
          ],
          risques: [
            'Troubles de la coordination et risque de blessures',
            'Dommages à la vessie et problèmes urinaires (usage régulier)',
            'Dépendance psychologique',
            'Problèmes cognitifs avec usage chronique',
            'Nausées et vomissements'
          ],
          conseils: [
            'Éviter de consommer debout ou dans des environnements non sécurisés',
            'Ne pas mélanger avec d\'autres dépresseurs (alcool, GHB, opioïdes)',
            'Commencer par de petites doses et attendre les effets',
            'Avoir une personne sobre présente',
            'Limiter la fréquence d\'usage pour prévenir les problèmes urinaires'
          ],
          urgence: [
            'Si perte de conscience: PLS et surveillance',
            'Si difficulté respiratoire: position semi-assise et appel 15',
            'Si vomissements: éviter l\'étouffement',
            'Si agitation extrême: environnement calme, peu stimulant',
            'Ne jamais laisser seule une personne fortement dissociée'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque élevé - Dépression respiratoire, vomissements' },
            'Opioïdes': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Hypertension, arythmie cardiaque' },
            'Cocaïne': { level: 'medium', text: 'Risque modéré - Hypertension, arythmie cardiaque' },
            'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire' }
          }
        },
        {
          name: '2C-B',
          color: '#8BC34A',
          tags: ['Psychédélique', 'Empatogène'],
          duration: '4-6 heures',
          warning: 'Substance puissante à doser avec précision. Les effets peuvent varier considérablement selon la dose et l\'individu.',
          effets: [
            'Hallucinations visuelles colorées',
            'Sensations tactiles amplifiées',
            'Effets empatogènes similaires au MDMA à faibles doses',
            'Synesthésie (mélange des sens)',
            'Modification de la perception corporelle'
          ],
          risques: [
            'Anxiété et crises de panique',
            'Nausées et inconfort gastrique',
            'Vasoconstriction et hypertension',
            'Expériences psychologiquement difficiles à hautes doses',
            'Flashbacks (HPPD) dans de rares cas'
          ],
          conseils: [
            'Doser avec une balance de précision (milligrammes)',
            'Commencer par une faible dose (10-15mg)',
            'Environnement confortable et sécurisé',
            'Avoir un accompagnant sobre et expérimenté',
            'Espacer les sessions pour éviter la tolérance'
          ],
          urgence: [
            'Si anxiété intense: espace calme, respiration profonde',
            'Si signes vitaux préoccupants: appeler le 15',
            'Si crise de panique: réconfort verbal, réassurance',
            'En cas d\'hypertension sévère: position semi-assise',
            'Si psychose: environnement calme, intervention médicale'
          ],
          interactions: {
            'ISRS': { level: 'medium', text: 'Risque moyen - Effets potentiellement diminués' },
            'MAOIs': { level: 'high', text: 'Risque élevé - Potentialisation dangereuse' },
            'Lithium': { level: 'high', text: 'Risque élevé - Convulsions et psychose' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Hypertension' }
          }
        },
        {
          name: 'DMT',
          color: '#FF5722',
          tags: ['Psychédélique', 'Enthéogène'],
          duration: '15-30 minutes (fumée), 4-6 heures (ayahuasca)',
          warning: 'Expérience psychédélique intense, souvent décrite comme la plus puissante. Préparation psychologique indispensable.',
          effets: [
            'Hallucinations visuelles géométriques intenses',
            'Sentiment de transcendance ou d\'expérience mystique',
            'Altération profonde de la perception de la réalité',
            'Sensation de contact avec des entités',
            'Distorsion complète du temps et de l\'espace'
          ],
          risques: [
            'Expériences terrifiantes ("bad trip")',
            'Anxiété intense et attaques de panique',
            'Désorientations temporaires',
            'Élévation de la pression sanguine et rythme cardiaque',
            'Déclenchement de troubles psychologiques latents'
          ],
          conseils: [
            'Environnement calme, confortable et sécurisé',
            'Présence d\'un "gardien" sobre et expérimenté',
            'Préparation psychologique et intention claire',
            'État d\'esprit positif et stable avant la prise',
            'Éviter tout mélange avec d\'autres substances'
          ],
          urgence: [
            'Rassurer et rester calme - les effets sont brefs (DMT fumée)',
            'Environnement calme avec stimuli réduits',
            'Respiration guidée en cas d\'anxiété',
            'Si prise en ayahuasca et vomissements: position adaptée',
            'Si signes vitaux préoccupants: appeler le 15'
          ],
          antidotes: [
            'Pas d\'antidote spécifique',
            'Benzodiazépines peuvent atténuer l\'anxiété (sous supervision médicale)'
          ],
          interactions: {
            'MAOIs': { level: 'high', text: 'Risque élevé avec DMT fumée - Dans l\'ayahuasca c\'est nécessaire mais dosé' },
            'ISRS': { level: 'medium', text: 'Risque moyen - Effets potentiellement réduits' },
            'Lithium': { level: 'high', text: 'Risque élevé - Convulsions potentielles' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Hypertension, anxiété' }
          }
        },
        {
          name: 'LSD',
          color: '#7E77F6',
          tags: ['Psychédélique', 'Hallucinogène'],
          duration: '8-12 heures',
          warning: 'Le set (état d\'esprit) et le setting (environnement) sont cruciaux pour réduire les risques de bad trip.',
          effets: [
            'Hallucinations visuelles et auditives',
            'Synesthésie (mélange des sens)',
            'Altération de la perception du temps',
            'Introspection profonde',
            'Pensées philosophiques et créatives'
          ],
          risques: [
            'Bad trips (expériences effrayantes ou angoissantes)',
            'Flashbacks (HPPD)',
            'Déclenchement de troubles psychiatriques latents',
            'Idées paranoïaques temporaires',
            'Jugement altéré et prise de risque'
          ],
          conseils: [
            'Set & Setting: environnement calme et état d\'esprit positif',
            'Avoir un trip-sitter de confiance',
            'Débuter avec de petites doses',
            'Réserver une journée entière + lendemain pour récupérer',
            'Éviter en cas d\'antécédents psychiatriques personnels ou familiaux',
            'Tester votre substance (kit de test)'
          ],
          urgence: [
            'Rester calme et rappeler que les effets sont temporaires',
            'Changer d\'environnement si besoin (plus calme)',
            'Respiration profonde et relaxation',
            'Eviter la contention physique sauf danger imminent',
            'Ne pas laisser seul en cas de détresse'
          ],
          antidotes: [
            'Benzodiazépines en cas de "bad trip" sévère (sous supervision médicale)',
            'Pas d\'antidote spécifique annulant les effets',
            'Environnement calme et rassurant comme "antidote psychologique"'
          ],
          interactions: {
            'Lithium': { level: 'high', text: 'Risque élevé - Convulsions' },
            'ISRS': { level: 'medium', text: 'Risque moyen - Effet atténué' },
            'Cannabis': { level: 'medium', text: 'Risque moyen - Intensification forte' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété accrue' }
          }
        },
        {
          name: 'Cocaïne',
          color: '#FF5252',
          tags: ['Stimulant'],
          duration: '30-60 minutes',
          warning: 'La cocaïne peut être fortement addictive et présente des risques cardiovasculaires importants.',
          effets: [
            'Euphorie et sensation de bien-être',
            'Augmentation de l\'énergie et de la vigilance',
            'Confiance en soi exacerbée',
            'Diminution de l\'appétit',
            'Hyperactivité et loquacité'
          ],
          risques: [
            'Problèmes cardiovasculaires (arythmie, hypertension, infarctus)',
            'Dommages nasaux (sniff) et respiratoires (inhalation)',
            'Anxiété, paranoïa et psychose à forte dose',
            'Dépendance psychologique rapide',
            'Crash (descente) psychologiquement difficile'
          ],
          conseils: [
            'Éviter l\'usage régulier',
            'Ne pas mélanger avec l\'alcool (formation de cocaéthylène toxique)',
            'Utiliser du matériel propre pour sniffer',
            'Rester hydraté mais sans excès',
            'Prévoir du temps de repos après usage'
          ],
          urgence: [
            'Si douleurs thoraciques ou palpitations : appeler le 15',
            'Si hyperventilation : respiration lente et contrôlée',
            'Si anxiété sévère : environnement calme et rassurant',
            'Si hyperthermie : rafraîchir et hydrater',
            'Si convulsions : dégager l\'espace et PLS'
          ],
          antidotes: [
            'Benzodiazépines pour l\'agitation et l\'hypertension (sous supervision médicale)',
            'Bêta-bloquants pour les symptômes cardiovasculaires (uniquement par les médecins)',
            'Traitement médical symptomatique en cas de surdose'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque élevé - Formation de cocaéthylène (toxique)' },
            'MDMA': { level: 'high', text: 'Risque élevé - Stress cardiovasculaire extrême' },
            'Opioïdes': { level: 'high', text: 'Risque élevé - Speedball, risque d\'overdose' },
            'Beta-bloquants': { level: 'high', text: 'Risque élevé - Déséquilibre sympathique/parasympathique' }
          }
        },
        {
          name: 'Cannabis',
          color: '#66BB6A',
          tags: ['Psychédélique léger', 'Dépresseur'],
          duration: '2-4 heures',
          warning: 'Peut aggraver ou déclencher des troubles anxieux ou psychotiques chez les personnes prédisposées.',
          effets: [
            'Relaxation et euphorie légère',
            'Perceptions sensorielles amplifiées',
            'Altération du temps et de l\'espace',
            'Augmentation de l\'appétit',
            'Diminution de la coordination'
          ],
          risques: [
            'Troubles de la mémoire à court terme',
            'Anxiété et paranoïa (doses élevées ou souches à fort THC)',
            'Psychose cannabique chez personnes prédisposées',
            'Problèmes respiratoires (si fumé)',
            'Syndrome amotivationnel avec usage chronique'
          ],
          conseils: [
            'Privilégier la vaporisation ou l\'ingestion plutôt que la combustion',
            'Connaître le ratio THC/CBD du produit utilisé',
            'Commencer par de petites doses, surtout avec l\'ingestion',
            'Être dans un environnement sécurisant et confortable',
            'Prévoir du temps et ne pas conduire'
          ],
          urgence: [
            'Si attaque de panique : respiration lente, environnement calme',
            'Si malaise vagal : position allongée, jambes surélevées',
            'Si paranoïa intense : réassurance, environnement familier',
            'Si vomissements après ingestion : surveiller et hydrater',
            'Si symptômes psychotiques persistants : consulter un médecin'
          ],
          antidotes: [
            'CBD pour atténuer les effets anxiogènes du THC',
            'Pas d\'antidote pharmaceutique spécifique',
            'Hydratation et aliments sucrés peuvent aider à diminuer les effets',
            'Repos dans un environnement calme'
          ],
          interactions: {
            'Alcool': { level: 'medium', text: 'Risque moyen - Nausées, vertiges, malaises' },
            'Psychédéliques': { level: 'medium', text: 'Risque moyen - Potentialisation, peut augmenter l\'anxiété' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Tachycardie, anxiété' },
            'Médicaments sédatifs': { level: 'medium', text: 'Risque moyen - Sédation excessive' }
          }
        },
        {
          name: 'GHB/GBL',
          color: '#42A5F5',
          tags: ['Dépresseur', 'Sédatif'],
          duration: '1-3 heures',
          warning: 'Marge très étroite entre dose récréative et surdose. Mesurer précisément, ne jamais redoser trop tôt.',
          effets: [
            'Euphorie et désinhibition',
            'Relaxation musculaire',
            'Augmentation de la libido',
            'Sensations tactiles accrues',
            'Légère euphorie et sociabilité'
          ],
          risques: [
            'Surdose et perte de conscience (G-hole)',
            'Dépression respiratoire',
            'Vomissements avec risque d\'aspiration',
            'Dépendance physique avec usage régulier',
            'Amnésie et vulnérabilité (soumission chimique)'
          ],
          conseils: [
            'Mesurer précisément la dose avec une seringue graduée',
            'Attendre au moins 2h entre chaque prise',
            'Ne jamais mélanger avec l\'alcool ou d\'autres dépresseurs',
            'Diluer le GBL avant consommation (corrosif pur)',
            'Prévenir un ami sobre de votre consommation'
          ],
          urgence: [
            'Si inconscience : PLS et appeler les secours (15)',
            'Si difficulté respiratoire : position semi-assise',
            'Si vomissements : surveiller les voies aériennes',
            'Informer les secours de la substance consommée',
            'Ne pas laisser seul avant récupération complète'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque élevé - Dépression respiratoire, coma' },
            'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire, coma' },
            'Kétamine': { level: 'high', text: 'Risque élevé - Sédation excessive' },
            'Opioïdes': { level: 'high', text: 'Risque élevé - Dépression respiratoire fatale' }
          }
        },
        {
          name: 'Champignons',
          color: '#8D6E63',
          tags: ['Psychédélique', 'Hallucinogène'],
          duration: '4-6 heures',
          warning: 'Comme tous les psychédéliques, l\'environnement et l\'état d\'esprit sont cruciaux pour l\'expérience.',
          effets: [
            'Hallucinations visuelles colorées',
            'Distorsion de la perception du temps/espace',
            'Altération de la pensée et introspection',
            'Rires et euphorie',
            'Sensations corporelles inhabituelles'
          ],
          risques: [
            'Anxiété et paranoïa ("bad trip")',
            'Nausées et troubles digestifs',
            'Déclenchement de troubles psychiatriques latents',
            'Flashbacks (HPPD)',
            'Erreurs d\'identification des champignons (toxicité)'
          ],
          conseils: [
            'Set & Setting: environnement sûr et état d\'esprit positif',
            'Avoir un trip-sitter expérimenté et sobre',
            'Commencer par de faibles doses',
            'Réserver une journée entière sans obligations',
            'S\'assurer de la provenance et de l\'identification'
          ],
          urgence: [
            'Si anxiété ou bad trip : rassurer, environnement calme',
            'Si symptômes physiques inquiétants : consulter',
            'Rappeler que les effets sont temporaires',
            'Techniques de respiration et ancrage',
            'Éviter de résister aux effets, laisser l\'expérience se dérouler'
          ],
          antidotes: [
            'Benzodiazépines en cas de "bad trip" sévère (sous supervision médicale)',
            'Pas d\'antidote spécifique pour la psilocybine',
            'Environnement calme et rassurant comme "antidote psychologique"'
          ],
          interactions: {
            'Lithium': { level: 'high', text: 'Risque élevé - Convulsions' },
            'ISRS': { level: 'medium', text: 'Risque moyen - Effets atténués' },
            'MAOIs': { level: 'high', text: 'Risque élevé - Potentialisation dangeureuse' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété et paranoïa accrues' }
          }
        },
        {
          name: 'Alcool',
          color: '#FF9800',
          tags: ['Dépresseur'],
          duration: '1-4 heures',
          warning: 'Substance légale mais potentiellement très dangereuse. Le sevrage alcoolique peut être mortel.',
          effets: [
            'Désinhibition et sociabilité',
            'Euphorie initiale',
            'Ralentissement des réflexes',
            'Altération du jugement',
            'Effet sédatif à doses élevées'
          ],
          risques: [
            'Dépendance physique et psychologique sévère',
            'Dommages hépatiques et neurologiques',
            'Comportements à risque et accidents',
            'Blackouts (pertes de mémoire)',
            'Sevrage potentiellement mortel chez les dépendants'
          ],
          conseils: [
            'Boire lentement et s\'hydrater avec de l\'eau',
            'Manger avant et pendant la consommation',
            'Compter ses verres et fixer une limite',
            'Ne pas conduire, même après peu de verres',
            'Respecter des jours d\'abstinence chaque semaine'
          ],
          urgence: [
            'Si intoxication sévère : PLS et surveillance',
            'Si perte de conscience : appeler le 15',
            'Si vomissements : éviter l\'étouffement',
            'Ne pas laisser seul jusqu\'à récupération',
            'Surveiller la respiration et la température'
          ],
          antidotes: [
            'Pas d\'antidote spécifique pour l\'alcoolémie',
            'Méthadoxine (dans certains pays) pour accélérer l\'élimination de l\'alcool',
            'Nalméfène ou naltrexone pour réduire l\'envie de boire (usage médical)',
            'Flumazénil en cas d\'intoxication mixte avec benzodiazépines (milieu hospitalier)',
            'Thiamine (vitamine B1) pour prévenir le syndrome de Wernicke-Korsakoff'
          ],
          interactions: {
            'GHB/GBL': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
            'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
            'Opioïdes': { level: 'high', text: 'Risque élevé - Dépression respiratoire, coma' },
            'Médicaments': { level: 'medium', text: 'Risque moyen - Nombreuses interactions' }
          }
        },
        {
          name: 'Opioïdes',
          color: '#D32F2F',
          tags: ['Dépresseur', 'Analgésique'],
          duration: '4-24 heures (selon le type)',
          warning: 'Risque très élevé de dépendance et d\'overdose potentiellement fatale. Inclut héroïne et médicaments antidouleurs.',
          effets: [
            'Euphorie intense et bien-être',
            'Soulagement de la douleur',
            'Relaxation profonde',
            'Sensation de chaleur',
            'Somnolence et "nodding"'
          ],
          risques: [
            'Dépendance physique et psychologique rapide',
            'Dépression respiratoire et overdose fatale',
            'Constipation sévère et problèmes digestifs',
            'Syndrome de sevrage intense',
            'Problèmes endocriniens à long terme'
          ],
          conseils: [
            'Avoir de la naloxone à disposition',
            'Ne jamais consommer seul',
            'Éviter tout mélange, surtout avec dépresseurs',
            'Tester la puissance avec une dose minimale',
            'Si usage injectable, utiliser matériel stérile et techniques propres'
          ],
          urgence: [
            'Si respiration ralentie/difficile : naloxone + appel 15',
            'Si inconscience : PLS + naloxone + appel 15',
            'Si lèvres/ongles bleus : respiration artificielle',
            'ATTENTION: peut nécessiter plusieurs doses de naloxone (dépression respiratoire prolongée)',
            'Informer précisément les secours de la prise de méthadone et des autres substances consommées'
          ],
          antidotes: [
            'Naloxone (Narcan®) : antidote spécifique, administrable par spray nasal ou injection',
            'Agit rapidement (2-3 minutes) pour bloquer les récepteurs opioïdes',
            'Peut provoquer un syndrome de sevrage brutal chez les personnes dépendantes',
            'Effet temporaire (30-90 minutes) nécessitant parfois des doses répétées',
            'Disponible sans ordonnance en pharmacie dans de nombreux pays'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque élevé - Dépression respiratoire fatale' },
            'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire fatale' },
            'GHB/GBL': { level: 'high', text: 'Risque élevé - Dépression respiratoire, coma' },
            'Kétamine': { level: 'high', text: 'Risque élevé - Dépression respiratoire' }
          }
        },
        {
          name: 'Amphétamines',
          color: '#EC407A',
          tags: ['Stimulant'],
          duration: '4-8 heures',
          warning: 'Risque élevé d\'addiction et d\'épuisement avec usage répété. Danger cardiovasculaire à fortes doses.',
          effets: [
            'Stimulation et éveil intense',
            'Augmentation de la concentration et de l\'énergie',
            'Sensation d\'assurance et de confiance',
            'Diminution de l\'appétit et du besoin de dormir',
            'Euphorie et excitation'
          ],
          risques: [
            'Hypertension et tachycardie',
            'Déshydratation et hyperthermie',
            'Anxiété, paranoïa et psychose à fortes doses',
            'Dépendance psychologique et physique',
            'Dépression et épuisement lors de la descente'
          ],
          conseils: [
            'Doser avec précision, commencer par de petites doses',
            'S\'hydrater régulièrement',
            'Prévoir des périodes de repos entre les consommations',
            'Maintenir une alimentation correcte malgré la perte d\'appétit',
            'Éviter l\'usage régulier pour prévenir la tolérance'
          ],
          urgence: [
            'Si douleurs thoraciques : arrêter et consulter immédiatement',
            'Si hyperthermie : refroidir et hydrater progressivement',
            'Si agitation extrême ou paranoïa : environnement calme et rassurant',
            'Si convulsions : PLS et appeler le 15',
            'Si comportement très inhabituel : ne pas laisser seul'
          ],
          antidotes: [
            'Benzodiazépines pour l\'agitation, l\'anxiété ou l\'hypertension (sous supervision médicale)',
            'Antipsychotiques en cas de psychose (uniquement par un médecin)',
            'Pas d\'antidote spécifique pour inverser les effets stimulants',
            'Traitement symptomatique en milieu médical si nécessaire'
          ],
          interactions: {
            'ISRS': { level: 'medium', text: 'Risque moyen - Hypertension potentielle' },
            'MAOIs': { level: 'high', text: 'Risque élevé - Crise hypertensive' },
            'Cocaïne': { level: 'high', text: 'Risque élevé - Toxicité cardiovasculaire' },
            'Alcool': { level: 'medium', text: 'Risque moyen - Stress cardiovasculaire, déshydratation' }
          }
        },
        {
          name: 'Méphédrone',
          color: '#EC407A',
          tags: ['Stimulant', 'Empatogène'],
          duration: '2-4 heures',
          warning: 'Cathinone de synthèse aux effets similaires à la MDMA et la cocaïne combinées. Risque élevé de redosage compulsif et d\'hyperthermie.',
          effets: [
            'Euphorie intense',
            'Augmentation de l\'énergie',
            'Stimulation mentale',
            'Sociabilité accrue',
            'Diminution de l\'appétit et du sommeil'
          ],
          risques: [
            'Fort désir compulsif de redoser',
            'Anxiété et paranoïa',
            'Tachycardie et hypertension',
            'Vasoconstriction périphérique',
            'Psychose stimulante avec usage prolongé'
          ],
          conseils: [
            'Limiter la quantité disponible avant de commencer',
            'Doser avec précision et ne pas augmenter en cours d\'usage',
            'S\'hydrater régulièrement',
            'Prévoir des benzodiazépines pour la descente',
            'Éviter tout usage prolongé ou régulier'
          ],
          urgence: [
            'Si douleurs thoraciques ou palpitations: urgence médicale',
            'Si symptômes psychotiques: environnement calme, surveillance',
            'Si hyperthermie: refroidir et hydrater',
            'Si convulsions: PLS et appeler le 15',
            'Informer les secours de la substance consommée'
          ],
          interactions: {
            'MDMA': { level: 'high', text: 'Risque élevé - Neurotoxicité, hyperthermie' },
            'Alcool': { level: 'high', text: 'Risque élevé - Déshydratation, toxicité cardiovasculaire' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Toxicité cardiovasculaire' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive, hyperthermie' }
          }
        },
        {
          name: 'Prégabaline',
          color: '#4DB6AC',
          tags: ['Dépresseur', 'Anxiolytique'],
          duration: '6-12 heures',
          warning: 'Médicament antiépileptique de plus en plus détourné. Potentiel addictif important et risque de dépression respiratoire en combinaison.',
          effets: [
            'Euphorie à doses récréatives',
            'Relaxation musculaire et mentale',
            'Désinhibition sociale',
            'Légères hallucinations à fortes doses',
            'Sensation de bien-être'
          ],
          risques: [
            'Somnolence et vertiges',
            'Altération de la coordination et des réflexes',
            'Dépendance physique et psychologique',
            'Syndrome de sevrage potentiellement grave',
            'Œdème périphérique'
          ],
          conseils: [
            'Doser avec précision et progressivement',
            'Éviter la conduite et les activités dangereuses',
            'Ne pas mélanger avec d\'autres dépresseurs',
            'Ne pas arrêter brutalement après usage prolongé',
            'Espacer les prises (tolérance rapide)'
          ],
          urgence: [
            'Si surdose avec somnolence excessive: PLS et surveillance',
            'Si problèmes respiratoires: appeler le 15',
            'Si perte de conscience: PLS et appeler le 15',
            'Si convulsions pendant le sevrage: urgence médicale',
            'Informer les secours de toutes substances consommées'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
            'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
            'Opioïdes': { level: 'high', text: 'Risque élevé - Dépression respiratoire fatale' },
            'Dépresseurs': { level: 'high', text: 'Risque élevé - Effets additifs dangereux' }
          }
        },
        {
          name: 'Poppers',
          color: '#FFA726',
          tags: ['Vasodilatateur', 'Aphrodisiaque'],
          duration: '2-5 minutes',
          warning: 'Les nitrites d\'alkyle provoquent une vasodilatation intense. Contre-indiqué formellement avec les médicaments pour dysfonction érectile (Viagra, etc.).',
          effets: [
            'Rush intense et rapide',
            'Sensation de chaleur',
            'Relaxation musculaire',
            'Amplification des sensations sexuelles',
            'Légère euphorie'
          ],
          risques: [
            'Chute brutale de pression artérielle',
            'Maux de tête intenses ("céphalées en coup de tonnerre")',
            'Brûlures chimiques si contact avec la peau/muqueuses',
            'Méthémoglobinémie (rare)',
            'Risque accru de glaucome'
          ],
          conseils: [
            'Position assise ou allongée avant inhalation',
            'Éviter tout contact avec la peau ou muqueuses',
            'Ne jamais avaler le produit (hautement toxique)',
            'Conserver au frais et bien fermé',
            'Ne JAMAIS combiner avec des médicaments type Viagra/Cialis'
          ],
          urgence: [
            'Si perte de conscience: position latérale et appel 15',
            'Si contact avec peau/muqueuses: rincer abondamment à l\'eau',
            'Si ingestion accidentelle: urgence médicale immédiate',
            'Si céphalées sévères persistantes: consulter immédiatement',
            'Si symptômes visuels: consultation ophtalmologique urgente'
          ],
          interactions: {
            'Sildénafil/Tadalafil': { level: 'high', text: 'Risque MORTEL - Chute de tension fatale' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Problèmes cardiaques' },
            'Alcool': { level: 'medium', text: 'Risque moyen - Hypotension, vertiges' },
            'Antihypertenseurs': { level: 'high', text: 'Risque élevé - Hypotension sévère' }
          }
        },
        {
          name: 'DXM',
          color: '#7986CB',
          tags: ['Dissociatif', 'Antitussif'],
          duration: '4-8 heures',
          warning: 'Antitussif présent dans certains sirops contre la toux. À fortes doses, provoque des effets dissociatifs similaires à la kétamine.',
          effets: [
            'Euphorie et stimulation à faibles doses',
            'Effets dissociatifs à doses modérées/fortes',
            'Distorsions sensorielles',
            'Sensation de flottement',
            'Expérience "hors du corps" à fortes doses'
          ],
          risques: [
            'Nausées et vomissements',
            'Hypertension et tachycardie',
            'Syndrome sérotoninergique en combinaison',
            'Hyperthermie',
            'Problèmes d\'équilibre et coordination'
          ],
          conseils: [
            'Vérifier l\'absence d\'autres principes actifs dans le produit',
            'Doser selon votre poids (différents "plateaux" d\'effets)',
            'Environnement sécurisé et présence d\'un trip-sitter',
            'Éviter toute combinaison avec médicaments sérotoninergiques',
            'Ne pas conduire ou utiliser des machines'
          ],
          urgence: [
            'Si signes de syndrome sérotoninergique: urgence médicale',
            'Si hyperthermie: refroidir et appeler le 15',
            'Si vomissements: position latérale pour éviter l\'étouffement',
            'Si agitation ou confusion extrême: environnement calme',
            'Si perte de conscience: PLS et appeler le 15'
          ],
          interactions: {
            'ISRS/IRSN': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Syndrome sérotoninergique grave' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Hypertension, tachycardie' },
            'Dépresseurs': { level: 'high', text: 'Risque élevé - Dépression respiratoire' }
          }
        },
        {
          name: 'DOC',
          color: '#8BC34A',
          tags: ['Psychédélique', 'Amphétamine'],
          duration: '12-24 heures',
          warning: 'Psychédélique amphétaminique à très longue durée d\'action. Montée très lente (2-3h) pouvant inciter au surdosage.',
          effets: [
            'Hallucinations visuelles intenses',
            'Stimulation énergétique',
            'Euphorie',
            'Pensée associative et introspection',
            'Synesthésie'
          ],
          risques: [
            'Vasoconstriction parfois sévère',
            'Tachycardie et hypertension',
            'Anxiété et crises de panique',
            'Insomnie prolongée',
            'Hyperthermie'
          ],
          conseils: [
            'Doser avec extrême précision (actif à 1-5 mg)',
            'Attendre au moins 3h avant de considérer redoser',
            'Prévoir 24h sans obligations',
            'Avoir un accompagnant sobre et expérimenté',
            'Environnement calme et sécurisé'
          ],
          urgence: [
            'Si vasoconstriction sévère: bain/douche chaude, consulter',
            'Si anxiété intense: espace calme, respiration',
            'Si signes cardiovasculaires inquiétants: appeler le 15',
            'Si hyperthermie: refroidir et hydrater',
            'Si symptômes psychotiques: environnement calme, peu stimulant'
          ],
          interactions: {
            'MAOIs': { level: 'high', text: 'Risque élevé - Hypertension dangereuse' },
            'ISRS': { level: 'medium', text: 'Risque moyen - Effets atténués ou altérés' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Toxicité cardiovasculaire' },
            'Lithium': { level: 'high', text: 'Risque élevé - Convulsions potentielles' }
          }
        },
        {
          name: 'Modafinil',
          color: '#64B5F6',
          tags: ['Stimulant', 'Eugéroleptique'],
          duration: '8-12 heures',
          warning: 'Stimulant atypique utilisé médicalement contre la narcolepsie. Peut provoquer des éruptions cutanées graves dans de rares cas.',
          effets: [
            'Éveil et vigilance accrus',
            'Amélioration de la concentration',
            'Réduction de la fatigue',
            'Légère euphorie',
            'Augmentation de la motivation'
          ],
          risques: [
            'Insomnie',
            'Anxiété et nervosité',
            'Maux de tête',
            'Éruptions cutanées (parfois graves)',
            'Hypertension légère'
          ],
          conseils: [
            'Prendre tôt le matin pour éviter l\'insomnie',
            'Maintenir une bonne hydratation',
            'Arrêter immédiatement en cas d\'éruption cutanée',
            'Éviter l\'usage avec d\'autres stimulants',
            'Prévoir une période sans usage pour éviter la tolérance'
          ],
          urgence: [
            'Si éruption cutanée: consulter immédiatement',
            'Si difficulté respiratoire ou gonflement du visage: urgence médicale',
            'Si anxiété intense: techniques de respiration, espace calme',
            'Si signes cardiaques anormaux: appeler le 15',
            'Si insomnie persistante: environnement calme, relaxation'
          ],
          interactions: {
            'Contraceptifs hormonaux': { level: 'medium', text: 'Risque moyen - Efficacité réduite' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété accrue, insomnie' },
            'Alcool': { level: 'medium', text: 'Risque moyen - Perception altérée de l\'intoxication' },
            'Antihypertenseurs': { level: 'medium', text: 'Risque moyen - Efficacité réduite' }
          }
        },
        {
          name: 'Méthadone',
          color: '#FF7043',
          tags: ['Opioïde', 'Traitement substitutif'],
          duration: '24-36 heures',
          warning: 'Opioïde synthétique à très longue durée d\'action. Risque extrêmement élevé d\'overdose fatale, surtout hors cadre médical. Peut créer une dépendance plus forte que l\'héroïne.',
          effets: [
            'Analgésie puissante',
            'Sédation et relaxation',
            'Euphorie (particulièrement en usage détourné: sniff, injection)',
            'Sensation de chaleur',
            'Apaisement du manque d\'opioïdes'
          ],
          risques: [
            'Dépression respiratoire potentiellement fatale',
            'Dépendance physique plus sévère que de nombreux opioïdes',
            'Syndrome de sevrage prolongé et intense (1-3 semaines)',
            'Accumulation dans l\'organisme (surdose retardée)',
            'Cause fréquente d\'overdoses mortelles en usage non-médical'
          ],
          conseils: [
            'À prendre UNIQUEMENT sous supervision médicale',
            'Ne pas augmenter les doses sans avis médical',
            'Éviter absolument tout mélange avec dépresseurs',
            'Ne pas conduire, surtout en début de traitement',
            'Ne jamais utiliser par voie nasale ou intraveineuse (risque majeur d\'overdose)'
          ],
          urgence: [
            'Si respiration lente/difficile: naloxone + appel 15',
            'Si perte de conscience: PLS + naloxone + appel 15',
            'Si lèvres/ongles bleus: respiration artificielle',
            'ATTENTION: peut nécessiter plusieurs doses de naloxone (durée d\'action prolongée)',
            'Informer précisément les secours de la prise de méthadone et autres substances'
          ],
          antidotes: [
            'Naloxone: nécessite souvent répétition des doses',
            'Durée d\'action de la naloxone (30-90min) plus courte que la méthadone',
            'Surveillance médicale prolongée indispensable après naloxone'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire fatale' },
            'Benzodiazépines': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire fatale' },
            'Autres opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire fatale' },
            'Antiarythmiques': { level: 'high', text: 'Risque élevé - Troubles du rythme cardiaque' }
          }
        },
        {
          name: 'Hexen',
          color: '#FF4081',
          tags: ['Stimulant', 'Cathinone'],
          duration: '1-3 heures',
          warning: 'Cathinone de synthèse provoquant un fort désir de redoser. Risque important de toxicité cardiovasculaire et neurologique.',
          effets: [
            'Euphorie intense et brève',
            'Augmentation de l\'énergie',
            'Stimulation mentale',
            'Sociabilité accrue',
            'Diminution de l\'appétit et du sommeil'
          ],
          risques: [
            'Fort désir compulsif de redoser',
            'Anxiété et paranoïa',
            'Tachycardie et hypertension',
            'Vasoconstriction périphérique',
            'Psychose stimulante avec usage prolongé'
          ],
          conseils: [
            'Limiter la quantité disponible avant de commencer',
            'Doser avec précision et ne pas augmenter en cours d\'usage',
            'S\'hydrater régulièrement',
            'Prévoir des benzodiazépines pour la descente',
            'Éviter tout usage prolongé ou régulier'
          ],
          urgence: [
            'Si douleurs thoraciques ou palpitations: urgence médicale',
            'Si symptômes psychotiques: environnement calme, surveillance',
            'Si hyperthermie: refroidir et hydrater',
            'Si convulsions: PLS et appeler le 15',
            'Informer les secours de la substance consommée'
          ],
          interactions: {
            'Stimulants': { level: 'high', text: 'Risque élevé - Toxicité cardiovasculaire' },
            'ISRS/IRSN': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive, hyperthermie' },
            'Alcool': { level: 'high', text: 'Risque élevé - Stress cardiaque, déshydratation' }
          }
        },
        {
          name: '3-MMC',
          color: '#F06292',
          tags: ['Stimulant', 'Empatogène'],
          duration: '2-4 heures',
          warning: 'Cathinone de synthèse aux effets similaires à la MDMA et méthamphétamine. Forte compulsion à redoser et potentiel addictif important.',
          effets: [
            'Euphorie intense',
            'Empathie et ouverture émotionnelle',
            'Augmentation de l\'énergie et de la confiance',
            'Stimulation mentale',
            'Sensations tactiles amplifiées'
          ],
          risques: [
            'Compulsion forte à redoser',
            'Tachycardie et hypertension',
            'Déshydratation et hyperthermie',
            'Anxiété et paranoïa lors de la descente',
            'Vasoconstriction et dommages cardiovasculaires'
          ],
          conseils: [
            'Limiter strictement la quantité disponible',
            'S\'hydrater régulièrement sans excès',
            'Faire des pauses dans un environnement frais',
            'Prévoir des temps de récupération prolongés',
            'Éviter tout usage régulier'
          ],
          urgence: [
            'Si hyperthermie: refroidir rapidement et appeler le 15',
            'Si signes cardiovasculaires: appeler le 15',
            'Si agitation psychotique: environnement calme et sécurisé',
            'Si convulsions: PLS et appeler le 15',
            'Si douleurs intenses aux extrémités: consulter en urgence'
          ],
          interactions: {
            'MDMA': { level: 'high', text: 'Risque élevé - Neurotoxicité, hyperthermie' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Cardiotoxicité cumulée' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive' },
            'ISRS': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' }
          }
        },
        {
          name: '2-MMC',
          color: '#FF4081',
          tags: ['Stimulant', 'Cathinone'],
          duration: '2-4 heures',
          warning: 'Cathinone de synthèse moins documentée que 3-MMC. Effets stimulants avec fort potentiel de redosage compulsif.',
          effets: [
            'Stimulation et énergie',
            'Euphorie modérée',
            'Sociabilité accrue',
            'Confiance en soi',
            'Diminution de l\'appétit'
          ],
          risques: [
            'Compulsion à redoser',
            'Tachycardie et hypertension',
            'Anxiété et paranoïa',
            'Déshydratation',
            'Toxicité cardiovasculaire'
          ],
          conseils: [
            'Limiter la quantité disponible',
            'Doser prudemment (substance peu documentée)',
            'S\'hydrater régulièrement',
            'Éviter les mélanges',
            'Prévoir des périodes de récupération'
          ],
          urgence: [
            'Si problèmes cardiaques: appeler le 15',
            'Si hyperthermie: refroidir rapidement',
            'Si agitation extrême: environnement calme',
            'Si convulsions: PLS et appeler le 15',
            'Informer les secours de la substance'
          ],
          interactions: {
            'Stimulants': { level: 'high', text: 'Risque élevé - Toxicité cardiovasculaire' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive' },
            'ISRS': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' },
            'Alcool': { level: 'high', text: 'Risque élevé - Stress cardiaque' }
          }
        },
        {
          name: 'Flunitrazolam',
          color: '#5C6BC0',
          tags: ['Benzodiazépine', 'Sédatif'],
          duration: '6-14 heures',
          warning: 'Benzodiazépine de recherche extrêmement puissante. Risque très élevé de dépression respiratoire et de blackout même à faibles doses.',
          effets: [
            'Sédation profonde',
            'Amnésie antérograde (blackout)',
            'Relaxation musculaire',
            'Diminution de l\'anxiété',
            'Somnolence'
          ],
          risques: [
            'Dépression respiratoire dangereuse',
            'Perte de mémoire totale (actions inconscientes)',
            'Dépendance physique rapide',
            'Syndrome de sevrage potentiellement mortel',
            'Risque élevé de surdose'
          ],
          conseils: [
            'Éviter complètement ou utiliser avec extrême prudence',
            'Doser volumétriquement (actif au µg)',
            'Ne jamais combiner avec d\'autres dépresseurs',
            'Avoir une personne sobre présente',
            'Ne pas conduire ou utiliser des machines'
          ],
          urgence: [
            'Si respiration très ralentie: position latérale et appeler le 15',
            'Si perte de conscience: PLS et appeler le 15',
            'Si suspicion d\'ingestion involontaire: urgence médicale',
            'Ne pas induire de vomissements',
            'Informer précisément les secours de la substance'
          ],
          antidotes: [
            'Flumazénil (uniquement en milieu hospitalier)',
            'ATTENTION: Flumazénil contre-indiqué chez les personnes dépendantes',
            'Traitement symptomatique sous surveillance médicale'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire synergique' },
            'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire fatale' },
            'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire extrême' },
            'Autres benzodiazépines': { level: 'high', text: 'Risque élevé - Effets cumulatifs' }
          }
        },
        {
          name: 'Oxyde de diazote',
          color: '#90A4AE',
          tags: ['Dissociatif', 'Anesthésique'],
          duration: '2-5 minutes',
          warning: 'Anesthésique médical. Utilisé en continu ou fréquemment, peut causer de graves carences en vitamine B12 entraînant des lésions nerveuses.',
          effets: [
            'Euphorie brève et intense',
            'Distorsions sonores ("wah-wah")',
            'Dissociation légère à modérée',
            'Rires incontrôlables',
            'Sensations de flottement'
          ],
          risques: [
            'Asphyxie par manque d\'oxygène',
            'Carence en vitamine B12 (usage répété)',
            'Neuropathies et lésions nerveuses',
            'Brûlures par le froid (contact direct)',
            'Chutes et blessures'
          ],
          conseils: [
            'Position assise ou allongée avant inhalation',
            'Utiliser avec des ballons, jamais directement au réservoir',
            'Limiter strictement la fréquence d\'usage',
            'Supplémentation en vitamine B12 si usage régulier',
            'Ventiler l\'espace pour maintenir niveau d\'oxygène'
          ],
                      urgence: [
              'Si manque d\'oxygène : air frais immédiat, arrêter l\'usage',
              'Si sensation d\'engourdissement/picotements : arrêter et consulter',
              'Si perte d\'équilibre ou coordination : s\'asseoir immédiatement',
              'Si perte de conscience : position latérale, air frais, appeler 15',
              'Si gelures par cartouche : réchauffer progressivement sans frotter',
              'Si difficulté respiratoire : air frais et assistance respiratoire',
              'Si chute ou blessure : examiner et soigner',
              'Si symptômes neurologiques persistants : neurologie d\'urgence',
              'Si usage compulsif répété : consultation addiction'
            ],
          interactions: {
            'Vitamine B12': { level: 'medium', text: 'Inactivation de la B12 - Supplémentation recommandée' },
            'Autres dissociatifs': { level: 'medium', text: 'Risque moyen - Potentialisation des effets' },
            'Psychédéliques': { level: 'medium', text: 'Risque moyen - Intensification temporaire des effets' }
          }
        },
        {
          name: 'Salvia Divinorum',
          color: '#00796B',
          tags: ['Psychédélique', 'Dissociatif'],
          duration: '5-30 minutes (fumée), 1-2 heures (chiquée)',
          warning: 'Expériences souvent désorientantes et étranges, différentes des psychédéliques classiques. Non recommandée aux débutants.',
          effets: [
            'Hallucinations visuelles et sensorielles intenses',
            'Distorsion complète de la réalité perçue',
            'Sensation de transformation physique ou de fusion avec l\'environnement',
            'Rupture avec le temps et l\'espace ordinaires',
            'Impression de visions et mondes parallèles'
          ],
          risques: [
            'Perte complète de contrôle et de coordination',
            'Expériences terrifiantes et désorientantes',
            'Comportements imprévisibles pendant l\'effet',
            'Anxiété intense et crises de panique',
            'Sensations de mort imminente ou dissolution de l\'identité'
          ],
          conseils: [
            'Position assise ou allongée dans un espace sécurisé',
            'Présence obligatoire d\'un gardien expérimenté et sobre',
            'Commencer par des doses très faibles',
            'Environnement calme, sans stimulus extérieur',
            'Éviter complètement les espaces publics ou dangereux'
          ],
                      urgence: [
              'Rassurer et parler calmement avec voix familière',
              'Environnement calme et sans stimulation visuelle/sonore',
              'Ne pas restreindre physiquement sauf danger imminent',
              'Éviter de toucher la personne sauf si nécessaire',
              'Si panique totale : guide vocal constant et apaisant',
              'Si comportement imprévisible : sécuriser l\'espace',
              'Si sensation de mort/dissolution : rappeler la temporalité (5-30min)',
              'Si détresse persistante >1h : respiration guidée, ancrage',
              'Si blessure par mouvement incontrôlé : examiner et soigner'
            ],
          interactions: {
            'Autres psychédéliques': { level: 'medium', text: 'Risque moyen - Effets imprévisibles et potentiellement traumatisants' },
            'Cannabis': { level: 'medium', text: 'Risque moyen - Intensification des effets' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété et confusion accrues' }
          }
        },
        {
          name: 'Tramadol',
          color: '#E57373',
          tags: ['Opioïde', 'Analgésique'],
          duration: '4-8 heures',
          warning: 'Opioïde de synthèse pouvant provoquer des convulsions à fortes doses. Risque d\'interaction sérotoninergique avec de nombreux médicaments et substances.',
          effets: [
            'Analgésie (soulagement de la douleur)',
            'Euphorie légère',
            'Relaxation',
            'Somnolence',
            'Effet anxiolytique'
          ],
          risques: [
            'Convulsions à fortes doses (>400mg/jour)',
            'Dépendance physique et psychologique',
            'Syndrome sérotoninergique en combinaison',
            'Dépression respiratoire',
            'Nausées et constipation'
          ],
          conseils: [
            'Ne pas dépasser 400mg par jour',
            'Éviter toute combinaison avec des substances sérotoninergiques',
            'Ne pas consommer avec de l\'alcool ou d\'autres dépresseurs',
            'Conserver une hydratation suffisante',
            'Ne pas interrompre brutalement après usage prolongé'
          ],
          urgence: [
            'Si convulsions: dégager l\'espace et appeler le 15',
            'En cas de surdose: naloxone + appel 15',
            'Si signes de syndrome sérotoninergique: urgence médicale',
            'Si respiration anormalement lente: position latérale et secours',
            'Informer les secours de toutes les substances consommées'
          ],
          antidotes: [
            'Naloxone partiellement efficace pour l\'effet opioïde',
            'Benzodiazépines pour les convulsions (sous supervision médicale)',
            'Pas d\'antidote spécifique pour les effets sérotoninergiques'
          ],
          interactions: {
            'Antidépresseurs': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' },
            'Alcool': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Convulsions, syndrome sérotoninergique' },
            'Autres opioïdes': { level: 'high', text: 'Risque élevé - Dépression respiratoire fatale' }
          }
        },
        {
          name: '4-HO-MET (Métocine)',
          color: '#9C27B0',
          tags: ['Psychédélique', 'Tryptamine synthétique'],
          duration: '4-6 heures',
          warning: 'Tryptamine synthétique analogue de la psilocybine. Effets similaires aux champignons mais avec ses propres risques et caractéristiques.',
          effets: [
            'Hallucinations visuelles colorées',
            'Distorsion de la perception du temps',
            'Introspection profonde',
            'Euphorie et sentiment de connexion',
            'Synesthésie (mélange des sens)'
          ],
          risques: [
            'Bad trips et anxiété intense',
            'Déclenchement de troubles psychiatriques latents',
            'Nausées et troubles digestifs',
            'Flashbacks (HPPD)',
            'Jugement altéré et prise de risque'
          ],
          conseils: [
            'Set & Setting : environnement sûr et état d\'esprit positif',
            'Avoir un trip-sitter expérimenté',
            'Commencer par de faibles doses',
            'Réserver une journée entière',
            'Éviter en cas d\'antécédents psychiatriques'
          ],
          urgence: [
            'Si bad trip : rassurer, environnement calme',
            'Rappeler que les effets sont temporaires',
            'Techniques de respiration et ancrage',
            'Si symptômes physiques inquiétants : consulter',
            'Éviter de résister aux effets'
          ],
          interactions: {
            'Lithium': { level: 'high', text: 'Risque élevé - Convulsions' },
            'ISRS': { level: 'medium', text: 'Risque moyen - Effets atténués' },
            'MAOIs': { level: 'high', text: 'Risque élevé - Potentialisation dangereuse' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété accrue' }
          }
        },
        {
          name: 'THC (pur ou wax)',
          color: '#4CAF50',
          tags: ['Psychédélique léger', 'Dépresseur'],
          duration: '2-6 heures',
          warning: 'Concentrés de THC très puissants (70-90%). Risque de surdosage et d\'effets psychotiques plus élevé qu\'avec le cannabis classique.',
          effets: [
            'Euphorie intense',
            'Hallucinations légères à fortes doses',
            'Relaxation profonde',
            'Altération marquée de la perception',
            'Augmentation de l\'appétit'
          ],
          risques: [
            'Attaques de panique et paranoïa',
            'Psychose cannabique',
            'Troubles de la mémoire importants',
            'Tolérance rapide',
            'Dépendance psychologique'
          ],
          conseils: [
            'Commencer par des doses minuscules',
            'Privilégier la vaporisation',
            'Environnement sécurisant',
            'Ne pas conduire',
            'Avoir du CBD à disposition pour contrer les effets'
          ],
          urgence: [
            'Si attaque de panique : respiration lente, environnement calme',
            'Si paranoïa : réassurance, environnement familier',
            'Si malaise : position allongée, jambes surélevées',
            'Si symptômes psychotiques : consulter un médecin',
            'Hydratation et aliments sucrés'
          ],
          interactions: {
            'Alcool': { level: 'medium', text: 'Risque moyen - Nausées, vertiges' },
            'Psychédéliques': { level: 'medium', text: 'Risque moyen - Intensification forte' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété, tachycardie' },
            'Dépresseurs': { level: 'medium', text: 'Risque moyen - Sédation excessive' }
          }
        },
        {
          name: '25I-NBOMe',
          color: '#D32F2F',
          tags: ['Psychédélique', 'Hallucinogène (très risqué)'],
          duration: '6-10 heures',
          warning: 'EXTRÊMEMENT DANGEREUX ! Souvent vendu comme LSD. Marge très fine entre dose active et mortelle. Nombreux décès rapportés.',
          effets: [
            'Hallucinations visuelles intenses',
            'Stimulation importante',
            'Distorsion sensorielle',
            'Euphorie',
            'Goût métallique caractéristique'
          ],
          risques: [
            'OVERDOSE MORTELLE très facile',
            'Convulsions et arrêt cardiaque',
            'Hyperthermie fatale',
            'Vasoconstriction extrême',
            'Psychose et comportements violents'
          ],
          conseils: [
            'ÉVITER ABSOLUMENT cette substance',
            'Tester systématiquement les "acides" avec kit Ehrlich',
            'Si consommé par erreur : dose minimale et urgence',
            'Ne jamais redoser',
            'Surveillance médicale impérative'
          ],
          urgence: [
            'Appeler immédiatement le 15 en cas de suspicion',
            'Si convulsions : PLS et dégager l\'espace',
            'Si hyperthermie : refroidir rapidement',
            'Si agitation : environnement calme, éviter la contention',
            'Informer les secours de la substance suspectée'
          ],
          interactions: {
            'Tous médicaments': { level: 'high', text: 'Risque MORTEL - Interactions imprévisibles' },
            'Toutes substances': { level: 'high', text: 'Risque MORTEL - Toxicité cumulative' },
            'Stimulants': { level: 'high', text: 'Risque MORTEL - Cardiotoxicité' }
          }
        },
        {
          name: '4-ACO-DMT',
          color: '#673AB7',
          tags: ['Psychédélique', 'Prodrug de la psilocybine'],
          duration: '4-6 heures',
          warning: 'Prodrug synthétique de la psilocybine. Se transforme en psilocine dans l\'organisme. Effets similaires aux champignons.',
          effets: [
            'Hallucinations visuelles géométriques',
            'Introspection profonde',
            'Altération de la perception du temps',
            'Euphorie et insights spirituels',
            'Sensations corporelles modifiées'
          ],
          risques: [
            'Bad trips et anxiété',
            'Nausées et troubles digestifs',
            'Déclenchement de troubles psychiatriques',
            'Flashbacks possibles',
            'Désorientation temporaire'
          ],
          conseils: [
            'Doser avec précision (balance milligramme)',
            'Set & Setting appropriés',
            'Avoir un trip-sitter de confiance',
            'Commencer par 10-15mg maximum',
            'Éviter les mélanges'
          ],
          urgence: [
            'Si anxiété intense : respiration profonde, rassurance',
            'Si bad trip : environnement calme et sécurisant',
            'Rappeler la temporalité des effets (4-6h)',
            'Si symptômes physiques inquiétants : position de sécurité et appeler 15',
            'Si nausées ou vomissements : position latérale de sécurité',
            'Techniques d\'ancrage et de grounding (compter, nommer objets)',
            'Si hallucinations terrifiantes : réorientation douce dans la réalité',
            'Ne pas laisser seul pendant l\'expérience difficile'
          ],
          interactions: {
            'MAOIs': { level: 'high', text: 'Risque élevé - Potentialisation dangereuse' },
            'ISRS': { level: 'medium', text: 'Risque moyen - Effets atténués' },
            'Lithium': { level: 'high', text: 'Risque élevé - Convulsions' },
            'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété et paranoïa' }
          }
        },
        {
          name: 'Nitrazépam',
          color: '#3F51B5',
          tags: ['Benzodiazépine', 'Anxiolytique'],
          duration: '6-12 heures',
          warning: 'Benzodiazépine à longue durée d\'action. Risque élevé de dépendance et de syndrome de sevrage potentiellement mortel.',
          effets: [
            'Sédation profonde',
            'Diminution de l\'anxiété',
            'Relaxation musculaire',
            'Amnésie antérograde (blackout)',
            'Somnolence prolongée'
          ],
          risques: [
            'Dépendance physique rapide',
            'Syndrome de sevrage potentiellement mortel',
            'Dépression respiratoire en combinaison',
            'Amnésie et comportements inconscients',
            'Chutes et accidents'
          ],
          conseils: [
            'Usage médical uniquement',
            'Ne jamais arrêter brutalement',
            'Éviter l\'alcool et autres dépresseurs',
            'Ne pas conduire',
            'Surveillance médicale pour sevrage'
          ],
          urgence: [
            'Si surdose : PLS et appeler le 15',
            'Si dépression respiratoire : respiration artificielle',
            'Si sevrage : urgence médicale',
            'Si comportement erratique : sécuriser l\'environnement',
            'Informer les secours de la substance'
          ],
          antidotes: [
            'Flumazénil (seulement en milieu hospitalier)',
            'ATTENTION : contre-indiqué chez les personnes dépendantes',
            'Risque de convulsions lors de l\'antidote'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
            'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
            'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Coma' },
            'Autres benzodiazépines': { level: 'high', text: 'Risque élevé - Surdose' }
          }
        },
        {
          name: 'Etizolam',
          color: '#2196F3',
          tags: ['Thiénodiazépine', 'Sédatif'],
          duration: '4-8 heures',
          warning: 'Thiénodiazépine très puissante, souvent non détectée par les tests standard. Risque élevé de blackout et de redosage compulsif.',
          effets: [
            'Sédation et relaxation',
            'Diminution de l\'anxiété',
            'Désinhibition',
            'Amnésie antérograde',
            'Euphorie légère'
          ],
          risques: [
            'Blackouts fréquents avec comportements inconscients',
            'Redosage compulsif',
            'Dépendance physique rapide',
            'Sevrage potentiellement mortel',
            'Dépression respiratoire en combinaison'
          ],
          conseils: [
            'Doser avec extrême précision (balance µg)',
            'Commencer par 0,5mg maximum',
            'Ne jamais mélanger avec dépresseurs',
            'Cacher le stock avant consommation',
            'Éviter usage régulier'
          ],
          urgence: [
            'Si blackout : surveiller et sécuriser l\'environnement',
            'Si dépression respiratoire : PLS et appeler 15',
            'Si sevrage : urgence médicale immédiate',
            'Si surdose : ne pas induire vomissements',
            'Informer les secours (souvent non détectable)'
          ],
          interactions: {
            'Alcool': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire synergique' },
            'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
            'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Coma profond' },
            'Kétamine': { level: 'high', text: 'Risque élevé - Sédation excessive' }
          }
        },
        {
          name: 'MDA',
          color: '#E91E63',
          tags: ['Empatogène', 'Psychédélique'],
          duration: '6-8 heures',
          warning: 'Plus psychédélique et neurotoxique que la MDMA. Durée plus longue et effets plus intenses à doses équivalentes.',
          effets: [
            'Euphorie intense et empathie',
            'Hallucinations visuelles légères',
            'Augmentation de l\'énergie',
            'Connexion émotionnelle accrue',
            'Sensations tactiles amplifiées'
          ],
          risques: [
            'Neurotoxicité plus élevée que MDMA',
            'Hyperthermie et déshydratation',
            'Dépression post-consommation sévère',
            'Bruxisme intense',
            'Vasoconstriction'
          ],
          conseils: [
            'Doser plus faiblement que la MDMA (0,8-1,2mg/kg)',
            'Espacer les prises de 2-3 mois minimum',
            'Hydratation régulière mais mesurée',
            'Pauses dans environnement frais',
            'Éviter absolument les redoses'
          ],
          urgence: [
            'Si hyperthermie : refroidir immédiatement',
            'Si agitation : environnement calme',
            'Si déshydratation : réhydrater progressivement',
            'Si convulsions : PLS et appeler 15',
            'Si hallucinations angoissantes : rassurer'
          ],
          interactions: {
            'MDMA': { level: 'high', text: 'Risque élevé - Neurotoxicité cumulative' },
            'ISRS': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive' },
            'Stimulants': { level: 'high', text: 'Risque élevé - Cardiotoxicité' }
          }
        },
        {
          name: '4-MEC',
          color: '#FF5722',
          tags: ['Stimulant', 'Cathinone'],
          duration: '2-4 heures',
          warning: 'Cathinone synthétique aux effets mixtes stimulants/empatogènes. Risque de redosage compulsif et d\'hyperthermie.',
          effets: [
            'Stimulation et éveil',
            'Euphorie et empathie',
            'Augmentation de la sociabilité',
            'Confiance en soi accrue',
            'Diminution de l\'appétit'
          ],
          risques: [
            'Redosage compulsif',
            'Hyperthermie dangereuse',
            'Tachycardie et hypertension',
            'Psychose stimulante',
            'Vasoconstriction périphérique'
          ],
          conseils: [
            'Limiter la quantité disponible',
            'Doser précisément (100-200mg max)',
            'Éviter l\'usage en environnement chaud',
            'Prévoir des pauses régulières',
            'Hydratation sans excès'
          ],
          urgence: [
            'Si hyperthermie : refroidir et appeler 15',
            'Si signes cardiaques : urgence médicale',
            'Si psychose : environnement calme et sécurisé',
            'Si convulsions : PLS et appeler 15',
            'Si agitation extrême : éviter la contention'
          ],
          interactions: {
            'Stimulants': { level: 'high', text: 'Risque élevé - Cardiotoxicité' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive' },
            'ISRS': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' },
            'Alcool': { level: 'high', text: 'Risque élevé - Stress cardiaque' }
          }
        },
        {
          name: 'Cathinone',
          color: '#795548',
          tags: ['Stimulant naturel (khat)'],
          duration: '1-3 heures',
          warning: 'Stimulant naturel présent dans le khat. Risque de dépendance psychologique et de problèmes sociaux avec usage chronique.',
          effets: [
            'Stimulation légère à modérée',
            'Euphorie et bien-être',
            'Augmentation de la vigilance',
            'Sociabilité accrue',
            'Diminution de l\'appétit'
          ],
          risques: [
            'Dépendance psychologique',
            'Problèmes dentaires et gingivaux',
            'Insomnie et trouble du sommeil',
            'Hypertension légère',
            'Problèmes gastro-intestinaux'
          ],
          conseils: [
            'Consommation traditionnelle par mastication',
            'Éviter l\'usage quotidien',
            'Maintenir une hygiène bucco-dentaire',
            'Hydratation régulière',
            'Respecter les pauses'
          ],
          urgence: [
            'Si tachycardie importante : repos immédiat et surveillance de la fréquence',
            'Si hypertension : position semi-assise, mesurer la tension si possible',
            'Si douleurs thoraciques ou palpitations : arrêter et appeler le 15',
            'Si insomnie persistante (>24h) : consulter un médecin',
            'Si problèmes digestifs sévères : réhydratation et surveillance',
            'Si tremblements ou agitation : environnement calme',
            'Si usage compulsif : aide psychologique et médicale',
            'Si sensation d\'étouffement : air frais et respiration profonde'
          ],
          interactions: {
            'Stimulants': { level: 'medium', text: 'Risque moyen - Effets additifs' },
            'Antihypertenseurs': { level: 'medium', text: 'Risque moyen - Efficacité réduite' },
            'Caféine': { level: 'medium', text: 'Risque moyen - Stimulation excessive' }
          }
        },
        {
          name: 'N-Ethylpentylone',
          color: '#9C27B0',
          tags: ['Stimulant', 'Cathinone synthétique'],
          duration: '2-4 heures',
          warning: 'Cathinone synthétique souvent vendue comme MDMA. Très stimulante avec risque élevé de surdose et de complications cardiovasculaires.',
          effets: [
            'Stimulation intense',
            'Euphorie de courte durée',
            'Augmentation de l\'énergie',
            'Sociabilité temporaire',
            'Confiance en soi exacerbée'
          ],
          risques: [
            'Surdose facile (dosage imprévisible)',
            'Tachycardie et arythmies',
            'Hyperthermie dangereuse',
            'Psychose et paranoïa',
            'Vasoconstriction sévère'
          ],
          conseils: [
            'Tester systématiquement (souvent vendue comme MDMA)',
            'Doser extrêmement prudemment',
            'Environnement frais et ventilé',
            'Surveillance médicale recommandée',
            'Éviter absolument les redoses'
          ],
          urgence: [
            'Si tachycardie : repos immédiat et appeler 15',
            'Si hyperthermie : refroidir rapidement',
            'Si agitation psychotique : environnement calme',
            'Si douleurs thoraciques : urgence cardiaque',
            'Si convulsions : PLS et appeler 15'
          ],
          interactions: {
            'Tous stimulants': { level: 'high', text: 'Risque MORTEL - Cardiotoxicité extrême' },
            'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive' },
            'Bêta-bloquants': { level: 'high', text: 'Risque élevé - Hypertension paradoxale' },
                         'Alcool': { level: 'high', text: 'Risque élevé - Stress cardiaque' }
           }
         },
         {
           name: 'Speed (Sulfate d\'amphétamine)',
           color: '#FF9800',
           tags: ['Stimulant', 'Amphétamine'],
           duration: '4-8 heures',
           warning: 'Amphétamine en pâte ou poudre, souvent coupée avec des produits dangereux. Risque de dépendance et d\'épuisement physique.',
           effets: [
             'Stimulation intense et éveil',
             'Augmentation de la concentration',
             'Euphorie et confiance',
             'Diminution de l\'appétit et du sommeil',
             'Énergie et endurance accrues'
           ],
           risques: [
             'Épuisement physique et mental',
             'Hypertension et tachycardie',
             'Psychose de privation de sommeil',
             'Dépendance psychologique forte',
             'Problèmes cardiovasculaires'
           ],
           conseils: [
             'Doser progressivement et prudemment',
             'Maintenir alimentation et hydratation',
             'Prévoir des périodes de récupération',
             'Éviter l\'usage en continu',
             'Tester la pureté si possible'
           ],
           urgence: [
             'Si douleurs thoraciques : repos et appeler 15',
             'Si hyperthermie : refroidir et hydrater',
             'Si psychose : environnement calme, sécurisé',
             'Si épuisement extrême : repos forcé',
             'Si convulsions : PLS et appeler 15'
           ],
           interactions: {
             'Alcool': { level: 'medium', text: 'Risque moyen - Déshydratation, stress cardiaque' },
             'MAOIs': { level: 'high', text: 'Risque MORTEL - Crise hypertensive' },
             'Stimulants': { level: 'high', text: 'Risque élevé - Cardiotoxicité' },
             'Antihypertenseurs': { level: 'medium', text: 'Risque moyen - Efficacité réduite' }
           }
         },
         {
           name: 'Mescaline (San Pedro)',
           color: '#4CAF50',
           tags: ['Psychédélique', 'Hallucinogène'],
           duration: '8-14 heures',
           warning: 'Psychédélique naturel à très longue durée. Montée lente pouvant prendre 2-3h. Nausées fréquentes en début d\'expérience.',
           effets: [
             'Hallucinations visuelles colorées et géométriques',
             'Introspection spirituelle profonde',
             'Synesthésie et distorsions sensorielles',
             'Sentiment de connexion avec la nature',
             'Altération de la perception du temps'
           ],
           risques: [
             'Nausées et vomissements importants',
             'Durée très longue (épuisant)',
             'Bad trips possibles',
             'Déclenchement troubles psychiatriques',
             'Vasoconstriction légère'
           ],
           conseils: [
             'Préparer une journée entière + lendemain',
             'Commencer par des doses faibles',
             'Avoir un trip-sitter expérimenté',
             'Prévoir anti-nauséeux naturels (gingembre)',
             'Set & Setting appropriés'
           ],
                     urgence: [
            'Si nausées intenses : position latérale, bassine disponible',
            'Si vomissements répétés : surveiller déshydratation',
            'Si bad trip : rassurance constante, environnement calme',
            'Si anxiété extrême : techniques de respiration, ancrage',
            'Si hallucinations terrifiantes : réorientation douce',
            'Rappeler la longue durée (8-14h) et temporalité',
            'Si vasoconstriction douloureuse : chaleur, massage doux',
            'Si symptômes cardiovasculaires : position semi-assise, appeler 15',
            'Si déshydratation par vomissements : réhydratation progressive'
          ],
           interactions: {
             'MAOIs': { level: 'high', text: 'Risque élevé - Potentialisation dangereuse' },
             'ISRS': { level: 'medium', text: 'Risque moyen - Effets atténués' },
             'Lithium': { level: 'high', text: 'Risque élevé - Convulsions' },
             'Stimulants': { level: 'medium', text: 'Risque moyen - Anxiété accrue' }
           }
         },
         {
           name: 'Bufoténine',
           color: '#8D6E63',
           tags: ['Psychédélique', 'Tryptamine'],
           duration: '15-60 minutes (fumée), 2-4h (autre voie)',
           warning: 'Tryptamine naturelle très puissante. Expérience souvent physiquement intense avec sensations corporelles difficiles.',
           effets: [
             'Hallucinations visuelles intenses',
             'Sensations corporelles fortes (picotements, chaleur)',
             'Altération profonde de la conscience',
             'Expériences mystiques ou spirituelles',
             'Distorsion temporelle extrême'
           ],
           risques: [
             'Sensations corporelles désagréables ou douloureuses',
             'Nausées et vomissements',
             'Anxiété et crises de panique',
             'Hypertension temporaire',
             'Expériences terrifiantes possibles'
           ],
           conseils: [
             'Commencer par des microdoses',
             'Environnement très sécurisé et calme',
             'Accompagnement expérimenté obligatoire',
             'Préparation psychologique importante',
             'Éviter si sensibilité aux tryptamines'
           ],
           urgence: [
             'Si sensations corporelles intenses : rassurer, position confortable',
             'Si douleurs ou picotements extrêmes : ne pas paniquer, temporaire',
             'Si anxiété extrême ou panique : respiration guidée, ancrage',
             'Si hypertension ou tachycardie : position semi-assise, surveillance',
             'Si nausées ou vomissements : position latérale de sécurité',
             'Si hallucinations terrifiantes : présence rassurante constante',
             'Si sensation de mort imminente : rappeler la temporalité',
             'Si hyperthermie : rafraîchir et surveiller',
             'Rappeler la brièveté des effets (15-60min selon voie)',
             'Si symptômes cardiaques persistants : appeler le 15'
           ],
           interactions: {
             'MAOIs': { level: 'high', text: 'Risque élevé - Potentialisation extrême' },
             'ISRS': { level: 'medium', text: 'Risque moyen - Effets modifiés' },
             'Stimulants': { level: 'high', text: 'Risque élevé - Hypertension' },
             'Autres psychédéliques': { level: 'medium', text: 'Risque moyen - Intensification' }
           }
         },
         {
           name: 'Ayahuasca',
           color: '#3E2723',
           tags: ['Psychédélique', 'Enthéogène (contenant DMT)'],
           duration: '4-8 heures',
           warning: 'Préparation traditionnelle contenant DMT et IMAO naturel. Purge (vomissements) fréquente et considérée comme partie de l\'expérience.',
           effets: [
             'Visions et hallucinations intenses',
             'Introspection spirituelle profonde',
             'Reviviscence de souvenirs',
             'Sentiment de guérison émotionnelle',
             'Connexion mystique ou divine'
           ],
           risques: [
             'Vomissements et diarrhée (purge)',
             'Expériences psychologiquement difficiles',
             'Interactions médicamenteuses graves',
             'Déclenchement troubles psychiatriques',
             'Déshydratation par purge excessive'
           ],
           conseils: [
             'Respecter le contexte traditionnel si possible',
             'Diète stricte avant et après (tyramine)',
             'Arrêter certains médicaments 2 semaines avant',
             'Accompagnement expérimenté indispensable',
             'Préparation mentale et spirituelle'
           ],
           urgence: [
             'Si purge excessive : surveiller hydratation',
             'Si détresse psychologique : accompagnement bienveillant',
             'Si hypertension : position semi-assise',
             'Éviter d\'interrompre l\'expérience sauf danger',
             'Si déshydratation : réhydratation progressive'
           ],
           interactions: {
             'ISRS/IRSN': { level: 'high', text: 'Risque MORTEL - Syndrome sérotoninergique' },
             'Tyramine': { level: 'high', text: 'Risque MORTEL - Crise hypertensive' },
             'Stimulants': { level: 'high', text: 'Risque MORTEL - Hypertension extrême' },
             'Alcool': { level: 'high', text: 'Risque élevé - Interactions imprévisibles' }
           }
         },
         {
           name: 'Ketorolac (usage détourné)',
           color: '#607D8B',
           tags: ['Antalgique', 'Risque de mésusage'],
           duration: '4-8 heures',
           warning: 'Anti-inflammatoire puissant détourné pour ses effets psychoactifs légers. Risque de dommages rénaux et gastro-intestinaux graves.',
           effets: [
             'Analgésie puissante',
             'Légère euphorie (à fortes doses)',
             'Diminution de l\'inflammation',
             'Effet relaxant',
             'Sensation de bien-être (placebo possible)'
           ],
           risques: [
             'Dommages rénaux irréversibles',
             'Ulcères et hémorragies digestives',
             'Troubles cardiovasculaires',
             'Addiction psychologique possible',
             'Interactions médicamenteuses multiples'
           ],
           conseils: [
             'Usage médical uniquement',
             'Respecter strictement les posologies',
             'Surveillance médicale régulière',
             'Éviter l\'usage récréatif',
             'Ne pas dépasser 5 jours de traitement'
           ],
           urgence: [
             'Si douleurs abdominales : arrêter et consulter',
             'Si sang dans selles/vomissements : urgence',
             'Si œdèmes ou troubles urinaires : urgence rénale',
             'Si douleurs thoraciques : urgence cardiaque',
             'Si surdose : lavage gastrique hospitalier'
           ],
           interactions: {
             'Anticoagulants': { level: 'high', text: 'Risque MORTEL - Hémorragies' },
             'IEC/Sartans': { level: 'high', text: 'Risque élevé - Insuffisance rénale' },
             'Diurétiques': { level: 'high', text: 'Risque élevé - Toxicité rénale' },
                           'Alcool': { level: 'high', text: 'Risque élevé - Toxicité gastrique' }
            }
          },
          {
            name: 'Zolpidem',
            color: '#6A1B9A',
            tags: ['Hypnotique', 'Sédatif'],
            duration: '6-8 heures',
            warning: 'Hypnotique puissant pouvant causer des comportements complexes en état de somnambulisme (conduite, cuisine, etc.) sans souvenir.',
            effets: [
              'Endormissement rapide',
              'Sédation profonde',
              'Relaxation musculaire',
              'Euphorie légère à doses récréatives',
              'Désinhibition'
            ],
            risques: [
              'Comportements de somnambulisme dangereux',
              'Amnésie complète des actions',
              'Dépendance physique et psychologique',
              'Chutes et accidents',
              'Hallucinations hypnagogiques'
            ],
            conseils: [
              'Usage médical strictement',
              'Se coucher immédiatement après prise',
              'Cacher clés de voiture et objets dangereux',
              'Ne jamais mélanger avec alcool',
              'Sevrage médical obligatoire'
            ],
            urgence: [
              'Si comportement somnambulique : guider calmement vers sécurité',
              'Si surdose : PLS et appeler 15',
              'Si hallucinations : environnement calme, rassurer',
              'Si sevrage : supervision médicale',
              'Ne pas réveiller brutalement pendant somnambulisme'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'Benzodiazépines': { level: 'high', text: 'Risque élevé - Sédation extrême' },
              'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'Antihistaminiques': { level: 'medium', text: 'Risque moyen - Sédation accrue' }
            }
          },
          {
            name: 'Bromazépam',
            color: '#303F9F',
            tags: ['Benzodiazépine', 'Anxiolytique'],
            duration: '8-12 heures',
            warning: 'Benzodiazépine à durée intermédiaire. Risque de dépendance rapide et de syndrome de sevrage potentiellement mortel.',
            effets: [
              'Diminution marquée de l\'anxiété',
              'Relaxation musculaire',
              'Sédation et somnolence',
              'Euphorie légère à doses élevées',
              'Désinhibition sociale'
            ],
            risques: [
              'Dépendance physique en quelques semaines',
              'Syndrome de sevrage potentiellement mortel',
              'Amnésie antérograde (blackouts)',
              'Dépression respiratoire en combinaison',
              'Troubles cognitifs chroniques'
            ],
            conseils: [
              'Usage médical sous supervision stricte',
              'Ne jamais arrêter brutalement',
              'Éviter l\'alcool et autres dépresseurs',
              'Sevrage progressif obligatoire',
              'Durée de traitement limitée'
            ],
            urgence: [
              'Si surdose isolée : surveillance et PLS',
              'Si combiné avec dépresseurs : appeler 15',
              'Si sevrage : urgence médicale immédiate',
              'Si comportement erratique : sécuriser environnement',
              'Si convulsions de sevrage : urgence absolue'
            ],
            antidotes: [
              'Flumazénil (seulement en milieu hospitalier)',
              'CONTRE-INDIQUÉ chez les personnes dépendantes',
              'Risque de convulsions avec l\'antidote'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Coma' },
              'Autres benzodiazépines': { level: 'high', text: 'Risque élevé - Surdose' }
            }
          },
          {
            name: 'Tusi (2C-B + Cocaïne...)',
            color: '#E91E63',
            tags: ['Mélange festif', 'Effets variés et risqués'],
            duration: '2-6 heures (selon composition)',
            warning: 'MÉLANGE EXTRÊMEMENT DANGEREUX ! Composition variable et imprévisible. Souvent présenté comme "cocaïne rose" mais contient diverses substances.',
            effets: [
              'Effets imprévisibles selon composition',
              'Stimulation combinée à hallucinations',
              'Euphorie et désinhibition',
              'Sensations tactiles modifiées',
              'Énergie et empathie variables'
            ],
            risques: [
              'COMPOSITION INCONNUE ET DANGEREUSE',
              'Interactions mortelles imprévisibles',
              'Surdose facile (dosage impossible)',
              'Complications cardiovasculaires extrêmes',
              'Psychose et comportements violents'
            ],
            conseils: [
              'ÉVITER ABSOLUMENT cette substance',
              'Si consommé : ne JAMAIS redoser',
              'Tester chaque lot (composition varie)',
              'Surveillance médicale immédiate',
              'Informer les secours de la consommation'
            ],
            urgence: [
              'Appeler immédiatement le 15',
              'Si convulsions : PLS et dégager espace',
              'Si hyperthermie : refroidir en urgence',
              'Si agitation : éviter contention physique',
              'Informer précisément les secours du produit'
            ],
            interactions: {
              'TOUTES substances': { level: 'high', text: 'Risque MORTEL - Interactions imprévisibles' },
              'Alcool': { level: 'high', text: 'Risque MORTEL - Toxicité cumulative' },
              'Médicaments': { level: 'high', text: 'Risque MORTEL - Interactions multiples' }
            }
          },
          {
            name: 'PMA / PMMA',
            color: '#B71C1C',
            tags: ['Amphétamine toxique', 'Très dangereux'],
            duration: '8-16 heures',
            warning: 'SUBSTANCE MORTELLE ! Historiquement vendue comme MDMA/Ecstasy (moins fréquent aujourd\'hui). Cause de nombreux décès. Seuil entre dose active et mortelle très mince.',
            effets: [
              'Stimulation intense et prolongée',
              'Hyperthermie extrême',
              'Hallucinations et agitation',
              'Tachycardie sévère',
              'Montée très lente (redosage mortel)'
            ],
            risques: [
              'MORT par hyperthermie',
              'MORT par arrêt cardiaque',
              'Convulsions incontrôlables',
              'Hémorragies cérébrales',
              'Défaillance multi-organes'
            ],
            conseils: [
              'ÉVITER ABSOLUMENT',
              'Tester SYSTÉMATIQUEMENT les "ecstasys"',
              'Si consommé par erreur : URGENCE MÉDICALE',
              'Ne JAMAIS redoser',
              'Refroidissement corporel immédiat'
            ],
            urgence: [
              'APPELER LE 15 IMMÉDIATEMENT',
              'Refroidir par tous moyens (glace, eau froide)',
              'Si convulsions : PLS, dégager espace',
              'Si inconscience : respiration artificielle',
              'Transport en urgence absolue'
            ],
            antidotes: [
              'AUCUN antidote spécifique',
              'Traitement symptomatique en réanimation',
              'Refroidissement agressif',
              'Benzodiazépines pour convulsions'
            ],
            interactions: {
              'TOUTES substances': { level: 'high', text: 'Risque MORTEL - Toxicité extrême' },
              'Chaleur': { level: 'high', text: 'Risque MORTEL - Hyperthermie fatale' },
              'Effort physique': { level: 'high', text: 'Risque MORTEL - Hyperthermie' }
            }
          },
          {
            name: 'Rohypnol (Roche)',
            color: '#1A237E',
            tags: ['Benzodiazépine', 'Hypnotique très puissant'],
            duration: '6-12 heures',
            warning: 'Benzodiazépine ultra-puissante. Substance de soumission chimique. Amnésie complète et vulnérabilité extrême.',
            effets: [
              'Sédation extrême et rapide',
              'Amnésie antérograde totale',
              'Relaxation musculaire complète',
              'Désinhibition extrême',
              'Perte de conscience possible'
            ],
            risques: [
              'SOUMISSION CHIMIQUE',
              'Amnésie complète (vulnérabilité)',
              'Dépression respiratoire mortelle',
              'Coma profond',
              'Agression sexuelle facilitée'
            ],
            conseils: [
              'NE JAMAIS utiliser récréativement',
              'Surveiller son verre en soirée',
              'Si suspicion : arrêter consommation, aide immédiate',
              'Usage médical strictement hospitalier',
              'Dépistage sanguin/urinaire rapide'
            ],
            urgence: [
              'Si suspicion de soumission : appeler 15 et police',
              'Si inconscience : PLS et surveillance respiratoire',
              'Si viol suspecté : ne pas se laver, préserver preuves',
              'Si dépression respiratoire : respiration artificielle',
              'Accompagnement psychologique urgent'
            ],
            antidotes: [
              'Flumazénil (seulement en milieu hospitalier)',
              'Surveillance respiratoire continue',
              'Antidote temporaire nécessitant répétition'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque MORTEL - Coma et dépression respiratoire' },
              'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Coma irréversible' },
              'Tous dépresseurs': { level: 'high', text: 'Risque MORTEL - Surdose fatale' }
            }
          },
          {
            name: 'MXE (Méthoxétamine)',
            color: '#6A5ACD',
            tags: ['Dissociatif', 'Research Chemical'],
            duration: '4-6 heures',
            warning: 'Analogue de la kétamine plus puissant et imprévisible. Risque élevé de "M-hole" et de dépendance psychologique.',
            effets: [
              'Dissociation esprit-corps',
              'Euphorie légère',
              'Distorsions sensorielles',
              'Sentiment de flottement',
              'Introspection profonde'
            ],
            risques: [
              'Entrée en "M-hole" avec risque de coma',
              'Troubles urinaires sévères',
              'Dépendance psychologique forte',
              'Confusion et amnésie',
              'Accidents par perte de coordination'
            ],
            conseils: [
              'Commencer par des microdoses (5-10mg)',
              'Éviter la redose pendant 2-3h minimum',
              'Ne jamais mélanger avec alcool ou dépresseurs',
              'Avoir un trip-sitter présent',
              'Environnement sûr et confortable'
            ],
            urgence: [
              'Si entrée en "M-hole" : surveiller respiration et position',
              'Si perte de coordination complète : sécuriser l\'environnement',
              'Si confusion extrême : rester calme et guider verbalement',
              'Si nausées ou vomissements : position latérale de sécurité',
              'Si dépression respiratoire : appeler le 15 immédiatement',
              'Si agitation ou panique : environnement calme et rassurant',
              'Si perte de conscience : PLS et surveillance constante',
              'Ne jamais laisser seul en cas de dissociation profonde'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
              'Dépresseurs': { level: 'high', text: 'Risque élevé - Coma' },
              'Stimulants': { level: 'medium', text: 'Masque les effets mutuellement' },
              'Kétamine': { level: 'high', text: 'Risque élevé - Surdose dissociative' }
            }
          },
          {
            name: '4-FA (4-Fluoroamphétamine)',
            color: '#FF6B35',
            tags: ['Stimulant', 'Entactogène'],
            duration: '6-10 heures',
            warning: 'Stimulant-entactogène populaire dans la scène électronique. Neurotoxicité possible avec usage répété.',
            effets: [
              'Stimulation énergique',
              'Euphorie et empathie',
              'Sociabilité accrue',
              'Endurance physique',
              'Concentration améliorée'
            ],
            risques: [
              'Neurotoxicité sérotoninergique',
              'Hyperthermie et déshydratation',
              'Troubles cardiovasculaires',
              'Insomnie et épuisement',
              'Dépression post-usage'
            ],
            conseils: [
              'Dose maximale 150mg',
              'Pas plus d\'une fois par mois',
              'Hydratation régulière',
              'Pauses fréquentes si on danse',
              'Éviter les redoses'
            ],
            urgence: [
              'Si hyperthermie : refroidir immédiatement et appeler le 15',
              'Si tachycardie sévère ou douleurs thoraciques : urgence médicale',
              'Si agitation extrême : environnement calme et sécurisé',
              'Si déshydratation : réhydratation progressive avec électrolytes',
              'Si convulsions : PLS et appeler le 15',
              'Si confusion ou paranoïa : rassurer et surveiller',
              'Si perte de conscience : PLS et appeler immédiatement le 15',
              'Si bruxisme sévère : protéger la langue et les dents'
            ],
            interactions: {
              'MDMA': { level: 'high', text: 'Risque élevé - Neurotoxicité' },
              'Alcool': { level: 'medium', text: 'Masque l\'ivresse' },
              'Antidépresseurs': { level: 'high', text: 'Syndrome sérotoninergique' },
              'Stimulants': { level: 'high', text: 'Risque cardiaque' }
            }
          },
          {
            name: 'α-PHP (Alpha-PHP)',
            color: '#DC143C',
            tags: ['Cathinone', 'Stimulant puissant'],
            duration: '2-4 heures',
            warning: 'Cathinone très addictive surnommée "Flakka". Extrêmement dangereuse avec tendance à la redose compulsive.',
            effets: [
              'Stimulation intense',
              'Euphorie de courte durée',
              'Hyperfocalisation',
              'Confiance excessive',
              'Éveil prolongé'
            ],
            risques: [
              'Redose compulsive immédiate',
              'Psychose et paranoia aiguë',
              'Hyperthermie dangereuse',
              'Convulsions et arrêt cardiaque',
              'Comportements violents et imprévisibles'
            ],
            conseils: [
              'ÉVITER - substance extrêmement dangereuse',
              'Si usage : dose unique max 10mg',
              'Ne jamais redoser',
              'Supervision médicale recommandée',
              'Jeter le reste immédiatement'
            ],
            urgence: [
              'APPELER IMMÉDIATEMENT LE 15 en cas de surdose',
              'Si agitation psychotique extrême : éviter la contention, sécuriser',
              'Si hyperthermie : refroidir d\'urgence (glace, douche froide)',
              'Si convulsions : PLS, dégager l\'espace, appeler le 15',
              'Si tachycardie ou arythmie : position semi-assise, urgence cardiaque',
              'Si comportement violent : maintenir distance de sécurité',
              'Si perte de conscience : PLS et réanimation si nécessaire',
              'Informer les secours de la substance (Alpha-PHP/Flakka)'
            ],
            interactions: {
              'Tous médicaments': { level: 'high', text: 'Interactions imprévisibles' },
              'Alcool': { level: 'high', text: 'Risque de coma' },
              'Stimulants': { level: 'high', text: 'Arrêt cardiaque' },
              'Dépresseurs': { level: 'high', text: 'Masque la toxicité' }
            }
          },
          {
            name: 'CanKet (2F-NENDCK)',
            color: '#8A2BE2',
            tags: ['Dissociatif', 'Nouvelle substance'],
            duration: '3-5 heures',
            warning: 'Substance dissociative découverte en 2022. Effets plus rapides et intenses que la kétamine. Très peu de données de sécurité.',
            effets: [
              'Dissociation rapide et puissante',
              'Distorsions visuelles intenses',
              'Désorientation spatiale',
              'Euphorie minimale',
              'Stimulation paradoxale'
            ],
            risques: [
              'Onset très rapide et imprévisible',
              'Nausées et vomissements',
              'Désorientation dangereuse',
              'Risque de "K-hole" violent',
              'Données toxicologiques insuffisantes'
            ],
            conseils: [
              'ÉVITER - substance trop récente',
              'Si usage : commencer par 5mg maximum',
              'Ne jamais prendre seul',
              'Test reagent obligatoire',
              'Environnement ultra-sécurisé'
            ],
            urgence: [
              'Si effets imprévisibles : appeler le 15 immédiatement',
              'Si désorientation extrême : guider calmement vers sécurité',
              'Si nausées importantes : position latérale de sécurité',
              'Si "K-hole" violent : surveiller respiration et température',
              'Si agitation ou confusion : environnement calme et peu stimulant',
              'Si dépression respiratoire : PLS et appeler le 15',
              'Si hyperthermie ou hypothermie : réguler température corporelle',
              'Informer les secours du nom exact (2F-NENDCK/CanKet)'
            ],
            interactions: {
              'Inconnus': { level: 'high', text: 'Toutes interactions inconnues' },
              'Alcool': { level: 'high', text: 'Risque de coma' },
              'Kétamine': { level: 'high', text: 'Surdose dissociative' },
              'Médicaments': { level: 'high', text: 'Interactions imprévisibles' }
            }
          },
          {
            name: '1P-LSD',
            color: '#9370DB',
            tags: ['Psychédélique', 'Prodrug LSD'],
            duration: '8-12 heures',
            warning: 'Prodrug du LSD présumé, mais qualité de synthèse variable et mécanisme de conversion pas entièrement élucidé. Effets généralement similaires au LSD mais possibles différences.',
            effets: [
              'Effets généralement similaires au LSD',
              'Hallucinations visuelles',
              'Introspection profonde',
              'Altération du temps',
              'Synesthésie'
            ],
            risques: [
              'Mêmes risques que le LSD',
              'Bad trip possible',
              'Anxiété et panique',
              'Accidents par déréalisation',
              'Révélation troubles mentaux latents'
            ],
            conseils: [
              'Même protocole que LSD',
              'Test set and setting crucial',
              'Trip-sitter expérimenté',
              'Dose progressive (50-100μg)',
              'Pas d\'usage si antécédents psychiatriques'
            ],
            urgence: [
              'Si bad trip : rassurer, environnement calme',
              'Si anxiété ou panique : respiration guidée, ancrage',
              'Si hallucinations terrifiantes : réorientation douce',
              'Si comportement dangereux : sécuriser sans contraindre',
              'Si symptômes physiques inquiétants : appeler le 15',
              'Rappeler que les effets sont temporaires (8-12h)',
              'Si désorientation totale : guide vocal constant',
              'Si symptômes persistants >24h : consultation médicale'
            ],
            interactions: {
              'Lithium': { level: 'high', text: 'Risque de convulsions' },
              'Antidépresseurs': { level: 'medium', text: 'Atténue les effets' },
              'Cannabis': { level: 'medium', text: 'Intensifie les effets' },
              'Alcool': { level: 'medium', text: 'Confusion accrue' }
            }
          },
          {
            name: '3-MeO-PCP',
            color: '#483D8B',
            tags: ['Dissociatif', 'Analogue PCP'],
            duration: '6-10 heures',
            warning: 'Dissociatif puissant analogue de la PCP. Très imprévisible avec risque de manie et de comportements dangereux.',
            effets: [
              'Dissociation profonde',
              'Euphorie maniaque',
              'Sentiment d\'invincibilité',
              'Analgésie puissante',
              'Distorsions temporelles'
            ],
            risques: [
              'Épisodes maniaques incontrôlables',
              'Comportements violents et imprudents',
              'Surdoses fréquentes (dosage difficile)',
              'Psychose prolongée',
              'Accidents graves par analgésie'
            ],
            conseils: [
              'ÉVITER - substance très dangereuse',
              'Si usage : microdoses uniquement (1-3mg)',
              'Attendre 2h avant toute redose',
              'Sitter expérimenté obligatoire',
              'Cacher objets dangereux et clés'
            ],
            urgence: [
              'Si épisode maniaque : éviter la confrontation, sécuriser',
              'Si comportement violent : maintenir distance, appeler police/15',
              'Si sentiment d\'invincibilité : prévenir actions dangereuses',
              'Si hyperthermie : refroidir et appeler le 15',
              'Si agitation extrême : environnement calme, éviter contention',
              'Si dissociation totale : surveillance constante',
              'Si blessures non ressenties : examiner le corps',
              'Si psychose prolongée : urgence psychiatrique'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque MORTEL - Coma' },
              'Dépresseurs': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'Stimulants': { level: 'high', text: 'Risque cardiaque et maniaque' },
              'Autres dissociatifs': { level: 'high', text: 'Surdose imprévisible' }
            }
          },
          {
            name: 'Clonazolam',
            color: '#2F4F4F',
            tags: ['Benzodiazépine', 'Research Chemical'],
            duration: '12-18 heures',
            warning: 'Benzodiazépine de recherche ultra-puissante. Amnésie totale et blackouts de plusieurs jours. Dépendance rapide.',
            effets: [
              'Sédation extrême',
              'Amnésie antérograde complète',
              'Désinhibition totale',
              'Anxiolyse puissante',
              'Relaxation musculaire'
            ],
            risques: [
              'Blackouts de 24-48h',
              'Comportements amnésiques dangereux',
              'Dépendance physique rapide (3-7 jours)',
              'Sevrage potentiellement mortel',
              'Redosage compulsif en amnésie'
            ],
            conseils: [
              'ÉVITER ABSOLUMENT',
              'Si usage : max 0.125mg (1/8 de mg)',
              'Donner produit à une personne de confiance',
              'Ne jamais redoser dans les 24h',
              'Surveillance médicale pour sevrage'
            ],
            urgence: [
              'Si blackout total : surveillance continue, sécuriser environnement',
              'Si comportements amnésiques dangereux : intervention immédiate',
              'Si dépression respiratoire : PLS et appeler le 15',
              'Si surdose : ne pas induire vomissements, appeler le 15',
              'Si redosage compulsif en amnésie : cacher/détruire le produit',
              'Si sevrage (convulsions) : urgence médicale absolue',
              'Si coma profond : PLS, surveillance respiratoire, appeler 15',
              'Informer les secours (non détectable aux tests standards)'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque MORTEL - Coma irréversible' },
              'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'Tous dépresseurs': { level: 'high', text: 'Risque MORTEL - Surdose' },
              'Stimulants': { level: 'high', text: 'Masque la toxicité mutuelle' }
            }
          },
          {
            name: '2-FMA (2-Fluorométhamphétamine)',
            color: '#FF8C00',
            tags: ['Stimulant', 'Amphétamine fluorée'],
            duration: '8-12 heures',
            warning: 'Stimulant fonctionnel de longue durée. Moins récréatif que d\'autres amphétamines mais risque cardiovasculaire.',
            effets: [
              'Stimulation douce et prolongée',
              'Concentration améliorée',
              'Éveil sans euphorie',
              'Motivation accrue',
              'Suppression de l\'appétit'
            ],
            risques: [
              'Insomnie prolongée (24-48h)',
              'Troubles cardiovasculaires',
              'Épuisement par surstimulation',
              'Dépendance fonctionnelle',
              'Neurotoxicité potentielle'
            ],
            conseils: [
              'Dose maximale 30mg',
              'Usage occasionnel uniquement',
              'Prise tôt le matin',
              'Supplémentation magnésium',
              'Repos forcé après usage'
            ],
            urgence: [
              'Si insomnie prolongée (>48h) : consulter un médecin',
              'Si tachycardie ou palpitations : repos et surveillance',
              'Si hyperthermie légère : rafraîchir et hydrater',
              'Si anxiété ou agitation : techniques de relaxation',
              'Si épuisement extrême : repos immédiat et réhydratation',
              'Si tremblements importants : magnésium et repos',
              'Si douleurs thoraciques : arrêter et consulter',
              'Si symptômes persistants >72h : avis médical'
            ],
            interactions: {
              'Antidépresseurs': { level: 'medium', text: 'Interactions sérotoninergiques' },
              'Caféine': { level: 'medium', text: 'Sursimulation cardiaque' },
              'Alcool': { level: 'medium', text: 'Masque l\'ivresse' },
              'Autres stimulants': { level: 'high', text: 'Risque cardiaque' }
            }
          },
          {
            name: 'Caféine',
            color: '#6D4C41',
            tags: ['Stimulant', 'Légal'],
            duration: '3-6 heures',
            warning: 'Stimulant banal mais pouvant aggraver l\'anxiété, la tachycardie et l\'insomnie. Risque accru en cas de mélange avec d\'autres stimulants.',
            effets: [
              'Éveil et diminution de la fatigue',
              'Amélioration temporaire de l\'attention',
              'Stimulation cardiaque',
              'Réduction de l\'appétit'
            ],
            risques: [
              'Anxiété, agitation',
              'Tachycardie, palpitations',
              'Insomnie',
              'Déshydratation légère (diurèse)',
              'Maux d\'estomac / reflux'
            ],
            conseils: [
              'Éviter l\'association avec autres stimulants (cocaïne, amphétamines, cathinones)',
              'Hydratation régulière',
              'Limiter en soirée (risque d\'insomnie)',
              'Si anxiété : réduire/arrêter et respirations lentes'
            ],
            urgence: [
              'Si douleur thoracique : arrêter et appeler le 15/112',
              'Si palpitations fortes : repos, eau, éviter stimulants',
              'Si crise de panique : environnement calme, respiration guidée',
              'Si vomissements persistants ou malaise : avis médical'
            ],
            interactions: {
              'Cocaïne': { level: 'high', text: 'Risque élevé - Surcharge cardiaque' },
              'Amphétamines': { level: 'high', text: 'Risque élevé - Tachycardie, anxiété' },
              'MDMA': { level: 'medium', text: 'Risque modéré - Hyperthermie/tachycardie accrues' },
              'Alcool': { level: 'medium', text: 'Risque modéré - Masque la fatigue et l\'ivresse' }
            }
          },
          {
            name: 'Nicotine',
            color: '#546E7A',
            tags: ['Stimulant', 'Dépendance', 'Légal'],
            duration: '30-120 minutes',
            warning: 'Fort potentiel addictif. Peut augmenter la fréquence cardiaque et aggraver nausées/vertiges, surtout en mélange ou à jeun.',
            effets: [
              'Stimulation et vigilance',
              'Sensation de détente paradoxale',
              'Diminution de l\'appétit',
              'Augmentation du rythme cardiaque'
            ],
            risques: [
              'Dépendance rapide',
              'Nausées, vomissements (surdosage nicotine)',
              'Vertiges, malaise',
              'Irritation respiratoire (vape/fumée)'
            ],
            conseils: [
              'Éviter à jeun et en cas de nausées',
              'Si malaise: s\'asseoir, respirer, boire un peu d\'eau',
              'Limiter si déjà tachycardie ou anxiété'
            ],
            urgence: [
              'Si vomissements incoercibles : surveillance et avis médical',
              'Si malaise avec sueurs/froid : s\'allonger, surélever jambes',
              'Si douleur thoracique : appeler 15/112'
            ],
            interactions: {
              'Alcool': { level: 'medium', text: 'Risque modéré - Nausées, malaise' },
              'Stimulants': { level: 'medium', text: 'Risque modéré - Tachycardie/anxiété' },
              'Cannabis': { level: 'medium', text: 'Risque modéré - Vertiges/nausées' }
            }
          },
          {
            name: 'Alprazolam',
            color: '#455A64',
            tags: ['Benzodiazépine', 'Dépresseur'],
            duration: '6-12 heures',
            warning: 'Benzodiazépine à risque de dépendance et de blackouts, surtout en mélange. Peut masquer l\'intoxication et favoriser le redosage d\'autres substances.',
            effets: [
              'Anxiolyse',
              'Sédation',
              'Relaxation musculaire',
              'Amnésie (selon dose)'
            ],
            risques: [
              'Blackouts et comportements à risque',
              'Dépendance et sevrage dangereux',
              'Chutes/accidents',
              'Dépression respiratoire en mélange'
            ],
            conseils: [
              'Éviter absolument l\'alcool et les opioïdes',
              'Ne pas redoser sans délai (effets retardés)',
              'Si usage : rester accompagné et en lieu sûr'
            ],
            urgence: [
              'Si somnolence extrême ou respiration lente : PLS et appeler le 15',
              'Si coma : PLS, surveillance respiratoire, 15/112',
              'Ne pas faire vomir'
            ],
            antidotes: [
              'Flumazénil (uniquement en milieu médical, peut déclencher des convulsions)'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'Opioïdes': { level: 'high', text: 'Risque MORTEL - Surdose' },
              'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Coma' },
              'Stimulants': { level: 'high', text: 'Masque la toxicité et favorise la prise de risques' }
            }
          },
          {
            name: 'Diazépam',
            color: '#37474F',
            tags: ['Benzodiazépine', 'Dépresseur'],
            duration: '12-48 heures',
            warning: 'Benzodiazépine longue durée. Accumulation possible (somnolence le lendemain) et risque majeur en mélange avec alcool/opioïdes.',
            effets: [
              'Anxiolyse',
              'Sédation',
              'Relâchement musculaire',
              'Effet anticonvulsivant'
            ],
            risques: [
              'Somnolence prolongée',
              'Chutes/accidents',
              'Dépendance et sevrage dangereux',
              'Dépression respiratoire en mélange'
            ],
            conseils: [
              'Éviter alcool/opioïdes/GHB',
              'Ne pas conduire ni faire d\'activité à risque',
              'Espacer fortement et éviter usage régulier'
            ],
            urgence: [
              'Si respiration lente : PLS et appel 15/112',
              'Si confusion sévère : sécuriser, surveillance',
              'Ne pas faire vomir'
            ],
            antidotes: [
              'Flumazénil (uniquement en milieu médical, peut déclencher des convulsions)'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque MORTEL - Coma' },
              'Opioïdes': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Coma' }
            }
          },
          {
            name: 'Fentanyl',
            color: '#B71C1C',
            tags: ['Opioïde', 'Surdose'],
            duration: '1-3 heures (variable selon voie)',
            warning: 'Opioïde extrêmement puissant. Risque de surdose mortelle même à très faible dose. Peut contaminer d\'autres produits (poudres/pilules).',
            effets: [
              'Analgésie intense',
              'Sédation',
              'Euphorie (selon dose)',
              'Dépression respiratoire'
            ],
            risques: [
              'Surdose mortelle (respiration qui ralentit/arrête)',
              'Perte de conscience',
              'Tolérance et dépendance rapides',
              'Contamination croisée'
            ],
            conseils: [
              'Utiliser des bandelettes de test fentanyl si disponibles',
              'Ne jamais consommer seul (buddy system)',
              'Éviter absolument alcool/benzos/GHB',
              'Avoir de la naloxone si possible'
            ],
            urgence: [
              'Signes: respiration lente, peau bleutée, inconscience → appeler 15/112',
              'Administrer naloxone si disponible, répéter selon protocole',
              'PLS + surveillance respiration',
              'Ne pas laisser seul, commencer RCP si arrêt respiratoire'
            ],
            antidotes: [
              'Naloxone (antidote opioïdes)'
            ],
            interactions: {
              'Benzodiazépines': { level: 'high', text: 'Risque MORTEL - Dépression respiratoire' },
              'Alcool': { level: 'high', text: 'Risque MORTEL - Coma' },
              'GHB/GBL': { level: 'high', text: 'Risque MORTEL - Coma' }
            }
          },
          {
            name: 'Buprénorphine',
            color: '#C62828',
            tags: ['Opioïde', 'Traitement'],
            duration: '12-24 heures',
            warning: 'Opioïde (souvent en traitement). Le mélange avec alcool/benzos reste dangereux. Peut précipiter un manque si pris trop tôt après un opioïde plein agoniste.',
            effets: [
              'Analgésie',
              'Diminution du craving',
              'Sédation (selon dose)',
              'Dépression respiratoire (surtout en mélange)'
            ],
            risques: [
              'Dépression respiratoire en mélange',
              'Somnolence et chutes',
              'Précipitation du sevrage (selon contexte)',
              'Dépendance'
            ],
            conseils: [
              'Éviter alcool/benzos/GHB',
              'Ne pas associer à d\'autres opioïdes sans avis médical',
              'Ne pas conduire si somnolence'
            ],
            urgence: [
              'Si respiration lente : PLS et appeler le 15/112',
              'Si confusion importante : surveillance, éviter chute'
            ],
            antidotes: [
              'Naloxone (antidote opioïdes, peut nécessiter plusieurs doses)'
            ],
            interactions: {
              'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
              'Alcool': { level: 'high', text: 'Risque élevé - Coma' }
            }
          },
          {
            name: 'Kratom',
            color: '#2E7D32',
            tags: ['Opioïde-like', 'Plante'],
            duration: '4-6 heures',
            warning: 'Plante aux effets opioïde-like (dose-dépendants). Risque de dépendance, nausées et interactions dangereuses avec dépresseurs.',
            effets: [
              'Effet stimulant à faible dose',
              'Effet sédatif/analgésique à dose plus élevée',
              'Diminution de l\'anxiété (variable)',
              'Relaxation'
            ],
            risques: [
              'Nausées/vomissements',
              'Somnolence',
              'Dépendance et sevrage',
              'Dépression respiratoire en mélange (rare seul)'
            ],
            conseils: [
              'Éviter alcool/benzos/opioïdes',
              'Commencer bas et attendre les effets',
              'Hydratation, éviter à jeun si nausées'
            ],
            urgence: [
              'Si somnolence extrême + respiration lente : PLS et appeler le 15/112',
              'Si vomissements répétés : surveillance (risque aspiration)'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque élevé - Sédation, vomissements' },
              'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
              'Opioïdes': { level: 'high', text: 'Risque élevé - Surdose cumulée' }
            }
          },
          {
            name: '6-APB',
            color: '#AD1457',
            tags: ['Empatogène', 'Stimulant', 'Research Chemical'],
            duration: '6-12 heures',
            warning: 'Empathogène long et parfois très dosé selon la forme (succinate/HCl). Risque d\'hyperthermie, tachycardie et syndrome sérotoninergique en mélange.',
            effets: [
              'Euphorie et empathie',
              'Stimulation prolongée',
              'Sensations tactiles accrues',
              'Sociabilité'
            ],
            risques: [
              'Hyperthermie/déshydratation',
              'Tachycardie et hypertension',
              'Insomnie prolongée',
              'Syndrome sérotoninergique (mélanges)'
            ],
            conseils: [
              'Commencer bas et attendre (montée lente)',
              'Hydratation + pauses au frais',
              'Éviter mélanges sérotoninergiques (MDMA, ISRS, tramadol, DXM)',
              'Tester la substance'
            ],
            urgence: [
              'Si hyperthermie : refroidir + appeler 15/112',
              'Si confusion, rigidité, tremblements : urgence (sérotonine)',
              'Si douleur thoracique : urgence'
            ],
            interactions: {
              'ISRS/Antidépresseurs': { level: 'high', text: 'Risque élevé - Syndrome sérotoninergique' },
              'MDMA': { level: 'high', text: 'Risque élevé - Surcharge sérotoninergique' },
              'Tramadol': { level: 'high', text: 'Risque élevé - Convulsions/sérotonine' },
              'Alcool': { level: 'medium', text: 'Risque modéré - Déshydratation accrue' }
            }
          },
          {
            name: '5-MeO-DMT',
            color: '#F4511E',
            tags: ['Psychédélique', 'Très puissant'],
            duration: '10-30 minutes (fumée)',
            warning: 'Psychédélique extrêmement puissant. Risque de perte de contrôle et de comportements dangereux si environnement non sécurisé.',
            effets: [
              'Altération massive de la conscience',
              'Expérience intense et rapide',
              'Perte de repères corporels',
              'Possibles nausées'
            ],
            risques: [
              'Chutes/traumatismes (perte de contrôle)',
              'Paniques intenses',
              'Déclenchement troubles psychiques latents',
              'Risques accrus en mélange'
            ],
            conseils: [
              'Sitter expérimenté obligatoire',
              'Allongé en lieu sécurisé (rien d\'dangereux autour)',
              'Doser extrêmement précisément',
              'Éviter tout mélange'
            ],
            urgence: [
              'Si agitation dangereuse : sécuriser sans contraindre',
              'Si vomissements : PLS pour éviter l\'étouffement',
              'Si symptômes physiques inquiétants : appeler 15/112'
            ],
            interactions: {
              'MAOIs': { level: 'high', text: 'Risque élevé - Potentialisation dangereuse' },
              'ISRS': { level: 'medium', text: 'Risque moyen - effets modifiés' },
              'Alcool': { level: 'high', text: 'Risque élevé - perte de contrôle accrue' }
            }
          },
          {
            name: '2F-DCK (2-Fluorodéschlorokétamine)',
            color: '#6A1B9A',
            tags: ['Dissociatif', 'Analogue kétamine'],
            duration: '2-4 heures',
            warning: 'Dissociatif proche de la kétamine, parfois plus long. Risque de surdose dissociative et de comportements dangereux si redose.',
            effets: [
              'Dissociation',
              'Analgésie',
              'Euphorie (variable)',
              'Altération du temps'
            ],
            risques: [
              'Chutes/accidents',
              'Nausées/vomissements',
              'K-hole / immobilisation',
              'Données limitées sur la toxicité long terme'
            ],
            conseils: [
              'Éviter les mélanges dépresseurs (alcool, benzos, opioïdes)',
              'Commencer bas et attendre (montée parfois lente)',
              'Environnement sécurisé, assis/allongé',
              'Tester la substance'
            ],
            urgence: [
              'Si perte de conscience : PLS et surveillance',
              'Si vomissements : prévenir l\'étouffement',
              'Si respiration lente : appeler 15/112'
            ],
            interactions: {
              'Alcool': { level: 'high', text: 'Risque élevé - Coma/vomissements' },
              'Opioïdes': { level: 'high', text: 'Risque élevé - Dépression respiratoire' },
              'Benzodiazépines': { level: 'high', text: 'Risque élevé - Dépression respiratoire' }
            }
          }
        ]
    };
  },
  computed: {
    currentSubstance() {
      return this.substances.find(substance => substance.name === this.selectedSubstance);
    },
    // Récupère tous les tags uniques de toutes les substances
    availableTags() {
      const allTags = this.substances.flatMap(substance => substance.tags);
      return [...new Set(allTags)].sort();
    },
    // Filtre les substances par nom ou tag, puis par catégorie sélectionnée
    filteredSubstances() {
      // Filtrer d'abord par la recherche texte
      let filtered = this.substances.filter(substance =>
        substance.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        substance.tags.some(tag => tag.toLowerCase().includes(this.searchQuery.toLowerCase()))
      );
      
      // Filtrer par la catégorie sélectionnée
      if (this.selectedCategory) {
        filtered = filtered.filter(substance =>
          substance.tags.includes(this.selectedCategory)
        );
      }
      
      // Trier par ordre alphabétique
      return filtered.sort((a, b) => a.name.localeCompare(b.name));
    }
  },
  methods: {
    selectSubstance(name) {
      this.selectedSubstance = name;
      this.activeTab = 'effets';
      document.body.style.overflow = 'hidden';
    },
    closeDetail() {
      this.selectedSubstance = '';
      document.body.style.overflow = '';
    },
    filterByCategory() {
      // La méthode est automatiquement appelée par le v-model
      // Pas besoin de logique supplémentaire
    },
    clearCategoryFilter() {
      this.selectedCategory = '';
    },
    resetFilters() {
      this.searchQuery = '';
      this.selectedCategory = '';
    }
  }
};
</script>

<style scoped>
.substances-container {
  padding: 1rem;
  padding-bottom: 2rem;
  width: 100%;
  overflow-y: auto;
  min-height: calc(100vh - 60px);
  padding-bottom: 5rem;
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

.search-container {
  margin-bottom: 1.5rem;
}

.search-box {
  position: relative;
  width: 100%;
}

.search-input {
  width: 100%;
  padding: 0.8rem 1rem 0.8rem 2.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 30px;
  background-color: rgba(255, 255, 255, 0.07);
  color: var(--light-text);
  font-size: 0.9rem;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  background-color: rgba(255, 255, 255, 0.1);
}

.search-icon {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  color: var(--dim-text);
  font-size: 1rem;
}

.category-filter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
}

.category-dropdown {
  flex: 1;
  max-width: 300px;
  padding: 0.6rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius);
  background-color: rgba(255, 255, 255, 0.07);
  color: var(--light-text);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
}

.category-dropdown:focus {
  outline: none;
  border-color: var(--primary-color);
  background-color: rgba(255, 255, 255, 0.1);
}

.category-dropdown option {
  background-color: var(--dark-bg);
  color: var(--light-text);
  padding: 0.5rem;
}

.clear-category-button {
  background-color: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--dim-text);
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.clear-category-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
  color: var(--light-text);
}

.substances-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.substance-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
  position: relative;
  height: 100%;
}

.substance-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
}

.substance-color-bar {
  height: 6px;
  width: 100%;
}

.substance-content {
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.substance-icon {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
}

.substance-info {
  overflow: hidden;
}

.substance-name {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.3rem 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.substance-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.substance-tag {
  font-size: 0.7rem;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 0.2rem 0.5rem;
  white-space: nowrap;
}

/* Substance Detail Modal */
.substance-detail-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
  overflow-y: auto;
  overflow-x: hidden;
}

.substance-detail {
  background-color: var(--dark-bg);
  border-radius: var(--border-radius);
  width: 100%;
  max-width: 500px;
  max-height: none;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slide-up 0.3s ease-out;
  margin: 4rem 0;
}

@keyframes slide-up {
  from { transform: translateY(50px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.detail-header {
  display: flex;
  align-items: center;
  padding: 1.2rem;
  gap: 1rem;
  position: relative;
}

.substance-icon.large {
  width: 50px;
  height: 50px;
  font-size: 1.2rem;
}

.detail-title {
  flex: 1;
}

.detail-title h2 {
  font-size: 1.4rem;
  margin: 0 0 0.2rem 0;
}

.close-button {
  background: transparent;
  border: none;
  color: var(--dim-text);
  font-size: 1.8rem;
  line-height: 1;
  cursor: pointer;
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  padding: 0.2rem;
}

.detail-content {
  padding: 0 1.2rem;
  overflow-y: auto;
  flex: 1;
  max-height: calc(100vh - 200px);
}

.detail-section {
  display: flex;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.section-icon {
  flex-shrink: 0;
  font-size: 1.5rem;
}

.section-content {
  flex: 1;
}

.section-content h3 {
  font-size: 1rem;
  margin: 0 0 0.5rem 0;
}

.section-content p {
  font-size: 0.9rem;
  line-height: 1.4;
  color: var(--dim-text);
  margin: 0;
}

.detail-section.warning .section-content h3 {
  color: #FF6B6B;
}

.detail-section.duration {
  padding-bottom: 1.5rem;
}

.tabs {
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 1rem;
}

.tab-button {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--dim-text);
  padding: 0.8rem 0.5rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 2px solid transparent;
}

.tab-button.active {
  color: var(--light-text);
  border-bottom-color: var(--primary-color);
}

.tab-content {
  padding: 1.5rem 0;
}

.tab-pane {
  animation: fade-in 0.2s ease-out;
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.info-list {
  padding-left: 1.5rem;
  margin: 0;
}

.info-list li {
  margin-bottom: 0.8rem;
  font-size: 0.9rem;
  line-height: 1.4;
  color: var(--dim-text);
}

.info-list.urgence li {
  color: #FF6B6B;
}

.info-list.antidotes li {
  color: #4CAF50;
  font-weight: 500;
}

.section-title {
  font-size: 1.1rem;
  margin: 0 0 1rem 0;
  padding-top: 1.5rem;
}

.interaction-table {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: var(--border-radius);
  overflow: hidden;
}

.interaction-row {
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  flex-wrap: wrap;
}

.interaction-row:last-child {
  border-bottom: none;
}

.interaction-substance {
  padding: 0.7rem;
  width: 100%;
  font-size: 0.85rem;
  font-weight: 500;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.05);
}

.interaction-risk {
  padding: 0.7rem;
  width: 100%;
  font-size: 0.85rem;
  position: relative;
  padding-left: 1.8rem;
}

.interaction-risk::before {
  content: '';
  position: absolute;
  left: 0.7rem;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.risk-high {
  color: #FF6B6B;
}

.risk-high::before {
  background-color: #FF6B6B;
}

.risk-medium {
  color: #FFA726;
}

.risk-medium::before {
  background-color: #FFA726;
}

.risk-low {
  color: #66BB6A;
}

.risk-low::before {
  background-color: #66BB6A;
}

.detail-footer {
  padding: 1rem;
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.close-detail-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 30px;
  padding: 0.8rem 2rem;
  font-size: 0.9rem;
  cursor: pointer;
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

.empty-state {
  text-align: center;
  padding: 2rem;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  margin-top: 1.5rem;
}

.empty-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  opacity: 0.6;
}

.empty-text {
  font-size: 1.1rem;
  color: var(--dim-text);
  margin-bottom: 1rem;
}

.reset-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 30px;
  padding: 0.8rem 2rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.reset-button:hover {
  background-color: #4A56B8;
}

@media (max-width: 600px) {
  .category-dropdown {
    max-width: none;
    flex: 1;
  }
  
  .clear-category-button {
    width: 28px;
    height: 28px;
    font-size: 0.8rem;
  }
}

@media (min-width: 768px) {
  .substances-container {
    padding: 1.5rem;
  }
  
  .page-title {
    font-size: 1.8rem;
  }
  
  .page-subtitle {
    font-size: 1rem;
  }
  
  .substances-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  }
}
</style>