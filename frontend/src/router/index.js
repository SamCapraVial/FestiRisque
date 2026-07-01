import { createRouter, createWebHistory } from 'vue-router'

// **IMPORTS DIRECTS POUR ÉVITER LES PROBLÈMES DE CHUNKS SUR MOBILE**
import Home from '../views/home.vue'
import Substances from '../views/substances.vue'
import Conseils from '../views/conseils.vue'
import Ressources from '../views/ressources.vue'
import Formation from '../views/formation.vue'
import MentionsLegales from '../views/MentionsLegales.vue'
import PolitiqueConfidentialite from '../views/PolitiqueConfidentialite.vue'
import Checklist from '../views/checklist.vue'
import MiniJeux from '../views/mini-jeux.vue'
import Glossaire from '../views/glossaire.vue'
import Themes from '../views/themes.vue'


import Quiz from '../views/quiz.vue'
import Pendu from '../views/pendu.vue'
import Trivia from '../views/trivia.vue'
import Memory from '../views/memory.vue'
import MotsMeles from '../views/motsmeles.vue'
import Scenarios from '../views/scenarios.vue'
import FormationEvaluation from '../views/formation-evaluation.vue'
import HistoriqueConsommation from '../views/historique-consommation.vue'
import StatsAdmin from '../views/stats-admin.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/substances',
    name: 'Substances',
    component: Substances
  },
  {
    path: '/conseils',
    name: 'Conseils',
    component: Conseils
  },
  {
    path: '/ressources',
    name: 'Ressources',
    component: Ressources
  },
  {
    path: '/formation',
    name: 'Formation',
    component: Formation
  },
  {
    path: '/mentions-legales',
    name: 'MentionsLegales',
    component: MentionsLegales
  },
  {
    path: '/politique-confidentialite',
    name: 'PolitiqueConfidentialite',
    component: PolitiqueConfidentialite
  },
  {
    path: '/checklist',
    name: 'Checklist',
    component: Checklist
  },
  {
    path: '/mini-jeux',
    name: 'MiniJeux',
    component: MiniJeux
  },
  {
    path: '/glossaire',
    name: 'Glossaire',
    component: Glossaire
  },
  {
    path: '/themes',
    name: 'Themes',
    component: Themes
  },


  // Routes pour les mini-jeux
  {
    path: '/quiz',
    name: 'Quiz',
    component: Quiz
  },
  {
    path: '/pendu',
    name: 'Pendu',
    component: Pendu
  },
  {
    path: '/trivia',
    name: 'Trivia',
    component: Trivia
  },
  {
    path: '/memory',
    name: 'Memory',
    component: Memory
  },
  {
    path: '/motsmeles',
    name: 'MotsMeles',
    component: MotsMeles
  },
  {
    path: '/scenarios',
    name: 'Scenarios',
    component: Scenarios
  },
  {
    path: '/formation-evaluation',
    name: 'FormationEvaluation',
    component: FormationEvaluation
  },
  {
    path: '/historique-consommation',
    name: 'HistoriqueConsommation',
    component: () => import('../views/historique-consommation.vue')
  },
  {
    path: '/statistiques-consommation',
    name: 'StatistiquesConsommation',
    component: () => import('../views/statistiques-consommation.vue')
  },
  {
    path: '/admin/stats',
    name: 'StatsAdmin',
    component: StatsAdmin,
    beforeEnter: (to, from, next) => {
      // Vérifier l'authentification admin
      const isAuthenticated = localStorage.getItem('admin_authenticated') === 'true';
      if (isAuthenticated) {
        next();
      } else {
        // Rediriger vers l'accueil si pas authentifié
        alert('❌ Accès non autorisé. Utilisez le code d\'accès depuis l\'écran d\'accueil.');
        next('/');
      }
    }
  },

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Protection contre le swipe back du navigateur
router.beforeEach((to, from, next) => {
  // Empêcher la navigation par geste si elle vient d'un swipe
  if (window.preventSwipeNavigation) {
    console.log('🚫 Navigation par swipe bloquée');
    window.preventSwipeNavigation = false;
    return false;
  }
  next();
});

// Désactiver les gestes de navigation au niveau global
if (typeof window !== 'undefined') {
  // Empêcher les raccourcis clavier de navigation
  window.addEventListener('keydown', (e) => {
    // Empêcher Alt+Flèche gauche (retour navigateur)
    if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault();
      console.log('🚫 Raccourci clavier retour bloqué');
    }
    // Empêcher Alt+Flèche droite (avant navigateur) 
    if (e.altKey && e.key === 'ArrowRight') {
      e.preventDefault();
      console.log('🚫 Raccourci clavier avant bloqué');
    }
  });
  
  console.log('🛡️ Protection navigation par gestes activée');
}

export default router