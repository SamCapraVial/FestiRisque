#!/usr/bin/env node

/**
 * Script de test pour le toast de mise à jour
 * Usage: npm run test-update-toast
 */

console.log('🧪 Test du toast de mise à jour...');

// Instructions pour tester manuellement
console.log(`
✨ Pour tester le toast de mise à jour :

1. 📱 Ouvrez l'application dans votre navigateur
2. 🔧 Ouvrez les DevTools (F12)
3. 🗂️ Allez dans l'onglet "Application" ou "Storage"
4. 📝 Dans "Local Storage", trouvez la clé "festirisque_app_version"
5. ❌ Supprimez cette clé OU changez sa valeur vers "2.3.9"
6. 🔄 Rechargez la page
7. ✨ Le toast "Mise à jour effectuée" devrait apparaître !

🎯 Alternative rapide via console :
localStorage.removeItem('festirisque_app_version');
window.location.reload();

🧹 Pour nettoyer après le test :
localStorage.removeItem('festirisque_app_version');
`);

console.log('✅ Instructions affichées ! Suivez les étapes ci-dessus pour tester.'); 