<template>
  <div class="wordsearch-container">
    <div class="header-card">
      <h1 class="page-title">Mots Cachés RDR</h1>
      <p class="page-subtitle">Retrouvez les termes liés à la réduction des risques</p>
    </div>

    <div v-if="!gameStarted" class="start-screen">
      <p class="intro-text">Retrouvez tous les mots cachés dans la grille. Les mots peuvent être placés horizontalement, verticalement ou en diagonale, et peuvent se lire dans les deux sens.</p>
      <button class="start-button" @click="startGame">Commencer</button>
    </div>

    <div v-else class="game-content">
      <!-- Grille de mots mêlés -->
      <div class="wordsearch-grid" 
           @touchend.prevent="endSelection"
           @mouseup="endSelection"
           @mouseleave="onGridMouseLeave">
        <div v-for="(row, rowIndex) in grid" :key="'row-'+rowIndex" class="grid-row">
          <div 
            v-for="(cell, colIndex) in row" 
            :key="'cell-'+rowIndex+'-'+colIndex" 
            :class="[
              'grid-cell', 
              isSelected(rowIndex, colIndex) ? 'selected' : '',
              isPartOfFoundWord(rowIndex, colIndex) ? 'found' : ''
            ]"
            :data-row="rowIndex"
            :data-col="colIndex"
            @mousedown.prevent="startSelection(rowIndex, colIndex)"
            @mouseover="continueSelection(rowIndex, colIndex)"
            @touchstart.prevent="startSelection(rowIndex, colIndex)"
            @touchmove.prevent="handleTouchMove($event)"
          >
            {{ cell.letter }}
          </div>
        </div>
      </div>

      <div class="word-list">
        <h3>Mots à trouver:</h3>
        <div class="words-container">
          <div 
            v-for="(word, index) in words" 
            :key="index"
            :class="['word-item', word.found ? 'found' : '']"
          >
            <span class="word-text">{{ word.word }}</span>
            <span v-if="word.found" class="word-found-icon">✓</span>
          </div>
        </div>
      </div>

      <div class="game-controls">
        <button class="control-button hint-button" @click="showHint" v-if="!allWordsFound">
          Indice <span v-if="hintsLeft > 0">({{ hintsLeft }} restants)</span>
        </button>
        <button class="control-button reset-button" @click="resetGame">Recommencer</button>
        <button class="control-button home-button" @click="goToHome">Retour aux jeux</button>
      </div>

      <div v-if="allWordsFound" class="success-message">
        <div class="success-content">
          <div class="success-icon">🎉</div>
          <h2>Félicitations !</h2>
          <p>Vous avez trouvé tous les mots cachés!</p>
          <button class="control-button home-button" @click="goToHome">Retour aux jeux</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MotsMelesRDR',
  data() {
    return {
      gameStarted: false,
      grid: [],
      words: [
        { word: "DOSE", found: false, hint: "Quantité précise à consommer" },
        { word: "RISQUE", found: false, hint: "Danger potentiel à réduire" },
        { word: "TEST", found: false, hint: "Analyse de produit avant consommation" },
        { word: "EAU", found: false, hint: "Hydratation essentielle" },
        { word: "MDMA", found: false, hint: "Ecstasy, substance stimulante" },
        { word: "LSD", found: false, hint: "Substance psychédélique" },
        { word: "THC", found: false, hint: "Composé actif du cannabis" },
        { word: "ABUS", found: false, hint: "Consommation excessive" },
        { word: "TRIP", found: false, hint: "Voyage psychédélique" },
        { word: "HARM", found: false, hint: "Préjudice à réduire" }
      ],
      gridSize: 10,
      currentSelection: {
        start: { row: -1, col: -1 },
        end: { row: -1, col: -1 },
        cells: []
      },
      foundWords: [],
      hintsLeft: 3,
      touchStartPos: null
    };
  },
  computed: {
    allWordsFound() {
      return this.words.every(word => word.found);
    }
  },
  methods: {
    startGame() {
      this.gameStarted = true;
      this.createGrid();
    },
    createGrid() {
      // Initialize empty grid
      this.grid = Array(this.gridSize).fill().map(() => 
        Array(this.gridSize).fill().map(() => ({
          letter: '',
          partOfWord: false
        }))
      );
      
      // Place words in grid
      this.words.forEach(word => {
        this.placeWordInGrid(word.word);
      });
      
      // Fill remaining cells with random letters
      for (let row = 0; row < this.gridSize; row++) {
        for (let col = 0; col < this.gridSize; col++) {
          if (this.grid[row][col].letter === '') {
            this.grid[row][col].letter = this.getRandomLetter();
          }
        }
      }
    },
    placeWordInGrid(word) {
      const maxAttempts = 100;
      let attemptCount = 0;
      let placed = false;
      
      while (!placed && attemptCount < maxAttempts) {
        // Random direction (0-7 for 8 possible directions)
        const direction = Math.floor(Math.random() * 8);
        
        // Calculate direction changes
        const directionChanges = [
          { rowChange: 0, colChange: 1 },  // right
          { rowChange: 1, colChange: 0 },  // down
          { rowChange: 0, colChange: -1 }, // left
          { rowChange: -1, colChange: 0 }, // up
          { rowChange: 1, colChange: 1 },  // down-right
          { rowChange: 1, colChange: -1 }, // down-left
          { rowChange: -1, colChange: 1 }, // up-right
          { rowChange: -1, colChange: -1 } // up-left
        ];
        
        const { rowChange, colChange } = directionChanges[direction];
        
        // Random starting position
        const startRow = Math.floor(Math.random() * this.gridSize);
        const startCol = Math.floor(Math.random() * this.gridSize);
        
        // Check if word can fit
        if (this.canPlaceWord(word, startRow, startCol, rowChange, colChange)) {
          // Place word
          for (let i = 0; i < word.length; i++) {
            const row = startRow + i * rowChange;
            const col = startCol + i * colChange;
            this.grid[row][col].letter = word[i];
            this.grid[row][col].partOfWord = true;
          }
          placed = true;
        }
        
        attemptCount++;
      }
      
      if (!placed) {
        console.log(`Couldn't place word: ${word} after ${maxAttempts} attempts`);
      }
    },
    canPlaceWord(word, startRow, startCol, rowChange, colChange) {
      for (let i = 0; i < word.length; i++) {
        const row = startRow + i * rowChange;
        const col = startCol + i * colChange;
        
        if (row < 0 || row >= this.gridSize || col < 0 || col >= this.gridSize) {
          return false;
        }
        
        if (this.grid[row][col].letter !== '' && this.grid[row][col].letter !== word[i]) {
          return false;
        }
      }
      return true;
    },
    getRandomLetter() {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      return letters.charAt(Math.floor(Math.random() * letters.length));
    },
    startSelection(rowIndex, colIndex) {
      // Désactiver le scroll pendant la sélection sur mobile
      document.body.style.overflow = 'hidden';
      
      this.currentSelection = {
        start: { row: rowIndex, col: colIndex },
        end: { row: rowIndex, col: colIndex },
        cells: [[rowIndex, colIndex]]
      };
    },
    continueSelection(rowIndex, colIndex) {
      if (this.currentSelection.start.row === -1) return;
      
      // Only allow straight lines (horizontal, vertical, diagonal)
      const startRow = this.currentSelection.start.row;
      const startCol = this.currentSelection.start.col;
      
      const rowDiff = rowIndex - startRow;
      const colDiff = colIndex - startCol;
      
      // Check if selection is in straight line
      if (rowDiff === 0 || colDiff === 0 || Math.abs(rowDiff) === Math.abs(colDiff)) {
        this.currentSelection.end = { row: rowIndex, col: colIndex };
        this.updateSelectedCells();
      }
    },
    handleTouchMove(event) {
      if (event.touches.length === 1) {
        const touch = event.touches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        
        if (element && element.classList.contains('grid-cell')) {
          // Utiliser un système plus robuste pour récupérer les coordonnées
          const rowIndex = parseInt(element.dataset.row);
          const colIndex = parseInt(element.dataset.col);
          
          if (!isNaN(rowIndex) && !isNaN(colIndex)) {
            this.continueSelection(rowIndex, colIndex);
          } else {
            // Fallback sur l'ancienne méthode si les attributs data ne sont pas disponibles
            const gridCells = Array.from(document.querySelectorAll('.grid-cell'));
            const cellIndex = gridCells.indexOf(element);
            
            if (cellIndex !== -1) {
              const touchedRow = Math.floor(cellIndex / this.gridSize);
              const touchedCol = cellIndex % this.gridSize;
              this.continueSelection(touchedRow, touchedCol);
            }
          }
        }
      }
    },
    updateSelectedCells() {
      const startRow = this.currentSelection.start.row;
      const startCol = this.currentSelection.start.col;
      const endRow = this.currentSelection.end.row;
      const endCol = this.currentSelection.end.col;
      
      const cells = [];
      
      // Calculate direction
      const rowDir = endRow > startRow ? 1 : (endRow < startRow ? -1 : 0);
      const colDir = endCol > startCol ? 1 : (endCol < startCol ? -1 : 0);
      
      // Calculate distance (how many cells to include)
      const distance = Math.max(
        Math.abs(endRow - startRow),
        Math.abs(endCol - startCol)
      );
      
      // Add all cells in the line
      for (let i = 0; i <= distance; i++) {
        const row = startRow + i * rowDir;
        const col = startCol + i * colDir;
        cells.push([row, col]);
      }
      
      this.currentSelection.cells = cells;
    },
    endSelection() {
      // Réactiver le scroll
      document.body.style.overflow = '';
      
      if (this.currentSelection.start.row === -1) return;
      
      // Check if selection forms a word
      const selectedLetters = this.currentSelection.cells.map(
        ([row, col]) => this.grid[row][col].letter
      ).join('');
      
      // Check in both directions
      const reversedLetters = selectedLetters.split('').reverse().join('');
      
      // Check if the selection matches any word
      const foundWordIndex = this.words.findIndex(
        word => !word.found && (word.word === selectedLetters || word.word === reversedLetters)
      );
      
      if (foundWordIndex !== -1) {
        // Mark word as found
        this.words[foundWordIndex].found = true;
        
        // Add to foundWords with cell positions
        this.foundWords.push({
          word: this.words[foundWordIndex].word,
          cells: [...this.currentSelection.cells]
        });
        
        // Vibrer le téléphone si l'API est disponible (feedback tactile)
        if (window.navigator && window.navigator.vibrate) {
          window.navigator.vibrate(100);
        }
        
        // Animation temporaire pour célébrer la découverte
        this.showTemporaryMessage(`Mot trouvé : ${this.words[foundWordIndex].word} !`);
      }
      
      // Reset selection
      this.currentSelection = {
        start: { row: -1, col: -1 },
        end: { row: -1, col: -1 },
        cells: []
      };
    },
    showTemporaryMessage(message) {
      // Créer un élément pour le message
      const messageEl = document.createElement('div');
      messageEl.className = 'temp-message';
      messageEl.textContent = message;
      
      // Ajouter à la page
      document.body.appendChild(messageEl);
      
      // Supprimer après animation
      setTimeout(() => {
        messageEl.classList.add('fade-out');
        setTimeout(() => {
          document.body.removeChild(messageEl);
        }, 500);
      }, 1500);
    },
    isSelected(rowIndex, colIndex) {
      return this.currentSelection.cells.some(
        ([row, col]) => row === rowIndex && col === colIndex
      );
    },
    isPartOfFoundWord(rowIndex, colIndex) {
      return this.foundWords.some(foundWord => 
        foundWord.cells.some(([row, col]) => row === rowIndex && col === colIndex)
      );
    },
    showHint() {
      if (this.hintsLeft <= 0) return;
      
      // Find first non-found word
      const wordToHint = this.words.find(word => !word.found);
      if (wordToHint) {
        alert(`Indice pour "${wordToHint.word}": ${wordToHint.hint}`);
        this.hintsLeft--;
      }
    },
    resetGame() {
      this.words.forEach(word => {
        word.found = false;
      });
      this.foundWords = [];
      this.hintsLeft = 3;
      this.createGrid();
    },
    goToHome() {
      this.$router.push('/mini-jeux');
    },
    onGridMouseLeave() {
      // Si la souris quitte la grille tout en maintenant le bouton, on ne termine pas la sélection
      // mais on la garde active jusqu'au mouseup global
      if (this.currentSelection.start.row !== -1) {
        // On ne fait rien, la sélection continue jusqu'au mouseup
      }
    }
  },
  mounted() {
    // Ajouter un gestionnaire d'événements pour capturer la fin de sélection
    // même si la souris sort de la grille
    document.addEventListener('mouseup', this.endSelection);
    document.addEventListener('touchend', this.endSelection);
  },
  beforeDestroy() {
    // Nettoyer les écouteurs d'événements lors de la destruction du composant
    document.removeEventListener('mouseup', this.endSelection);
    document.removeEventListener('touchend', this.endSelection);
  }
};
</script>

