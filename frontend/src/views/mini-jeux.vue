<template>
  <div class="mini-jeux-container">
    <div class="header-card">
      <h1 class="page-title">Mini Jeux</h1>
      <p class="page-subtitle">Testez vos connaissances sur la réduction des risques de façon ludique</p>
    </div>

    <div class="games-grid">
      <router-link to="/quiz" class="game-card">
        <div class="game-icon">🎯</div>
        <div class="game-content">
          <h2 class="game-title">Quiz</h2>
          <p class="game-description">Testez vos connaissances avec une série de questions à choix multiple sur différents aspects de la réduction des risques.</p>
          <div class="game-button">Jouer</div>
        </div>
      </router-link>

      <router-link to="/pendu" class="game-card">
        <div class="game-icon">📝</div>
        <div class="game-content">
          <h2 class="game-title">Jeu du Pendu</h2>
          <p class="game-description">Devinez des termes liés à la réduction des risques lettre par lettre et découvrez leur signification.</p>
          <div class="game-button">Jouer</div>
        </div>
      </router-link>
      
      <router-link to="/trivia" class="game-card">
        <div class="game-icon">⚖️</div>
        <div class="game-content">
          <h2 class="game-title">Trivia RDR</h2>
          <p class="game-description">Évaluez le niveau de risque de différentes situations pour apprendre à reconnaître les pratiques sécuritaires.</p>
          <div class="game-button">Jouer</div>
        </div>
      </router-link>
      
      <router-link to="/memory" class="game-card">
        <div class="game-icon">🧠</div>
        <div class="game-content">
          <h2 class="game-title">Memory RDR</h2>
          <p class="game-description">Retrouvez les paires de cartes qui associent situations à risque et bonnes pratiques de réduction des risques.</p>
          <div class="game-button">Jouer</div>
        </div>
      </router-link>
      
      <router-link to="/motsmeles" class="game-card">
        <div class="game-icon">🔤</div>
        <div class="game-content">
          <h2 class="game-title">Mots Cachés RDR</h2>
          <p class="game-description">Retrouvez des termes liés à la réduction des risques cachés dans une grille de lettres.</p>
          <div class="game-button">Jouer</div>
        </div>
      </router-link>
      
      <router-link to="/scenarios" class="game-card">
        <div class="game-icon">🎭</div>
        <div class="game-content">
          <h2 class="game-title">Scénarios RDR</h2>
          <p class="game-description">Prenez des décisions dans des situations réalistes et découvrez les conséquences de vos choix sur la réduction des risques.</p>
          <div class="game-button">Jouer</div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MiniJeux',
}
</script>

<style scoped>
.mini-jeux-container {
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

.games-grid {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.game-card {
  display: flex;
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  text-decoration: none;
  box-shadow: var(--shadow);
  transition: transform 0.3s, box-shadow 0.3s;
}

.game-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.game-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  min-width: 100px;
  background-color: rgba(93, 105, 227, 0.1);
  padding: 1.5rem;
}

.game-content {
  padding: 1.5rem;
  flex: 1;
}

.game-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--light-text);
}

.game-description {
  font-size: 0.9rem;
  color: var(--dim-text);
  margin-bottom: 1rem;
  line-height: 1.5;
}

.game-button {
  display: inline-block;
  background-color: var(--primary-color);
  color: white;
  padding: 0.5rem 1.5rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 0.9rem;
  transition: background-color 0.2s;
}

.game-button:hover {
  background-color: #4a56c9;
}

/* Styles spécifiques par jeu */
.game-card:first-child .game-icon {
  background: linear-gradient(135deg, rgba(102, 187, 106, 0.1), rgba(102, 187, 106, 0.3));
  color: #66BB6A;
}

.game-card:nth-child(2) .game-icon {
  background: linear-gradient(135deg, rgba(66, 165, 245, 0.1), rgba(66, 165, 245, 0.3));
  color: #42A5F5;
}

.game-card:nth-child(3) .game-icon {
  background: linear-gradient(135deg, rgba(255, 152, 0, 0.1), rgba(255, 152, 0, 0.3));
  color: #FF9800;
}

.game-card:nth-child(4) .game-icon {
  background: linear-gradient(135deg, rgba(233, 30, 99, 0.1), rgba(233, 30, 99, 0.3));
  color: #E91E63;
}

.game-card:nth-child(5) .game-icon {
  background: linear-gradient(135deg, rgba(156, 39, 176, 0.1), rgba(156, 39, 176, 0.3));
  color: #9C27B0;
}

.game-card:nth-child(6) .game-icon {
  background: linear-gradient(135deg, rgba(0, 188, 212, 0.1), rgba(0, 188, 212, 0.3));
  color: #00BCD4;
}

@media (max-width: 600px) {
  .game-card {
    flex-direction: column;
  }
  
  .game-icon {
    min-width: 100%;
    padding: 2rem;
  }
}
</style> 