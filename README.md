# FestiRisque

Application mobile de réduction des risques pour les festivals et soirées.

## Description

FestiRisque est une application mobile développée pour aider à la réduction des risques lors des festivals et soirées.
 
 L'application propose différents modules :

- Glossaire des termes festifs
- Fiches sur les substances
- Scénarios de prévention
- Quiz et mini-jeux éducatifs
- Conseils de réduction des risques
- Ressources utiles et contacts

## Structure du projet

- `frontend/` : Application Vue.js principale avec Capacitor pour la génération APK
- `frontend/src/` : Code source de l'application Vue
- `frontend/FestiRisque.apk` : Application mobile compilée pour Android

## Installation

### Prérequis

- Node.js 16+ 
- npm ou yarn
- Java JDK 11+ (pour la compilation Android)
- Android Studio (pour le développement Android)

### Installation des dépendances

```bash
# Installation des dépendances racine (Electron)
npm install

# Installation des dépendances frontend
cd frontend
npm install
```

### Démarrage du serveur de développement

```bash
# Démarrer l'application Vue.js
cd frontend
npm run dev

# Lancer l'interface Electron (depuis la racine)
npm start
```

## Contribution

Cette application a été entièrement développée par un seul développeur.

## Licence

Tous droits réservés.