<style scoped>
.wordsearch-container {
  padding: 1rem;
  max-width: 800px;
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

.start-screen {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  text-align: center;
  box-shadow: var(--shadow);
}

.intro-text {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  color: var(--dim-text);
}

.start-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.start-button:hover {
  background-color: #4a56c9;
}

.game-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.wordsearch-grid {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  align-items: center;
  user-select: none;
  touch-action: none;
}

.grid-row {
  display: flex;
}

.grid-cell {
  width: 35px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 1.2rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  position: relative; /* Pour les animations */
}

.grid-cell:active {
  transform: scale(0.95); /* Effet de pression */
  background-color: rgba(93, 105, 227, 0.3);
}

.grid-cell.selected {
  background-color: rgba(93, 105, 227, 0.5);
  color: white;
  transform: scale(1.05); /* Léger agrandissement pour indiquer la sélection */
  z-index: 1;
}

.grid-cell.found {
  background-color: rgba(76, 175, 80, 0.3);
  color: #81c784;
  animation: foundPulse 2s infinite; /* Animation pour les cellules trouvées */
}

@keyframes foundPulse {
  0% { background-color: rgba(76, 175, 80, 0.2); }
  50% { background-color: rgba(76, 175, 80, 0.4); }
  100% { background-color: rgba(76, 175, 80, 0.2); }
}

.word-list {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--shadow);
}

