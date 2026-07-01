/**
 * Corrections pour les problèmes PDF identifiés :
 * 1. Caractères spéciaux corrompus (Ø=ÜÊ)
 * 2. Texte qui sort de la page
 * 3. Graphique vide
 * 4. Design fade
 */

// ===== CORRECTIONS POUR CARACTÈRES SPÉCIAUX =====

export function fixSpecialCharacters(text) {
  // Remplacer tous les emojis et caractères spéciaux par du texte simple
  return text
    .replace(/📊/g, '[GRAPHIQUE]')
    .replace(/📈/g, '[EVOLUTION]')
    .replace(/📅/g, '[DATE]')
    .replace(/💊/g, '[SUBSTANCE]')
    .replace(/⚖️/g, '[DOSE]')
    .replace(/💬/g, '[COMMENTAIRE]')
    .replace(/🎯/g, '[PRINCIPAL]')
    .replace(/🕐/g, '[HEURE]')
    .replace(/🗓️/g, '[CALENDRIER]')
    .replace(/⚠️/g, '[ATTENTION]')
    .replace(/💡/g, '[CONSEIL]')
    .replace(/✅/g, '[OK]')
    .replace(/❌/g, '[ERREUR]')
    .replace(/🔒/g, '[SECURITE]')
    .replace(/📝/g, '[NOTE]')
    .replace(/🚀/g, '[DEBUT]')
    .replace(/Ø=ÜÊ/g, '') // Corriger les caractères corrompus spécifiques
    .replace(/[^\x00-\x7F]/g, ''); // Supprimer tous les caractères non-ASCII
}

// ===== CORRECTIONS POUR LE WRAPPING DU TEXTE =====

export function safeTextWrap(pdf, text, maxWidth, x, y) {
  const cleanText = fixSpecialCharacters(text);
  const lines = pdf.splitTextToSize(cleanText, maxWidth);
  let currentY = y;
  
  lines.forEach(line => {
    // Vérifier si on a besoin d'une nouvelle page
    if (currentY > pdf.internal.pageSize.getHeight() - 30) {
      pdf.addPage();
      currentY = 20;
    }
    
    pdf.text(line, x, currentY);
    currentY += 6;
  });
  
  return currentY;
}

// ===== CORRECTIONS POUR LES GRAPHIQUES =====

export async function createWorkingSubstanceChart(entries) {
  try {
    console.log('Création graphique substances - début');
    
    // Créer un canvas visible pour debug
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    canvas.style.position = 'fixed';
    canvas.style.top = '10px';
    canvas.style.left = '10px';
    canvas.style.zIndex = '10000';
    canvas.style.border = '2px solid red';
    document.body.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    
    // Préparer les données
    const substanceCounts = {};
    entries.forEach(entry => {
      substanceCounts[entry.substance] = (substanceCounts[entry.substance] || 0) + 1;
    });
    
    console.log('Données substances:', substanceCounts);
    
    const sortedData = Object.entries(substanceCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    
    const labels = sortedData.map(([substance]) => substance);
    const data = sortedData.map(([, count]) => count);
    
    console.log('Labels:', labels);
    console.log('Data:', data);
    
    // Couleurs vives et contrastées
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', 
      '#96CEB4', '#FECA57', '#FF9FF3'
    ];
    
    // Vérifier que Chart.js est disponible
    if (typeof window.Chart === 'undefined') {
      console.log('Chargement de Chart.js...');
      const ChartModule = await import('chart.js/auto');
      window.Chart = ChartModule.default;
      console.log('Chart.js chargé:', window.Chart);
    }
    
    // Créer le graphique avec une configuration simple
    const chart = new Chart(ctx, {
      type: 'pie', // Pie au lieu de doughnut pour plus de visibilité
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors,
          borderWidth: 4,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              font: { size: 14 },
              padding: 15
            }
          },
          title: {
            display: true,
            text: 'Repartition des substances',
            font: { size: 16, weight: 'bold' },
            padding: 20
          }
        },
        layout: {
          padding: 20
        }
      }
    });
    
    console.log('Graphique créé, attente du rendu...');
    
    // Attendre le rendu complet
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('Génération de l\'image...');
    const imageData = canvas.toDataURL('image/png', 0.9);
    
    console.log('Image générée, taille:', imageData.length);
    
    // Nettoyer
    chart.destroy();
    document.body.removeChild(canvas);
    
    return imageData;
    
  } catch (error) {
    console.error('Erreur création graphique:', error);
    
    // Supprimer le canvas en cas d'erreur
    const canvas = document.querySelector('canvas[style*="position: fixed"]');
    if (canvas) {
      document.body.removeChild(canvas);
    }
    
    return null;
  }
}

