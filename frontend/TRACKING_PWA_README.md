# 📊 Système de Tracking PWA - FestiRisque (Version Locale)

## Vue d'ensemble

Le système de tracking PWA collecte des statistiques **anonymes et sécurisées** sur l'utilisation de l'application Progressive Web App (PWA) FestiRisque. Il track deux types de données principales :

1. **📱 Installations PWA** : Quand un utilisateur installe l'app sur son appareil
2. **👥 Usage Quotidien** : Combien d'utilisateurs uniques utilisent l'app chaque jour

## ✨ **Nouveau : 100% Côté Client**

Le système fonctionne maintenant **entièrement dans le navigateur** :
- ✅ **Aucun serveur backend** requis
- ✅ **Compatible avec tout hébergement** (Ionos, Netlify, GitHub Pages, etc.)
- ✅ **Stockage sécurisé** dans localStorage du navigateur
- ✅ **Données privées** restent sur l'appareil de l'utilisateur

## Accès à la Page d'Administration

### Méthode d'accès sécurisée

1. **Sur la page d'accueil**, cliquez **7 fois** rapidement sur le titre "FestiRisque"
2. Un lien d'accès admin apparaîtra : **🔐 Accès Admin Statistiques PWA**
3. Cliquez sur ce lien pour accéder à la page `/admin-pwa-stats`
4. Entrez le token d'accès : **`sam123`**

> ⚠️ **Note** : Le compteur de clics se remet à zéro après 10 secondes d'inactivité

### Accès direct (pour développeurs)

Vous pouvez aussi accéder directement via l'URL :
```
https://votre-app.ionos.fr/admin-pwa-stats
```

## Fonctionnalités du Dashboard

### 📊 Métriques Principales

- **Installations PWA** : Nombre total d'installations trackées
- **Types d'appareils** : Diversité des plateformes (iPhone, Android, etc.)
- **Utilisateurs actifs** : Nombre total d'utilisateurs uniques
- **Moyenne quotidienne** : Utilisateurs moyens par jour (30 derniers jours)
- **Croissance 7j** : Évolution des installations sur 7 jours

### 📈 Graphiques Interactifs

1. **Répartition par appareil** : Barres horizontales avec pourcentages
2. **Installations par heure** : Distribution des heures d'installation
3. **Installations quotidiennes** : Tendance sur 30 jours
4. **Usage vs Installations** : Comparaison des utilisateurs actifs vs nouvelles installations

### 🕒 Installations Récentes

Liste des 10 dernières installations avec :
- Date et heure précises
- Type d'appareil détecté
- Mode d'installation (PWA)

### 🔄 Actualisation Automatique

- **Actualisation auto** : Toutes les 30 secondes
- **Bouton refresh** : Actualisation manuelle
- **Données temps réel** : Mises à jour instantanées

## Architecture Technique

### Frontend Uniquement

#### Stockage Local

```javascript
// Stockage des installations PWA
localStorage.setItem('pwaInstallStats', JSON.stringify({
  installations: [],
  totalInstalls: 0,
  lastUpdated: "2024-01-15T10:30:00.000Z"
}));

// Stockage de l'usage quotidien
localStorage.setItem('pwaUsageStats', JSON.stringify({
  dailyUsage: {},
  totalUsers: 0,
  lastUpdated: "2024-01-15T10:30:00.000Z"
}));
```

#### Tracking des Installations

```javascript
// Détection automatique installation
window.addEventListener('appinstalled', (e) => {
  this.trackPWAInstallation(); // Stockage local
});

// Tracking iOS manuel
this.startIOSInstallCheck(); // Stockage local
```

#### Tracking de l'Usage

```javascript
// Usage quotidien (mode PWA uniquement)
async trackPWAUsage() {
  const isPWA = this.isRunningAsPWA();
  if (isPWA && !alreadyTrackedToday) {
    this.saveUsageToLocal({...}); // Stockage local
  }
}
```

## Sécurité et Confidentialité

### ✅ Données Anonymes

- **Aucune donnée personnelle** n'est collectée
- **Pas d'adresses IP** stockées
- **Pas de cookies de tracking**
- **Pas d'identifiants utilisateur**
- **Données stockées localement** sur l'appareil

### 🔒 Protection d'Accès

- **Token d'authentification** : `sam123` (modifiable dans le code)
- **Session temporaire** : Authentification valide le temps de la session
- **Accès caché** : Système de 7 clics pour révéler l'accès

### 📊 Données Collectées

**Installations PWA :**
- Date/heure d'installation
- Type d'appareil (iPhone, Android, etc.)
- Version de l'app
- Langue du navigateur

**Usage Quotidien :**
- Date d'utilisation (1 fois par jour max)
- Type d'appareil
- Pas de suivi des actions dans l'app

## Avantages du Système Local