.word-list h3 {
  margin-bottom: 1rem;
  color: var(--primary-color);
}

.words-container {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.word-item {
  background-color: rgba(255, 255, 255, 0.05);
  padding: 0.5rem 1rem;
  border-radius: 50px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s;
}

.word-item.found {
  background-color: rgba(76, 175, 80, 0.2);
  color: #81c784;
  animation: foundWord 1s;
}

@keyframes foundWord {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.word-found-icon {
  color: #4CAF50;
}

.game-controls {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
}

.control-button {
  flex: 1;
  min-width: 120px;
  padding: 0.8rem;
  border: none;
  border-radius: var(--border-radius);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.control-button:active {
  transform: scale(0.97);
}

.hint-button {
  background-color: var(--secondary-color);
  color: white;
}

.hint-button:hover {
  background-color: #6a89cc;
}

.reset-button {
  background-color: var(--accent-color);
  color: white;
}

.reset-button:hover {
  background-color: #ff5252;
}

.home-button {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--light-text);
}

.home-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.success-message {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.5s;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.success-content {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 2rem;
  text-align: center;
  box-shadow: var(--shadow);
  max-width: 400px;
  width: 90%;
  animation: popIn 0.5s;
}

@keyframes popIn {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.success-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-20px); }
  60% { transform: translateY(-10px); }
}

.success-content h2 {
  font-size: 1.8rem;
  margin-bottom: 1rem;
  color: var(--primary-color);
}

.success-content p {
  margin-bottom: 1.5rem;
  color: var(--dim-text);
}

@media (max-width: 600px) {
  .grid-cell {
    width: 30px;
    height: 30px;
    font-size: 1rem;
  }
  
  .game-controls {
    flex-direction: column;
  }
  
  .words-container {
    justify-content: center;
  }
}
</style>

<style>
/* Styles globaux pour les messages temporaires */
.temp-message {
  position: fixed;
  bottom: 20%;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(76, 175, 80, 0.8);
  color: white;
  padding: 10px 20px;
  border-radius: 20px;
  font-weight: bold;
  z-index: 9999;
  animation: messageIn 0.3s;
}

.temp-message.fade-out {
  animation: messageOut 0.5s;
  opacity: 0;
}

@keyframes messageIn {
  from { transform: translate(-50%, 50px); opacity: 0; }
  to { transform: translate(-50%, 0); opacity: 1; }
}

@keyframes messageOut {
  from { transform: translate(-50%, 0); opacity: 1; }
  to { transform: translate(-50%, -50px); opacity: 0; }
}
</style> 