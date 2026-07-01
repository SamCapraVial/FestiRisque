# 🔔 Guide des Notifications FestiRisque

## Vue d'ensemble

Le mode soirée de FestiRisque utilise maintenant un système de **vraies notifications système** pour envoyer des rappels de sécurité toutes les 45 minutes à 1h30, même quand l'application est fermée.

## 🆕 Nouvelles fonctionnalités

### 1. Demande automatique de permissions
- Lors de la première activation du mode soirée
- Message explicatif des bénéfices
- Notification de test pour confirmer le fonctionnement

### 2. Vraies notifications système
- Apparaissent sur l'écran de verrouillage
- Fonctionnent même app fermée
- Boutons d'action interactifs
- Son et vibrations

### 3. Messages de réduction des risques étendus

**20 nouveaux messages** organisés par catégories :

#### 💧 Hydratation (2 messages)
- Rappels de boire de l'eau
- Importance de l'hydratation

#### 😌 Pauses et respiration (3 messages)
- Techniques de respiration
- Moments zen et check-in personnel

#### 👥 Social et sécurité (3 messages)
- Vérification du groupe d'amis
- Plan de retour sécurisé

#### ⚠️ Consommation responsable (3 messages)
- Éviter les redoses
- Dangers des mélanges

#### 🌡️ Environnement et confort (3 messages)
- Température et vêtements
- Niveau sonore et lumière

#### 🍎 Alimentation (2 messages)
- Importance de manger
- En-cas pour soutenir l'organisme

#### 🆘 Urgence et aide (2 messages)
- Reconnaître les signaux d'alerte
- Numéros d'urgence

#### ✨ Positif et encouragement (2 messages)
- Renforcement positif
- Maintien de bonnes vibes

## 🔧 Architecture technique

### Composant PartyMode.vue
```javascript
// Nouvelles méthodes principales :
- requestNotificationPermissions()  // Demande des permissions
- scheduleRealNotifications()       // Programme les vraies notifications
- sendSystemNotification()         // Envoie une notification système
- getSafetyMessages()              // Retourne les 20 messages de sécurité
```

### Service Worker (sw.js)
```javascript
// Support des nouveaux messages :
- SEND_PARTY_NOTIFICATION         // Nouveau type de message
- Messages structurés avec title/body
- Actions interactives améliorées
```

## 📱 Fonctionnement

### 1. Activation du mode soirée
```
Utilisateur clique "Activer le mode soirée"
    ↓
Demande automatique des permissions de notification
    ↓
Si accordées : Notification de confirmation
    ↓
Programmation des rappels (45min-1h30)
```

### 2. Envoi des rappels
```
Timer se déclenche (45-90 min aléatoire)
    ↓
Sélection aléatoire d'un message de sécurité
    ↓
Envoi via Service Worker (si disponible)
    ↓
Fallback vers notification directe
    ↓
Programmation du rappel suivant
```

### 3. Types de notifications

#### Notification Service Worker (optimal)
- Fonctionne en arrière-plan
- Boutons d'action
- Persistante

#### Notification directe (fallback)
- Fonctionne en premier plan
- Fermeture automatique après 10s
- Son et vibrations

#### Alerte visuelle (fallback ultime)
- Pour appareils sans support notifications
- Plein écran dans l'app
- Son via Web Audio API

## 🧪 Tester les notifications

### Via l'interface
1. Activer le mode soirée
2. Cliquer "Tester une notification maintenant"
3. Vérifier l'apparition de la notification

### Via les outils de développement
Utiliser la console du navigateur pour :
- Tester les permissions
- Vérifier l'état du Service Worker
- Observer les logs de notifications

## 📋 Messages de sécurité

### Format des messages
```javascript
{
  title: "💧 Temps d'hydratation !",
  body: "Bois un grand verre d'eau. Ton corps te dira merci ! L'hydratation est cruciale en soirée."
}
```

### Fréquence
- **Intervalle minimum :** 45 minutes
- **Intervalle maximum :** 90 minutes
- **Aléatoire :** Oui, pour éviter la prédictibilité
- **Premier rappel :** 45-90 minutes après activation

## 🔒 Sécurité et vie privée

### Données stockées
- État du mode soirée (localStorage)
- Dernier message envoyé
- Timestamp de la dernière notification

### Données NON stockées
- Aucune information personnelle
- Aucun historique des actions
- Aucune géolocalisation

### Nettoyage automatique
- Expiration après 48h
- Suppression lors de la désactivation
- Validation des données au démarrage

## 🐛 Résolution de problèmes

### Notifications non reçues
1. Vérifier les permissions du navigateur
2. Autoriser les notifications pour le site
3. Vérifier le mode "Ne pas déranger"
4. Redémarrer le mode soirée

### Service Worker non fonctionnel
- Le système bascule automatiquement vers les notifications directes
- Pas d'impact sur l'expérience utilisateur

### Mobile/iOS
- Installation en PWA recommandée
- Notifications via le système d'exploitation
- Fallback visuel si nécessaire

## 🎯 Prochaines améliorations

- [ ] Personnalisation de la fréquence
- [ ] Messages adaptés au contexte (festival vs soirée)
- [ ] Intégration contacts d'urgence
- [ ] Mode groupe synchronisé
- [ ] Statistiques des soirées 