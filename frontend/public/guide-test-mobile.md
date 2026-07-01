# 📱 Guide de Test - Notifications Arrière-Plan Mobile

## 🎯 Objectif
Tester les notifications du mode soirée qui fonctionnent **même quand l'app est fermée** sur mobile.

## 🔧 Système Hybride Implémenté

### 1. **Service Worker** (Priorité - Système optimal)
- ✅ Vraies notifications système
- ✅ Fonctionne app fermée
- ✅ Sons et vibrations natives
- ✅ Boutons d'action interactifs
- ❗ Nécessite permissions accordées

### 2. **Système Fallback** (Backup multi-couches)
- ✅ Notifications visuelles intégrées
- ✅ Sons générés (Web Audio API)
- ✅ Vibrations répétées
- ✅ Fonctionne sans permissions
- ⚠️ Moins fiable en arrière-plan

## 📋 Procédure de Test

### Étape 1 : Test Page Dédiée
1. Va sur : `https://festirisquedev.42web.io/test-background.html`
2. Clique sur **"Demander les Permissions"**
3. **ACCORDE** les permissions si demandé
4. Clique sur **"Démarrer le Mode Soirée"**
5. Clique sur **"Test Notification Immédiat"**
6. ✅ Tu devrais voir une notification système

### Étape 2 : Test Arrière-Plan
1. **Quitte l'app** (ferme Safari/Chrome)
2. **Attends 30 secondes** (pour les tests, normalement 45-90min)
3. ✅ Tu devrais recevoir une notification sur ton écran de verrouillage
4. **Clique sur la notification** → elle te ramène sur l'app

### Étape 3 : Test App Principale
1. Va sur : `https://festirisquedev.42web.io/`
2. Active le **"Mode Soirée"**
3. Teste avec le bouton de test
4. Répète le test d'arrière-plan

## 🍎 Spécificités iOS

### Pour iOS Safari :
```
Réglages > Notifications > Safari > Autorise les notifications
```

### Pour iOS PWA (Recommandé) :
1. Dans Safari : Partager ↑ > "Sur l'écran d'accueil"
2. Lance l'app depuis l'icône
3. Les permissions seront demandées automatiquement

## 🤖 Spécificités Android

### Pour Chrome :
```
Paramètres Chrome > Notifications > Autorisé
```

### Pour PWA Android :
1. Menu Chrome ⋮ > "Installer l'app"
2. Lance depuis l'icône
3. Permissions automatiques

## ❓ Dépannage

### "Pas de notification reçue" :
1. ✅ Vérifier que les permissions sont accordées
2. ✅ Vérifier que les notifications système sont activées
3. ✅ Relancer le test après avoir quitté complètement l'app
4. ✅ Attendre au moins 30 secondes

### "Service Worker non disponible" :
1. ✅ Actualiser la page (Ctrl+F5)
2. ✅ Vérifier la connexion internet
3. ✅ Essayer en navigation privée puis normale

### "Notifications en double" :
- ✅ Normal ! Le système hybride lance Service Worker + Fallback
- ✅ En production, seul le Service Worker sera utilisé si permissions OK

## 🔬 Diagnostic Technique

### Console Développeur (F12) :
```javascript
// Vérifier Service Worker
navigator.serviceWorker.ready.then(reg => console.log('SW OK:', reg));

// Vérifier permissions
console.log('Permissions:', Notification.permission);

// Forcer test Service Worker
navigator.serviceWorker.ready.then(reg => {
  reg.active.postMessage({type: 'TEST_PARTY_NOTIFICATION'});
});
```

## 📊 Résultats Attendus

### ✅ Succès Complet :
- Permissions accordées : ✅
- Service Worker actif : ✅
- Notifications en arrière-plan : ✅
- Sons/vibrations natives : ✅

### ⚠️ Succès Partiel :
- Permissions refusées : ❌
- Système fallback actif : ✅
- Notifications visuelles : ✅
- Sons/vibrations générés : ✅

### ❌ Échec :
- Service Worker KO : ❌
- Fallback KO : ❌
- Aucune notification : ❌

## 🚀 Prochaines Étapes

Si le test fonctionne :
1. ✅ Déployer en production
2. ✅ Configurer les intervalles réels (45-90min)
3. ✅ Ajouter plus de messages de notifications
4. ✅ Optimiser pour différents navigateurs

## 📞 Support

En cas de problème :
1. Noter le navigateur/OS utilisé
2. Copier les messages de la console (F12)
3. Indiquer si l'app est installée (PWA) ou non
4. Préciser si les permissions ont été accordées

---
*Test créé le 2024 - FestiRisque v2.1.0* 