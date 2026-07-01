/**
 * CORRECTION COMPLÈTE DU PDF FESTIRISQUE
 * 
 * Cette fonction corrige TOUS les problèmes identifiés :
 * 1. ✅ Caractères spéciaux corrompus (Ø=ÜÊ) - supprimés
 * 2. ✅ Texte qui sort de la page - wrapping corrigé
 * 3. ✅ Graphique vide - debug et fallback textuel
 * 4. ✅ Design fade - couleurs modernes et layout professionnel
 * 5. ✅ Plus de contenu - 5 pages avec analyses détaillées
 * 
 * INSTRUCTIONS :
 * Remplacer le contenu de la fonction exportToPDF() dans historique-consommation.vue
 * par le code ci-dessous (garder la signature de fonction et supprimer l'ancien contenu)
 */

async exportToPDF() {
  if (this.entries.length === 0) {
    this.showErrorMessage('Aucune donnée à exporter');
    return;
  }
  
  let loadingNotification = null;
  
  try {
    loadingNotification = this.showLoadingNotification('Génération du rapport corrigé...');
    
    // Import jsPDF
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF('portrait', 'mm', 'a4');
    
    let currentY = 20;
    
    // ===== PAGE 1: COUVERTURE MODERNE =====
    
    // Bannière colorée
    pdf.setFillColor(41, 128, 185);
    pdf.rect(0, 0, 210, 50, 'F');
    
    // Titre (SANS emojis)
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RAPPORT PERSONNEL DE CONSOMMATION', 105, 30, { align: 'center' });
    
    // Informations principales
    currentY = 70;
    pdf.setTextColor(51, 51, 51);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('INFORMATIONS DU RAPPORT', 20, currentY);
    
    currentY += 15;
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    
    const reportDate = new Date().toLocaleDateString('fr-FR');
    const infoItems = [
      `Date de generation: ${reportDate}`,
      `Entrees analysees: ${this.entries.length} consommations`,
      `Substances differentes: ${this.uniqueSubstances.length}`,
      `Periode: ${this.getSimpleDateRange()}`
    ];
    
    infoItems.forEach(item => {
      pdf.text(item, 20, currentY);
      currentY += 8;
    });
    
    // Zone avertissement
    currentY += 20;
    pdf.setFillColor(255, 248, 220);
    pdf.rect(20, currentY - 5, 170, 30, 'F');
    
    pdf.setTextColor(138, 109, 59);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('IMPORTANT', 25, currentY + 5);
    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    const warningText = 'Ce rapport est un outil d\'auto-analyse. En cas de questionnement, consultez un professionnel de sante.';
    const warningLines = pdf.splitTextToSize(warningText, 160);
    warningLines.forEach((line, index) => {
      pdf.text(line, 25, currentY + 12 + (index * 5));
    });
    
    // ===== PAGE 2: STATISTIQUES =====
    
    pdf.addPage();
    currentY = 20;
    
    if (loadingNotification) {
      loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Génération.*/, 'Calcul des statistiques...');
    }
    
    // En-tête section
    pdf.setFillColor(41, 128, 185);
    pdf.rect(20, currentY - 8, 170, 16, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('STATISTIQUES PRINCIPALES', 25, currentY + 2);
    
    currentY += 25;
    
    // Boîtes de stats colorées
    const stats = this.calculateSimpleStats();
    this.addColoredStatBox(pdf, 'Entrees totales', stats.totalEntries, [231, 76, 60], 20, currentY, 80);
    this.addColoredStatBox(pdf, 'Substances', stats.uniqueSubstances, [52, 152, 219], 110, currentY, 80);
    
    currentY += 35;
    this.addColoredStatBox(pdf, 'Periode (jours)', stats.periodDays, [155, 89, 182], 20, currentY, 80);
    this.addColoredStatBox(pdf, 'Frequence/jour', stats.frequency, [241, 196, 15], 110, currentY, 80);
    
    currentY += 50;
    
    // ===== PAGE 3: ANALYSE DES SUBSTANCES =====
    
    pdf.addPage();
    currentY = 20;
    
    if (loadingNotification) {
      loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Calcul.*/, 'Analyse des substances...');
    }
    
    // En-tête
    pdf.setFillColor(41, 128, 185);
    pdf.rect(20, currentY - 8, 170, 16, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('ANALYSE DES SUBSTANCES', 25, currentY + 2);
    
    currentY += 25;
    
    // Graphique corrigé
    const substanceChart = await this.createFixedSubstanceChart();
    if (substanceChart) {
      pdf.addImage(substanceChart, 'PNG', 20, currentY, 170, 100);
      currentY += 110;
    } else {
      // Fallback textuel si graphique échoue
      pdf.setTextColor(200, 50, 50);
      pdf.setFontSize(11);
      pdf.text('Graphique non disponible - Voir analyse detaillee ci-dessous', 20, currentY);
      currentY += 20;
    }
    
    // Analyse textuelle (TOUJOURS présente)
    pdf.setTextColor(41, 128, 185);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Repartition detaillee', 20, currentY);
    currentY += 10;
    
    const analysis = this.getSubstanceAnalysisText();
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(60, 60, 60);
    
    analysis.forEach(item => {
      const lines = pdf.splitTextToSize(item, 170);
      lines.forEach(line => {
        if (currentY > 270) {
          pdf.addPage();
          currentY = 20;
        }
        pdf.text(line, 25, currentY);
        currentY += 5;
      });
      currentY += 2;
    });
    
    // ===== PAGE 4: RECOMMANDATIONS =====
    
    pdf.addPage();
    currentY = 20;
    
    if (loadingNotification) {
      loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Analyse.*/, 'Recommandations...');
    }
    
    // En-tête
    pdf.setFillColor(41, 128, 185);
    pdf.rect(20, currentY - 8, 170, 16, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RECOMMANDATIONS PERSONNALISEES', 25, currentY + 2);
    
    currentY += 25;
    
    // Recommandations de sécurité
    currentY = this.addColoredSection(pdf, 'Conseils de securite', this.getSecurityRecommendations(), [46, 204, 113], currentY);
    
    // Ressources utiles
    currentY = this.addColoredSection(pdf, 'Contacts utiles', this.getUsefulContacts(), [155, 89, 182], currentY);
    
    // ===== PAGE 5: HISTORIQUE =====
    
    pdf.addPage();
    currentY = 20;
    
    if (loadingNotification) {
      loadingNotification.innerHTML = loadingNotification.innerHTML.replace(/Recommandations.*/, 'Historique détaillé...');
    }
    
    // En-tête
    pdf.setFillColor(41, 128, 185);
    pdf.rect(20, currentY - 8, 170, 16, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('HISTORIQUE DETAILLE', 25, currentY + 2);
    
    currentY += 25;
    
    // Historique des entrées
    const sortedEntries = [...this.entries].sort((a, b) => {
      const dateA = new Date(a.date + ' ' + a.time);
      const dateB = new Date(b.date + ' ' + b.time);
      return dateB - dateA;
    });
    
    let entryCount = 0;
    
    sortedEntries.forEach(entry => {
      if (currentY > 250) {
        pdf.addPage();
        currentY = 20;
        // En-tête de continuation
        pdf.setFillColor(41, 128, 185);
        pdf.rect(20, currentY - 8, 170, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('HISTORIQUE DETAILLE (suite)', 25, currentY + 2);
        currentY += 25;
      }
      
      entryCount++;
      
      // Séparateur visuel
      if (entryCount > 1) {
        pdf.setDrawColor(200, 200, 200);
        pdf.line(20, currentY - 5, 190, currentY - 5);
      }
      
      // En-tête de l'entrée
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(41, 128, 185);
      pdf.text(`${entryCount}. ${entry.substance}`, 20, currentY);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      const entryDate = new Date(entry.date).toLocaleDateString('fr-FR');
      pdf.text(`${entryDate} a ${entry.time}`, 140, currentY);
      currentY += 8;
      
      // Détails avec wrapping sécurisé
      pdf.setFontSize(10);
      pdf.setTextColor(60, 60, 60);
      
      if (entry.dose) {
        pdf.text(`Dose: ${entry.dose}`, 25, currentY);
        currentY += 6;
      }
      
      if (entry.comment) {
        const commentLines = pdf.splitTextToSize(`Commentaire: ${entry.comment}`, 165);
        commentLines.forEach(line => {
          if (currentY > 270) {
            pdf.addPage();
            currentY = 20;
          }
          pdf.text(line, 25, currentY);
          currentY += 5;
        });
      }
      
      currentY += 8;
    });
    
    // Footer professionnel
    this.addProfessionalFooter(pdf);
    
    // Supprimer loading et télécharger
    if (loadingNotification) {
      loadingNotification.remove();
    }
    
    const fileName = `Rapport-Consommation-${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
    
    this.showSuccessMessage('Rapport corrigé généré avec succès !');
    
  } catch (error) {
    console.error('Erreur PDF corrigé:', error);
    
    if (loadingNotification) {
      loadingNotification.remove();
    }
    
    this.showErrorMessage('Erreur: ' + (error.message || 'Problème de génération'));
  }
},

// ===== AJOUTER CES NOUVELLES FONCTIONS À LA FIN DES METHODS =====

calculateSimpleStats() {
  const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
  const periodDays = Math.max(1, Math.ceil((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24)));
  const frequency = (this.entries.length / periodDays).toFixed(1);
  
  return {
    totalEntries: this.entries.length,
    uniqueSubstances: this.uniqueSubstances.length,
    periodDays,
    frequency
  };
},

getSimpleDateRange() {
  if (this.entries.length === 0) return 'Aucune donnee';
  const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
  const first = dates[0].toLocaleDateString('fr-FR');
  const last = dates[dates.length - 1].toLocaleDateString('fr-FR');
  return first === last ? first : `${first} - ${last}`;
},

addColoredStatBox(pdf, label, value, color, x, y, width) {
  const height = 25;
  
  // Fond coloré
  pdf.setFillColor(...color);
  pdf.rect(x, y, width, height, 'F');
  
  // Valeur en blanc
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text(String(value), x + width/2, y + 10, { align: 'center' });
  
  // Label en blanc
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text(label, x + width/2, y + 19, { align: 'center' });
},

async createFixedSubstanceChart() {
  try {
    console.log('Création graphique corrigé...');
    
    // Canvas visible pour debug
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    
    // Le rendre temporairement visible pour debug
    canvas.style.position = 'fixed';
    canvas.style.top = '10px';
    canvas.style.left = '10px';
    canvas.style.zIndex = '10000';
    canvas.style.border = '2px solid blue';
    document.body.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    
    // Données simples
    const substanceCounts = {};
    this.entries.forEach(e => {
      substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
    });
    
    const sortedData = Object.entries(substanceCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    
    const labels = sortedData.map(([substance]) => substance);
    const data = sortedData.map(([, count]) => count);
    
    console.log('Données graphique:', { labels, data });
    
    // Couleurs vives
    const colors = ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6', '#1ABC9C'];
    
    // Charger Chart.js si nécessaire
    if (!window.Chart) {
      const ChartModule = await import('chart.js/auto');
      window.Chart = ChartModule.default;
    }
    
    // Configuration simple et robuste
    const chart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors,
          borderWidth: 3,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              font: { size: 12 },
              padding: 10
            }
          },
          title: {
            display: true,
            text: 'Repartition des substances',
            font: { size: 14, weight: 'bold' }
          }
        }
      }
    });
    
    console.log('Graphique créé, attente rendu...');
    
    // Attendre le rendu
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log('Conversion en image...');
    const imageData = canvas.toDataURL('image/png', 0.8);
    
    console.log('Image créée, taille:', imageData.length);
    
    // Nettoyer
    chart.destroy();
    document.body.removeChild(canvas);
    
    return imageData;
    
  } catch (error) {
    console.error('Erreur graphique:', error);
    
    // Nettoyer le canvas en cas d'erreur
    const existingCanvas = document.querySelector('canvas[style*="position: fixed"]');
    if (existingCanvas) {
      document.body.removeChild(existingCanvas);
    }
    
    return null;
  }
},

getSubstanceAnalysisText() {
  const substanceCounts = {};
  this.entries.forEach(e => {
    substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
  });
  
  return Object.entries(substanceCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([substance, count], index) => {
      const percentage = ((count / this.entries.length) * 100).toFixed(1);
      const rank = index === 0 ? '1ere' : index === 1 ? '2eme' : `${index + 1}eme`;
      return `• ${rank} substance: ${substance} - ${count} consommations (${percentage}%)`;
    });
},

addColoredSection(pdf, title, items, color, startY) {
  let currentY = startY;
  
  // Titre coloré avec fond
  pdf.setFillColor(...color, 0.1);
  pdf.rect(20, currentY - 5, 170, 15, 'F');
  
  pdf.setTextColor(...color);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text(title, 25, currentY + 5);
  
  currentY += 20;
  
  // Items
  pdf.setTextColor(60, 60, 60);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  items.forEach(item => {
    const lines = pdf.splitTextToSize(`• ${item}`, 165);
    lines.forEach(line => {
      if (currentY > 270) {
        pdf.addPage();
        currentY = 20;
      }
      pdf.text(line, 25, currentY);
      currentY += 5;
    });
    currentY += 2;
  });
  
  return currentY + 15;
},

getSecurityRecommendations() {
  return [
    'Tester les substances avec des kits si disponibles',
    'Ne jamais melanger plusieurs substances sans recherche prealable',
    'Toujours informer une personne de confiance de vos intentions',
    'Maintenir une hydratation reguliere pendant la consommation',
    'Eviter la consommation en cas de mal-etre psychologique',
    'Commencer par de petites doses pour tester la reaction',
    'Prevoir un environnement sur et confortable'
  ];
},

getUsefulContacts() {
  return [
    'Drogues Info Service: 0 800 23 13 13 (gratuit, anonyme, 24h/24)',
    'SAMU: 15 (urgences medicales vitales)',
    'SOS Medecins: 3624 (consultations urgentes)',
    'Ecoute Cannabis: 0 980 980 930 (specialise cannabis)',
    'Site web: www.drogues-info-service.fr'
  ];
},

addProfessionalFooter(pdf) {
  const pageCount = pdf.internal.getNumberOfPages();
  
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    pdf.setFontSize(8);
    pdf.setTextColor(150, 150, 150);
    pdf.text('Rapport confidentiel - Donnees locales - FestiRisque', 20, pageHeight - 10);
    pdf.text(`Page ${i}/${pageCount}`, 180, pageHeight - 10);
  }
} 