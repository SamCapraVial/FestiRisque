# 🧬 Guide d'Intégration des APIs d'Interactions

## 📋 Vue d'ensemble

FestiRisque intègre maintenant les APIs externes **TripSit** et **Mixtures.info** pour améliorer la précision et la fiabilité des données d'interactions entre substances.

## 🎯 Objectifs de l'intégration

### ✅ Avantages obtenus :
- **Données centralisées** : Sources fiables unifiées
- **Interactions plus précises** : Basées sur les dernières recherches
- **Informations sur les effets** : Augmentation/réduction d'effets documentée
- **Mise à jour automatique** : Synchronisation avec les bases de données externes
- **Fallback robuste** : Données locales si APIs indisponibles

## 🔧 Architecture technique

### 📁 Fichiers modifiés :
```
frontend/src/
├── utils/InteractionAPI.js          # Gestionnaire d'APIs centralisé
├── views/conseils.vue               # Intégration dans l'interface
└── INTEGRATION_API_GUIDE.md         # Ce guide
```

### 🧬 Flux de données :

```mermaid
graph TD
    A[Chargement page] --> B[Vérification cache local]
    B --> C{Cache valide?}
    C -->|Oui| D[Utiliser cache]
    C -->|Non| E[Charger TripSit API]
    E --> F[Charger données Mixtures.info]
    F --> G[Intégrer avec données locales]
    G --> H[Mettre à jour interface]
    H --> I[Sauvegarder cache]
```

## 📊 Sources de données

### 🏠 **TripSit API**
- **URL** : `https://raw.githubusercontent.com/TripSit/drugs/main/combos.json`
- **Type** : JSON statique (mise à jour communautaire)
- **Format** : Matrice de combinaisons avec statuts de risque
- **Fiabilité** : Élevée (communauté experte, peer-reviewed)

### 🔬 **Mixtures.info**
- **Status** : API non publique (intégration future)
- **Alternative** : Données validées scientifiquement intégrées manuellement
- **Focus** : Corrections précises des interactions (ex: ISRS + MDMA)

### 💾 **Base locale FestiRisque**
- **Rôle** : Fallback et données spécialisées RDR française
- **Avantages** : Toujours disponible, contexte français
- **Sources** : MILDECA, Drogues Info Service, associations agréées

## 🔄 Système de mapping

### 📝 Correspondances TripSit → FestiRisque :
```javascript
const tripSitMappings = {
  'Dangerous': 'Danger',
  'Unsafe': 'Danger', 
  'Low Risk & Synergy': 'Précaution',
  'Low Risk & No Synergy': 'Précaution',
  'Low Risk & Decrease': 'Précaution',
  'Safe': '-'
};
```

### 🏷️ Normalisation des noms de substances :
```javascript
const mappings = {
  'MDMA': ['mdma', 'ecstasy', 'molly'],
  'LSD': ['lsd', 'acid', 'lsd-25'],
  'Cannabis': ['cannabis', 'weed', 'marijuana', 'thc'],
  'Kétamine': ['ketamine', 'ket', 'k'],
  // ...
};
```

## ⚡ Fonctionnalités avancées

### 📈 **Modifications d'effets documentées**
L'intégration inclut des informations sur :
- **Synergies** : Effets combinés positifs
- **Potentialisation** : Amplification d'effets spécifiques
- **Masquage** : Effets masqués pouvant être dangereux
- **Toxicité** : Formations de métabolites toxiques

### 💾 **Système de cache intelligent**
- **Durée** : 24h pour éviter surcharge des APIs
- **Stockage** : localStorage du navigateur
- **Compression** : JSON optimisé
- **Invalidation** : Automatique selon timestamps

### 🛡️ **Gestion d'erreurs robuste**
```javascript
try {
  await this.loadTripSitData();
} catch (error) {
  console.warn('⚠️ TripSit API indisponible:', error);
  // Fallback vers données locales
}
```

## 🎨 Interface utilisateur

### 📊 **Indicateurs visuels**
- ✅ **API chargée** : Badge vert avec timestamp
- 🔄 **API en cours** : Badge orange avec animation
- ❌ **API échouée** : Badge rouge (futur)

### 📱 **Responsive design**
- Affichage adaptatif des sources de données
- Indicateurs compacts sur mobile
- Détails étendus sur desktop

## 🧪 Tests et validation

### ✅ **Tests d'intégration**
```javascript
// Tester le chargement des APIs
await enhanceWithAPIs();
console.assert(this.apiEnhanced === true);

// Tester la normalisation
const normalized = normalizeDrugName('MDMA');
console.assert(normalized === 'MDMA');

// Tester les interactions améliorées
const interaction = await getEnhancedInteractionInfo('MDMA', 'Alcool');
console.assert(interaction.sources.includes('TripSit'));
```

### 🔍 **Validation des données**
- Vérification cohérence avec base locale
- Détection conflits entre sources
- Logs détaillés pour debug

## 📈 Métriques et monitoring

### 📊 **Statistiques collectées**
- Taux de succès des APIs
- Temps de réponse
- Fréquence d'utilisation du cache
- Erreurs rencontrées

### 🎯 **Objectifs de performance**
- Chargement API < 3 secondes
- Cache hit ratio > 80%
- Fallback instantané si API down

## 🚀 Roadmap future

### 📅 **Phase 2** (Q1 2025)
- [ ] Intégration API officielle Mixtures.info
- [ ] Système de notifications de mise à jour
- [ ] Interface admin pour gérer les sources

### 📅 **Phase 3** (Q2 2025)
- [ ] API temps réel avec WebSockets
- [ ] Machine learning pour prédiction d'interactions
- [ ] Intégration avec autres bases de données (PsychonautWiki, etc.)

## 🛠️ Maintenance

### 🔄 **Mise à jour des données**
- TripSit : Automatique via GitHub releases
- Mixtures.info : Manuel (en attente API)
- Base locale : Mise à jour continue par l'équipe

### 🐛 **Debugging**
```javascript
// Activer les logs détaillés
localStorage.setItem('festirisque_debug_api', 'true');

// Vider le cache pour retester
interactionAPI.clearCache();

// Statistiques du cache
console.log(interactionAPI.getCacheStats());
```

## 📞 Contact et support

### 👥 **Équipe responsable**
- **Développeur principal** : Sam Capra-VIAL
- **Email** : festirisqueapp@gmail.com
- **Sources** : APIs communautaires (TripSit, Mixtures.info)

### 🔗 **Liens utiles**
- [TripSit GitHub](https://github.com/TripSit/drugs)
- [Mixtures.info](https://mixtures.info/)
- [Documentation API TripSit](https://wiki.tripsit.me/index.php?title=Factsheets)

---

**📝 Dernière mise à jour** : Décembre 2024  
**🔢 Version** : 2.3.94  
**📊 Statut** : ✅ Intégration TripSit active, Mixtures.info en développement 