// ===== CORRECTIONS POUR LE DESIGN =====

export function addModernHeader(pdf, title, y) {
  // Fond coloré moderne
  pdf.setFillColor(41, 128, 185); // Bleu moderne
  pdf.rect(20, y - 8, 170, 16, 'F');
  
  // Texte blanc en gras
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text(fixSpecialCharacters(title), 25, y + 2);
  
  return y + 20;
}

export function addColoredSection(pdf, title, content, color, y) {
  const [r, g, b] = color;
  
  // Fond de section
  pdf.setFillColor(r, g, b, 0.1); // Transparence
  pdf.rect(20, y - 5, 170, 15, 'F');
  
  // Titre coloré
  pdf.setTextColor(r, g, b);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text(fixSpecialCharacters(title), 25, y + 5);
  
  let currentY = y + 15;
  
  // Contenu
  pdf.setTextColor(60, 60, 60);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  
  content.forEach(item => {
    currentY = safeTextWrap(pdf, `• ${item}`, 165, 25, currentY);
    currentY += 2;
  });
  
  return currentY + 10;
}

export function addStatBox(pdf, label, value, color, x, y, width = 80) {
  const height = 25;
  const [r, g, b] = color;
  
  // Fond coloré
  pdf.setFillColor(r, g, b);
  pdf.rect(x, y, width, height, 'F');
  
  // Valeur en blanc
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text(String(value), x + width/2, y + 10, { align: 'center' });
  
  // Label en blanc
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text(fixSpecialCharacters(label), x + width/2, y + 19, { align: 'center' });
}

// ===== FONCTION DE GÉNÉRATION PDF CORRIGÉE =====