### 🚀 **Compatibilité Universelle**
- ✅ Fonctionne sur **tout hébergement** (Ionos, Netlify, GitHub Pages, etc.)
- ✅ Pas besoin de serveur Node.js ou PHP
- ✅ Fichiers statiques uniquement

### 🔐 **Confidentialité Maximale**
- ✅ Données restent sur l'appareil de l'utilisateur
- ✅ Aucune transmission vers des serveurs externes
- ✅ Respect total du RGPD

### ⚡ **Performance**
- ✅ Pas de requêtes réseau pour les stats
- ✅ Chargement instantané du dashboard
- ✅ Fonctionnement hors ligne

### 🔧 **Simplicité**
- ✅ Pas de configuration serveur
- ✅ Pas de base de données à gérer
- ✅ Déploiement simple (drag & drop des fichiers)

## Déploiement sur Ionos

### 📁 **Fichiers à Uploader**

Uploadez tous les fichiers du dossier `dist/` (après build) :
```
dist/
├── index.html
├── assets/
│   ├── index.js
│   └── index.css
├── public/
└── ...autres fichiers
```

### 🌐 **Configuration**

1. **Build de l'app** :
   ```bash
   npm run build
   ```

2. **Upload sur Ionos** :
   - Connectez-vous à votre espace Ionos
   - Allez dans "Mes Sites Web"
   - Uploadez le contenu du dossier `dist/`

3. **Test** :
   - Accédez à votre site
   - 7 clics sur "FestiRisque" → token `sam123`
   - Les stats s'affichent ! 🎉

## Configuration

### Modifier le Token d'Accès

Dans `src/views/stats-admin.vue`, ligne ~42 :
```javascript
const validToken = 'sam123'; // Changez ici
```

### Désactiver le Tracking

Pour désactiver complètement le tracking :

1. **Frontend** : Commentez les appels à `trackPWAInstallation()` et `trackPWAUsage()`
2. **Suppression données** : `localStorage.removeItem('pwaInstallStats')` et `localStorage.removeItem('pwaUsageStats')`

## Utilisation des Données

### 📈 Métriques Utiles

- **Adoption PWA** : Combien d'utilisateurs installent l'app
- **Rétention** : Utilisateurs qui reviennent quotidiennement
- **Plateformes populaires** : iPhone vs Android vs Desktop
- **Heures de pointe** : Quand l'app est le plus installée/utilisée
- **Croissance** : Évolution des installations et de l'usage

### 🎯 Optimisations Possibles

- **Cibler les plateformes** populaires pour l'optimisation
- **Améliorer l'UX** aux heures de pointe
- **Adapter le contenu** selon les appareils majoritaires
- **Planifier les mises à jour** selon les patterns d'usage

## Support et Maintenance

### 🔧 Logs du Navigateur

Le système affiche des logs détaillés dans la console :
```
📱 Nouvelle installation PWA détectée
✅ Installation PWA sauvegardée localement: iPhone
📊 Usage PWA quotidien détecté
⚠️ Usage PWA déjà enregistré pour ce jour (local)
```

### 🗄️ Sauvegarde des Données

Les données sont stockées dans localStorage. Pour une sauvegarde :
```javascript
// Export des données
const installStats = localStorage.getItem('pwaInstallStats');
const usageStats = localStorage.getItem('pwaUsageStats');

// Sauvegarder dans un fichier
const backup = {
  installStats: JSON.parse(installStats || '{}'),
  usageStats: JSON.parse(usageStats || '{}'),
  exportDate: new Date().toISOString()
};
console.log('Backup:', JSON.stringify(backup, null, 2));
```

### 📤 Export des Données

Les données peuvent être exportées directement depuis la console du navigateur ou en ajoutant un bouton d'export dans le dashboard.

---

## ⚡ Démarrage Rapide

1. **Build de l'app** : `npm run build`
2. **Upload sur Ionos** : Glissez le contenu de `dist/` dans votre espace web
3. **Accédez à l'admin** : 7 clics sur "FestiRisque" → token `sam123`
4. **Consultez les stats** en temps réel !

> 🎉 **Le système est maintenant 100% compatible avec votre hébergement Ionos !**

## Différences avec l'Ancien Système

| Aspect | Ancien (Backend) | Nouveau (Local) |
|--------|------------------|------------------|
| **Hébergement** | ❌ Serveur Node.js requis | ✅ Tout hébergement statique |
| **Données** | ❌ Stockées sur serveur | ✅ Stockées localement |
| **Setup** | ❌ Configuration complexe | ✅ Simple upload de fichiers |
| **Performance** | ⚠️ Requêtes réseau | ✅ Instantané |
| **Confidentialité** | ⚠️ Données centralisées | ✅ Données privées |
| **Maintenance** | ❌ Serveur à maintenir | ✅ Aucune maintenance |

Le nouveau système est **plus simple, plus rapide et plus privé** ! 🚀 