export async function generateCorrectedPDF(entries, uniqueSubstances) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF('portrait', 'mm', 'a4');
  
  let currentY = 20;
  
  // ===== PAGE 1: COUVERTURE MODERNE =====
  
  // Bannière principale
  pdf.setFillColor(52, 73, 94); // Bleu foncé élégant
  pdf.rect(0, 0, 210, 50, 'F');
  
  // Titre principal
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(28);
  pdf.setFont('helvetica', 'bold');
  pdf.text('RAPPORT PERSONNEL', 105, 25, { align: 'center' });
  pdf.text('DE CONSOMMATION', 105, 40, { align: 'center' });
  
  // Informations principales
  currentY = 70;
  pdf.setTextColor(52, 73, 94);
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('INFORMATIONS DU RAPPORT', 20, currentY);
  
  currentY += 15;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  
  const reportDate = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const infoItems = [
    `Date de generation: ${reportDate}`,
    `Entrees analysees: ${entries.length} consommations`,
    `Substances differentes: ${uniqueSubstances.length}`,
    `Type d'analyse: Complete avec evaluation des risques`
  ];
  
  infoItems.forEach(item => {
    currentY = safeTextWrap(pdf, item, 170, 20, currentY);
    currentY += 3;
  });
  
  // ===== PAGE 2: STATISTIQUES PRINCIPALES =====
  
  pdf.addPage();
  currentY = 20;
  
  currentY = addModernHeader(pdf, 'STATISTIQUES PRINCIPALES', currentY);
  
  // Boîtes de stats colorées
  const colors = [
    [231, 76, 60],   // Rouge
    [52, 152, 219],  // Bleu
    [155, 89, 182],  // Violet
    [241, 196, 15]   // Jaune
  ];
  
  addStatBox(pdf, 'Total entrees', entries.length, colors[0], 20, currentY, 80);
  addStatBox(pdf, 'Substances', uniqueSubstances.length, colors[1], 110, currentY, 80);
  
  currentY += 35;
  
  const dates = entries.map(e => new Date(e.date)).sort((a, b) => a - b);
  const daysDiff = Math.max(1, Math.ceil((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24)));
  const frequency = daysDiff === 1 ? '1/jour' : `${(entries.length / daysDiff).toFixed(1)}/jour`;
  
  addStatBox(pdf, 'Periode (jours)', daysDiff, colors[2], 20, currentY, 80);
  addStatBox(pdf, 'Frequence', frequency, colors[3], 110, currentY, 80);
  
  currentY += 50;
  
  // ===== PAGE 3: ANALYSE DES SUBSTANCES =====
  
  pdf.addPage();
  currentY = 20;
  
  currentY = addModernHeader(pdf, 'ANALYSE DES SUBSTANCES', currentY);
  
  // Graphique corrigé
  const substanceChart = await createWorkingSubstanceChart(entries);
  if (substanceChart) {
    pdf.addImage(substanceChart, 'PNG', 20, currentY, 170, 100);
    currentY += 110;
  } else {
    // Fallback en cas d'échec du graphique
    pdf.setTextColor(231, 76, 60);
    pdf.setFontSize(12);
    pdf.text('Graphique non disponible - Voir analyse textuelle ci-dessous', 20, currentY);
    currentY += 20;
  }
  
  // Analyse textuelle des substances
  const substanceCounts = {};
  entries.forEach(e => {
    substanceCounts[e.substance] = (substanceCounts[e.substance] || 0) + 1;
  });
  
  const analysis = Object.entries(substanceCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([substance, count], index) => {
      const percentage = ((count / entries.length) * 100).toFixed(1);
      const rank = index === 0 ? '1ere' : index === 1 ? '2eme' : `${index + 1}eme`;
      return `${rank} substance: ${substance} - ${count} consommations (${percentage}%)`;
    });
  
  currentY = addColoredSection(pdf, 'Repartition detaillee', analysis, [52, 152, 219], currentY);
  
  // ===== PAGE 4: RECOMMANDATIONS =====
  
  pdf.addPage();
  currentY = 20;
  
  currentY = addModernHeader(pdf, 'RECOMMANDATIONS PERSONNALISEES', currentY);
  
  const recommendations = [
    'Tester les substances avec des kits si disponibles',
    'Ne jamais melanger plusieurs substances sans recherche',
    'Toujours avoir une personne de confiance informee',
    'Maintenir une hydratation reguliere',
    'Eviter la consommation en cas de mal-etre',
    'Documenter les dosages pour un meilleur suivi',
    'Prevoir des periodes de pause regulieres'
  ];
  
  currentY = addColoredSection(pdf, 'Conseils de securite', recommendations, [46, 204, 113], currentY);
  
  // Ressources utiles
  const resources = [
    'Drogues Info Service: 0 800 23 13 13 (gratuit, anonyme)',
    'SAMU: 15 (urgences medicales)',
    'SOS Medecins: 3624',
    'Site web: www.drogues-info-service.fr'
  ];
  
  currentY = addColoredSection(pdf, 'Contacts utiles', resources, [155, 89, 182], currentY);
  
  // ===== PAGE 5: HISTORIQUE DÉTAILLÉ =====
  
  pdf.addPage();
  currentY = 20;
  
  currentY = addModernHeader(pdf, 'HISTORIQUE DETAILLE', currentY);
  
  const sortedEntries = [...entries].sort((a, b) => {
    const dateA = new Date(a.date + ' ' + a.time);
    const dateB = new Date(b.date + ' ' + b.time);
    return dateB - dateA;
  });
  
  let entryCount = 0;
  
  sortedEntries.forEach(entry => {
    if (currentY > 250) {
      pdf.addPage();
      currentY = 20;
      currentY = addModernHeader(pdf, 'HISTORIQUE DETAILLE (suite)', currentY);
    }
    
    entryCount++;
    
    // Séparateur
    if (entryCount > 1) {
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, currentY - 5, 190, currentY - 5);
    }
    
    // En-tête de l'entrée
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(52, 73, 94);
    pdf.text(`${entryCount}. ${entry.substance}`, 20, currentY);
    
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    const entryDate = new Date(entry.date).toLocaleDateString('fr-FR');
    pdf.text(`${entryDate} a ${entry.time}`, 140, currentY);
    currentY += 8;
    
    // Détails
    pdf.setFontSize(10);
    pdf.setTextColor(60, 60, 60);
    
    if (entry.dose) {
      pdf.text(`Dose: ${entry.dose}`, 25, currentY);
      currentY += 6;
    }
    
    if (entry.comment) {
      currentY = safeTextWrap(pdf, `Commentaire: ${entry.comment}`, 165, 25, currentY);
    }
    
    currentY += 8;
  });
  
  // Footer sur toutes les pages
  const pageCount = pdf.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    pdf.setFontSize(8);
    pdf.setTextColor(150, 150, 150);
    pdf.text('Rapport confidentiel - Donnees stockees localement - FestiRisque', 20, pageHeight - 10);
    pdf.text(`Page ${i}/${pageCount}`, 180, pageHeight - 10);
  }
  
  return pdf;
} 