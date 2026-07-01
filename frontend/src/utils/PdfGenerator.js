/**
 * Générateur de PDF professionnel pour l'historique de consommation
 * Version sans emojis avec design moderne et analyses approfondies
 */

export class ProfessionalPdfGenerator {
  constructor(entries, uniqueSubstances) {
    this.entries = entries;
    this.uniqueSubstances = uniqueSubstances;
  }

  // ===== GÉNÉRATION PDF PRINCIPAL =====
  
  async generatePDF() {
    const { jsPDF } = await import('jspdf');
    
    // Vérifier que Chart.js est disponible
    if (typeof window.Chart === 'undefined') {
      const ChartModule = await import('chart.js/auto');
      window.Chart = ChartModule.default;
    }
    
    const pdf = new jsPDF('portrait', 'mm', 'a4');
    
    // PAGE 1: COUVERTURE
    await this.addProfessionalCover(pdf);
    
    // PAGE 2: RÉSUMÉ EXÉCUTIF
    pdf.addPage();
    const stats = this.getAdvancedStatistics();
    await this.addExecutiveSummary(pdf, stats);
    
    // PAGE 3: VISUALISATIONS
    pdf.addPage();
    await this.addVisualizationsPage(pdf);
    
    // PAGE 4: ANALYSES COMPORTEMENTALES
    pdf.addPage();
    await this.addBehavioralAnalysis(pdf);
    
    // PAGE 5: ÉVALUATION RISQUES
    pdf.addPage();
    await this.addRiskAssessment(pdf);
    
    // PAGE 6: RECOMMANDATIONS
    pdf.addPage();
    await this.addPersonalizedRecommendations(pdf);
    
    // PAGE 7: HISTORIQUE DÉTAILLÉ
    pdf.addPage();
    await this.addDetailedHistory(pdf);
    
    // PAGE 8: RESSOURCES
    pdf.addPage();
    await this.addResourcesPage(pdf);
    
    // Footer sur toutes les pages
    this.addProfessionalFooter(pdf);
    
    return pdf;
  }

  // ===== PAGES DU PDF =====

  async addProfessionalCover(pdf) {
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Bannière colorée en haut
    pdf.setFillColor(93, 105, 227);
    pdf.rect(0, 0, pageWidth, 40, 'F');
    
    // Titre principal
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(28);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RAPPORT PERSONNEL DE CONSOMMATION', pageWidth/2, 25, { align: 'center' });
    
    // Sous-titre
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Analyse approfondie et recommandations personnalisées', pageWidth/2, 35, { align: 'center' });
    
    // Informations du rapport
    let currentY = 70;
    
    pdf.setTextColor(51, 51, 51);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Informations du rapport', 20, currentY);
    currentY += 15;
    
    const reportDate = new Date().toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(68, 68, 68);
    
    const infoLines = [
      `Date de génération: ${reportDate}`,
      `Nombre d'entrées analysées: ${this.entries.length}`,
      `Période couverte: ${this.getDateRange()}`,
      `Substances différentes: ${this.uniqueSubstances.length}`,
      '',
      'Ce rapport contient une analyse détaillée de vos données de consommation.',
      'Il est strictement confidentiel et généré localement sur votre appareil.',
      'Aucune donnée n\'est transmise à des tiers.'
    ];
    
    infoLines.forEach(line => {
      if (line === '') {
        currentY += 5;
      } else {
        const wrappedLines = this.wrapText(pdf, line, 170);
        wrappedLines.forEach(wrappedLine => {
          pdf.text(wrappedLine, 20, currentY);
          currentY += 6;
        });
      }
    });
    
    // Zone d'avertissement
    currentY += 20;
    pdf.setFillColor(255, 243, 205);
    pdf.rect(20, currentY - 5, pageWidth - 40, 35, 'F');
    
    pdf.setTextColor(184, 134, 11);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('IMPORTANT', 25, currentY + 5);
    
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(146, 64, 14);
    
    const warningText = 'Ce rapport est un outil d\'auto-analyse. En cas de questionnement sur vos habitudes de consommation, consultez un professionnel de santé spécialisé en addictologie.';
    const warningLines = this.wrapText(pdf, warningText, 150);
    
    warningLines.forEach((line, index) => {
      pdf.text(line, 25, currentY + 12 + (index * 5));
    });
    
    // Logo/Brand en bas
    currentY = pageHeight - 40;
    pdf.setTextColor(93, 105, 227);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('FestiRisque', pageWidth/2, currentY, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(108, 117, 125);
    pdf.text('Application de réduction des risques', pageWidth/2, currentY + 8, { align: 'center' });
  }

  async addExecutiveSummary(pdf, stats) {
    let currentY = 20;
    
    // En-tête de section
    this.addSectionHeader(pdf, 'RÉSUMÉ EXÉCUTIF', currentY);
    currentY += 25;
    
    // Statistiques clés dans des boîtes colorées
    const keyStats = [
      { label: 'Total d\'entrées', value: this.entries.length, color: [46, 204, 113] },
      { label: 'Substances différentes', value: this.uniqueSubstances.length, color: [52, 152, 219] },
      { label: 'Période suivie', value: stats.periodText || 'N/A', color: [155, 89, 182] },
      { label: 'Qualité données', value: stats.doseCompletionRate > 70 ? 'Excellente' : stats.doseCompletionRate > 50 ? 'Bonne' : 'Moyenne', color: [241, 196, 15] }
    ];
    
    // Afficher les stats en grille 2x2
    for (let i = 0; i < keyStats.length; i += 2) {
      const leftStat = keyStats[i];
      const rightStat = keyStats[i + 1];
      
      if (leftStat) {
        this.addStatBox(pdf, leftStat, 20, currentY, 85);
      }
      
      if (rightStat) {
        this.addStatBox(pdf, rightStat, 110, currentY, 85);
      }
      
      currentY += 35;
    }
    
    currentY += 15;
    
    // Insights clés
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(51, 51, 51);
    pdf.text('Points clés de l\'analyse', 20, currentY);
    currentY += 12;
    
    const keyInsights = this.generateKeyInsights(stats);
    
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(68, 68, 68);
    
    keyInsights.forEach(insight => {
      const lines = this.wrapText(pdf, `• ${insight}`, 170);
      lines.forEach(line => {
        pdf.text(line, 25, currentY);
        currentY += 5.5;
      });
      currentY += 2;
    });
  }

  async addVisualizationsPage(pdf) {
    let currentY = 20;
    
    this.addSectionHeader(pdf, 'VISUALISATIONS ET GRAPHIQUES', currentY);
    currentY += 25;
    
    // Graphique des substances
    const substanceChart = await this.generateSubstanceChart();
    if (substanceChart) {
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(51, 51, 51);
      pdf.text('Répartition des substances', 20, currentY);
      currentY += 10;
      
      pdf.addImage(substanceChart, 'PNG', 20, currentY, 170, 85);
      currentY += 95;
      
      // Analyse textuelle
      const analysis = this.getSubstanceAnalysisText();
      pdf.setFontSize(10);
      pdf.setTextColor(68, 68, 68);
      
      analysis.slice(0, 3).forEach(text => {
        const lines = this.wrapText(pdf, `• ${text}`, 170);
        lines.forEach(line => {
          pdf.text(line, 25, currentY);
          currentY += 4.5;
        });
      });
    }
    
    currentY += 15;
    
    // Graphique temporel
    const temporalChart = await this.generateTemporalChart();
    if (temporalChart) {
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(51, 51, 51);
      pdf.text('Évolution temporelle', 20, currentY);
      currentY += 10;
      
      pdf.addImage(temporalChart, 'PNG', 20, currentY, 170, 75);
      currentY += 85;
    }
  }

  async addBehavioralAnalysis(pdf) {
    let currentY = 20;
    
    this.addSectionHeader(pdf, 'ANALYSES COMPORTEMENTALES', currentY);
    currentY += 25;
    
    // Patterns temporels
    currentY = this.addSubSection(pdf, 'Patterns temporels', currentY);
    const temporalPatterns = this.analyzeTemporalPatterns();
    currentY = this.addBulletPoints(pdf, temporalPatterns, currentY);
    
    currentY += 10;
    
    // Analyse des habitudes
    currentY = this.addSubSection(pdf, 'Analyse des habitudes', currentY);
    const habits = this.analyzeHabits();
    currentY = this.addBulletPoints(pdf, habits, currentY);
    
    currentY += 10;
    
    // Tendances
    currentY = this.addSubSection(pdf, 'Tendances identifiées', currentY);
    const trends = this.identifyTrends();
    currentY = this.addBulletPoints(pdf, trends, currentY);
  }

  async addRiskAssessment(pdf) {
    let currentY = 20;
    
    this.addSectionHeader(pdf, 'ÉVALUATION DES RISQUES', currentY);
    currentY += 25;
    
    const riskAssessment = this.performRiskAssessment();
    
    // Niveau de risque global
    const riskColor = riskAssessment.level === 'Faible' ? [46, 204, 113] : 
                     riskAssessment.level === 'Modéré' ? [241, 196, 15] : [231, 76, 60];
    
    pdf.setFillColor(...riskColor);
    pdf.rect(20, currentY - 3, 170, 12, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Niveau de risque global: ${riskAssessment.level}`, 25, currentY + 4);
    
    currentY += 20;
    
    // Facteurs de risque
    currentY = this.addSubSection(pdf, 'Facteurs de risque identifiés', currentY);
    currentY = this.addBulletPoints(pdf, riskAssessment.factors, currentY);
    
    currentY += 10;
    
    // Recommandations de sécurité
    currentY = this.addSubSection(pdf, 'Recommandations de sécurité', currentY);
    currentY = this.addBulletPoints(pdf, riskAssessment.recommendations, currentY);
  }

  async addPersonalizedRecommendations(pdf) {
    let currentY = 20;
    
    this.addSectionHeader(pdf, 'RECOMMANDATIONS PERSONNALISÉES', currentY);
    currentY += 25;
    
    const recommendations = this.generatePersonalizedRecommendations();
    
    recommendations.forEach(category => {
      currentY = this.addSubSection(pdf, category.title, currentY);
      currentY = this.addBulletPoints(pdf, category.items, currentY);
      currentY += 10;
    });
  }

  async addDetailedHistory(pdf) {
    let currentY = 20;
    
    this.addSectionHeader(pdf, 'HISTORIQUE DÉTAILLÉ', currentY);
    currentY += 25;
    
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
        this.addSectionHeader(pdf, 'HISTORIQUE DÉTAILLÉ (suite)', currentY);
        currentY += 25;
      }
      
      entryCount++;
      
      if (entryCount > 1) {
        pdf.setDrawColor(220, 220, 220);
        pdf.line(20, currentY - 3, 190, currentY - 3);
        currentY += 2;
      }
      
      // En-tête de l'entrée
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(93, 105, 227);
      pdf.text(`${entryCount}. ${entry.substance}`, 20, currentY);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(108, 117, 125);
      const entryDate = new Date(entry.date).toLocaleDateString('fr-FR');
      pdf.text(`${entryDate} à ${entry.time}`, 140, currentY);
      currentY += 7;
      
      // Détails
      pdf.setFontSize(10);
      pdf.setTextColor(68, 68, 68);
      
      if (entry.dose) {
        pdf.text(`Dose: ${entry.dose}`, 25, currentY);
        currentY += 5;
      }
      
      if (entry.comment) {
        const commentLines = this.wrapText(pdf, `Commentaire: ${entry.comment}`, 165);
        commentLines.forEach(line => {
          pdf.text(line, 25, currentY);
          currentY += 5;
        });
      }
      
      currentY += 5;
    });
  }

  async addResourcesPage(pdf) {
    let currentY = 20;
    
    this.addSectionHeader(pdf, 'RESSOURCES ET CONTACTS UTILES', currentY);
    currentY += 25;
    
    const resources = [
      {
        title: 'Numéros d\'urgence et d\'aide',
        items: [
          'SAMU: 15 (urgences médicales)',
          'SOS Médecins: 3624',
          'Drogues Info Service: 0 800 23 13 13 (gratuit, anonyme)',
          'Écoute Cannabis: 0 980 980 930',
          'SOS Amitié: 09 72 39 40 50 (écoute 24h/24)'
        ]
      },
      {
        title: 'Sites web informatifs',
        items: [
          'www.drogues-info-service.fr - Information officielle',
          'www.psychoactif.org - Forum et RDR',
          'www.drogues.gouv.fr - Politiques publiques',
          'www.addictaide.fr - Accompagnement personnalisé',
          'www.festirisque.fr - Tests et informations'
        ]
      },
      {
        title: 'Applications mobiles utiles',
        items: [
          'FestiRisque - Réduction des risques en festivals',
          'Tabac Info Service - Arrêt du tabac',
          'AlcooTel - Calcul d\'alcoolémie',
          'Mindfulness - Méditation et gestion du stress'
        ]
      },
      {
        title: 'Conseils généraux de réduction des risques',
        items: [
          'Testez vos substances avant consommation si possible',
          'Ne mélangez jamais différentes substances',
          'Hydratez-vous régulièrement, surtout en milieu festif',
          'Entourez-vous toujours de personnes de confiance',
          'Respectez scrupuleusement les dosages recommandés',
          'Prévoyez toujours du repos après consommation',
          'Évitez la consommation en période de stress ou mal-être',
          'Informez-vous sur les interactions médicamenteuses'
        ]
      }
    ];
    
    resources.forEach(category => {
      currentY = this.addSubSection(pdf, category.title, currentY);
      currentY = this.addBulletPoints(pdf, category.items, currentY);
      currentY += 10;
    });
    
    // Message de fin
    currentY += 10;
    pdf.setFillColor(240, 248, 255);
    pdf.rect(20, currentY - 5, 170, 30, 'F');
    
    pdf.setTextColor(93, 105, 227);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Prenez soin de vous', 25, currentY + 5);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(68, 68, 68);
    const finalMessage = 'Ce rapport vous appartient entièrement. Utilisez ces informations pour prendre des décisions éclairées concernant votre santé et votre bien-être. N\'hésitez pas à consulter un professionnel si vous en ressentez le besoin.';
    const finalLines = this.wrapText(pdf, finalMessage, 160);
    
    finalLines.forEach((line, index) => {
      pdf.text(line, 25, currentY + 12 + (index * 5));
    });
  }

  // ===== GÉNÉRATION DE GRAPHIQUES =====

  async generateSubstanceChart() {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      
      // Préparer les données
      const substanceCounts = {};
      this.entries.forEach(entry => {
        substanceCounts[entry.substance] = (substanceCounts[entry.substance] || 0) + 1;
      });
      
      const sortedData = Object.entries(substanceCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);
      
      const labels = sortedData.map(([substance]) => substance);
      const data = sortedData.map(([, count]) => count);
      const percentages = data.map(count => ((count / this.entries.length) * 100).toFixed(1));
      
      // Couleurs modernes
      const colors = [
        '#3498db', '#e74c3c', '#2ecc71', '#f39c12',
        '#9b59b6', '#1abc9c', '#34495e', '#e67e22'
      ];
      
      const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: labels.map((label, i) => `${label} (${percentages[i]}%)`),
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
                padding: 15,
                usePointStyle: true,
                generateLabels: function(chart) {
                  const data = chart.data;
                  if (data.labels.length && data.datasets.length) {
                    return data.labels.map((label, i) => ({
                      text: label,
                      fillStyle: data.datasets[0].backgroundColor[i],
                      strokeStyle: data.datasets[0].backgroundColor[i],
                      lineWidth: 0,
                      pointStyle: 'circle'
                    }));
                  }
                  return [];
                }
              }
            },
            title: {
              display: true,
              text: 'Répartition des substances consommées',
              font: { size: 16, weight: 'bold' },
              padding: 20,
              color: '#2c3e50'
            }
          },
          layout: {
            padding: 20
          }
        }
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      const imageData = canvas.toDataURL('image/png', 0.9);
      
      chart.destroy();
      canvas.remove();
      
      return imageData;
    } catch (error) {
      console.error('Erreur génération graphique substances:', error);
      return null;
    }
  }

  async generateTemporalChart() {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 350;
      const ctx = canvas.getContext('2d');
      
      // Préparer les données mensuelles
      const monthlyData = {};
      this.entries.forEach(entry => {
        const monthKey = entry.date.substring(0, 7);
        monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
      });
      
      const sortedMonths = Object.keys(monthlyData).sort();
      const labels = sortedMonths.map(month => {
        const [year, monthNum] = month.split('-');
        return new Date(year, monthNum - 1).toLocaleDateString('fr-FR', { 
          month: 'short', 
          year: '2-digit' 
        });
      });
      const data = sortedMonths.map(month => monthlyData[month]);
      
      const chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Consommations par mois',
            data: data,
            borderColor: '#3498db',
            backgroundColor: 'rgba(52, 152, 219, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointRadius: 6,
            pointHoverRadius: 8,
            pointBackgroundColor: '#3498db',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2
          }]
        },
        options: {
          responsive: false,
          plugins: {
            legend: { display: false },
            title: {
              display: true,
              text: 'Évolution des consommations dans le temps',
              font: { size: 16, weight: 'bold' },
              color: '#2c3e50'
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { 
                stepSize: 1,
                color: '#7f8c8d'
              },
              grid: {
                color: 'rgba(127, 140, 141, 0.2)'
              }
            },
            x: {
              ticks: {
                color: '#7f8c8d'
              },
              grid: {
                color: 'rgba(127, 140, 141, 0.2)'
              }
            }
          }
        }
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      const imageData = canvas.toDataURL('image/png', 0.9);
      
      chart.destroy();
      canvas.remove();
      
      return imageData;
    } catch (error) {
      console.error('Erreur génération graphique temporel:', error);
      return null;
    }
  }

  // ===== ANALYSES ET STATISTIQUES =====

  getAdvancedStatistics() {
    const substanceCounts = {};
    const doseCounts = { withDose: 0, withoutDose: 0 };
    const commentCounts = { withComment: 0, withoutComment: 0 };
    const monthlyData = {};
    const weeklyPattern = new Array(7).fill(0);
    
    this.entries.forEach(entry => {
      substanceCounts[entry.substance] = (substanceCounts[entry.substance] || 0) + 1;
      
      if (entry.dose && entry.dose.trim()) doseCounts.withDose++;
      else doseCounts.withoutDose++;
      
      if (entry.comment && entry.comment.trim()) commentCounts.withComment++;
      else commentCounts.withoutComment++;
      
      const monthKey = entry.date.substring(0, 7);
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
      
      const dayOfWeek = new Date(entry.date).getDay();
      weeklyPattern[dayOfWeek]++;
    });
    
    const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
    const daysDiff = Math.ceil((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24)) || 1;
    
    return {
      substanceCounts,
      doseCounts,
      commentCounts,
      monthlyData,
      weeklyPattern,
      mostFrequentSubstance: Object.entries(substanceCounts).sort((a, b) => b[1] - a[1])[0],
      doseCompletionRate: Math.round((doseCounts.withDose / this.entries.length) * 100),
      commentCompletionRate: Math.round((commentCounts.withComment / this.entries.length) * 100),
      periodText: daysDiff === 0 ? '1 jour' : `${daysDiff} jours`,
      avgFrequency: daysDiff === 0 ? '1 entrée/jour' : `${(this.entries.length / daysDiff).toFixed(1)} entrées/jour`
    };
  }

  generateKeyInsights(stats) {
    const insights = [];
    
    if (stats.mostFrequentSubstance) {
      const [substance, count] = stats.mostFrequentSubstance;
      const percentage = ((count / this.entries.length) * 100).toFixed(1);
      insights.push(`Votre substance principale est ${substance} avec ${count} consommations (${percentage}% du total)`);
    }
    
    if (stats.doseCompletionRate > 80) {
      insights.push('Excellente documentation des doses - cela facilite l\'analyse de vos habitudes');
    } else if (stats.doseCompletionRate < 40) {
      insights.push('Améliorer la documentation des doses permettrait une analyse plus précise');
    }
    
    const avgFreq = parseFloat(stats.avgFrequency);
    if (avgFreq > 1) {
      insights.push('Fréquence de consommation élevée - envisagez des pauses pour maintenir l\'efficacité');
    } else if (avgFreq < 0.3) {
      insights.push('Fréquence espacée maintenue - approche favorable pour la gestion des risques');
    }
    
    if (this.uniqueSubstances.length === 1) {
      insights.push('Consommation concentrée sur une seule substance - cela réduit les risques d\'interactions');
    } else if (this.uniqueSubstances.length > 4) {
      insights.push('Diversité importante dans vos choix - attention aux interactions potentielles');
    }
    
    return insights;
  }

  analyzeTemporalPatterns() {
    const patterns = [];
    const weekDays = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const stats = this.getAdvancedStatistics();
    
    // Analyse jour de la semaine
    const maxDay = stats.weeklyPattern.indexOf(Math.max(...stats.weeklyPattern));
    const minDay = stats.weeklyPattern.indexOf(Math.min(...stats.weeklyPattern.filter(d => d > 0)));
    
    if (maxDay !== -1) {
      patterns.push(`Jour le plus fréquent: ${weekDays[maxDay]} (${stats.weeklyPattern[maxDay]} occurrences)`);
    }
    
    // Week-end vs semaine
    const weekendTotal = stats.weeklyPattern[0] + stats.weeklyPattern[6];
    const weekTotal = stats.weeklyPattern.slice(1, 6).reduce((a, b) => a + b, 0);
    
    if (weekendTotal > weekTotal) {
      patterns.push('Tendance week-end: consommations concentrées sur samedi/dimanche');
    } else if (weekTotal > weekendTotal * 1.5) {
      patterns.push('Consommations plutôt réparties en semaine');
    }
    
    // Analyse mensuelle
    const months = Object.keys(stats.monthlyData).sort();
    if (months.length > 1) {
      const trend = this.calculateTrend(months.map(m => stats.monthlyData[m]));
      if (trend > 0.1) {
        patterns.push('Tendance mensuelle: augmentation progressive des consommations');
      } else if (trend < -0.1) {
        patterns.push('Tendance mensuelle: diminution progressive des consommations');
      } else {
        patterns.push('Fréquence mensuelle stable dans le temps');
      }
    }
    
    return patterns;
  }

  analyzeHabits() {
    const habits = [];
    const stats = this.getAdvancedStatistics();
    
    // Analyse de régularité
    if (stats.commentCompletionRate > 70) {
      habits.push('Habitude positive: documentation régulière de vos expériences');
    }
    
    // Analyse de variété
    const varietyRatio = this.uniqueSubstances.length / this.entries.length;
    if (varietyRatio > 0.5) {
      habits.push('Pattern exploratoire: forte variété dans les choix de substances');
    } else if (varietyRatio < 0.2) {
      habits.push('Pattern de préférence: tendance à se concentrer sur quelques substances');
    }
    
    // Analyse temporelle des doses
    const entriesWithDose = this.entries.filter(e => e.dose && e.dose.trim());
    if (entriesWithDose.length > 0) {
      habits.push('Approche méthodique: attention portée aux dosages');
    }
    
    return habits;
  }

  identifyTrends() {
    const trends = [];
    
    // Tendance générale
    const recentEntries = this.entries.slice(-Math.ceil(this.entries.length / 3));
    const olderEntries = this.entries.slice(0, Math.ceil(this.entries.length / 3));
    
    if (recentEntries.length > 0 && olderEntries.length > 0) {
      const recentSubstances = new Set(recentEntries.map(e => e.substance)).size;
      const olderSubstances = new Set(olderEntries.map(e => e.substance)).size;
      
      if (recentSubstances > olderSubstances) {
        trends.push('Évolution récente: diversification des substances consommées');
      } else if (recentSubstances < olderSubstances) {
        trends.push('Évolution récente: concentration sur moins de substances');
      }
    }
    
    // Tendance documentation
    const recentDoseRate = recentEntries.filter(e => e.dose && e.dose.trim()).length / recentEntries.length * 100;
    const olderDoseRate = olderEntries.filter(e => e.dose && e.dose.trim()).length / olderEntries.length * 100;
    
    if (recentDoseRate > olderDoseRate + 20) {
      trends.push('Amélioration: documentation des doses plus systématique récemment');
    }
    
    return trends;
  }

  performRiskAssessment() {
    const stats = this.getAdvancedStatistics();
    const avgFreq = parseFloat(stats.avgFrequency) || 0;
    
    // Calcul niveau de risque
    let riskScore = 0;
    const factors = [];
    const recommendations = [];
    
    // Fréquence
    if (avgFreq > 2) {
      riskScore += 3;
      factors.push('Fréquence élevée (>2 consommations/jour en moyenne)');
      recommendations.push('Envisager des pauses régulières pour réduire la tolérance');
    } else if (avgFreq > 1) {
      riskScore += 2;
      factors.push('Fréquence modérée à surveiller');
    }
    
    // Diversité
    if (this.uniqueSubstances.length > 5) {
      riskScore += 2;
      factors.push(`Diversité importante (${this.uniqueSubstances.length} substances différentes)`);
      recommendations.push('Se renseigner sur les interactions entre substances');
    }
    
    // Documentation
    if (stats.doseCompletionRate < 30) {
      riskScore += 1;
      factors.push('Documentation insuffisante des doses');
      recommendations.push('Améliorer le suivi des dosages pour plus de sécurité');
    }
    
    // Déterminer niveau
    let level;
    if (riskScore <= 1) level = 'Faible';
    else if (riskScore <= 3) level = 'Modéré';
    else level = 'Élevé';
    
    // Recommandations générales
    recommendations.push('Toujours tester les substances si possible');
    recommendations.push('Ne jamais mélanger substances et alcool');
    recommendations.push('S\'entourer de personnes de confiance');
    
    return {
      level,
      factors: factors.length > 0 ? factors : ['Aucun facteur de risque majeur identifié'],
      recommendations
    };
  }

  generatePersonalizedRecommendations() {
    const stats = this.getAdvancedStatistics();
    const avgFreq = parseFloat(stats.avgFrequency) || 0;
    
    const recommendations = [];
    
    // Recommandations fréquence
    if (avgFreq > 1) {
      recommendations.push({
        title: 'Gestion de la fréquence',
        items: [
          'Planifier des périodes de pause entre les consommations',
          'Identifier les déclencheurs de consommation',
          'Développer des activités alternatives pour gérer le stress',
          'Tenir un journal des motivations de consommation'
        ]
      });
    }
    
    // Recommandations documentation
    if (stats.doseCompletionRate < 70) {
      recommendations.push({
        title: 'Amélioration du suivi',
        items: [
          'Documenter systématiquement les doses consommées',
          'Noter les effets ressentis et leur durée',
          'Enregistrer le contexte de chaque consommation',
          'Utiliser une balance de précision si possible'
        ]
      });
    }
    
    // Recommandations sécurité
    recommendations.push({
      title: 'Renforcement de la sécurité',
      items: [
        'Tester les substances avec des kits de test si disponibles',
        'Commencer toujours par de petites doses',
        'Éviter les mélanges de substances',
        'Informer une personne de confiance de vos intentions',
        'Préparer un environnement sûr et confortable'
      ]
    });
    
    // Recommandations bien-être
    recommendations.push({
      title: 'Bien-être général',
      items: [
        'Maintenir une alimentation équilibrée',
        'Assurer un sommeil de qualité suffisante',
        'Pratiquer une activité physique régulière',
        'Cultiver des relations sociales positives',
        'Consulter un professionnel en cas de questionnement'
      ]
    });
    
    return recommendations;
  }

  // ===== UTILITAIRES =====

  calculateTrend(data) {
    if (data.length < 2) return 0;
    
    const n = data.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = data.reduce((a, b) => a + b, 0);
    const sumXY = data.reduce((sum, y, x) => sum + x * y, 0);
    const sumXX = data.reduce((sum, _, x) => sum + x * x, 0);
    
    return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  }

  getDateRange() {
    if (this.entries.length === 0) return 'Aucune donnée';
    
    const dates = this.entries.map(e => new Date(e.date)).sort((a, b) => a - b);
    const firstDate = dates[0].toLocaleDateString('fr-FR');
    const lastDate = dates[dates.length - 1].toLocaleDateString('fr-FR');
    
    return firstDate === lastDate ? firstDate : `${firstDate} - ${lastDate}`;
  }

  getSubstanceAnalysisText() {
    const stats = this.getAdvancedStatistics();
    const analysis = [];
    
    const sortedSubstances = Object.entries(stats.substanceCounts)
      .sort((a, b) => b[1] - a[1]);
    
    sortedSubstances.forEach(([substance, count], index) => {
      const percentage = ((count / this.entries.length) * 100).toFixed(1);
      const ranking = index === 0 ? '1ère' : index === 1 ? '2ème' : index === 2 ? '3ème' : `${index + 1}ème`;
      analysis.push(`${ranking} substance: ${substance} avec ${count} consommations (${percentage}%)`);
    });
    
    return analysis;
  }

  addSectionHeader(pdf, title, y) {
    pdf.setFillColor(93, 105, 227);
    pdf.rect(20, y - 5, 170, 12, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, 25, y + 3);
  }

  addSubSection(pdf, title, y) {
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(93, 105, 227);
    pdf.text(title, 20, y);
    
    return y + 10;
  }

  addStatBox(pdf, stat, x, y, width) {
    const height = 25;
    
    pdf.setFillColor(...stat.color);
    pdf.rect(x, y, width, height, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text(String(stat.value), x + width/2, y + 10, { align: 'center' });
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text(stat.label, x + width/2, y + 18, { align: 'center' });
  }

  addBulletPoints(pdf, points, startY) {
    let currentY = startY;
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(68, 68, 68);
    
    points.forEach(point => {
      const lines = this.wrapText(pdf, `• ${point}`, 170);
      lines.forEach(line => {
        pdf.text(line, 25, currentY);
        currentY += 5.5;
      });
      currentY += 1;
    });
    
    return currentY;
  }

  wrapText(pdf, text, maxWidth) {
    return pdf.splitTextToSize(text, maxWidth);
  }

  addProfessionalFooter(pdf) {
    const pageCount = pdf.internal.getNumberOfPages();
    
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      pdf.setFontSize(8);
      pdf.setTextColor(153, 153, 153);
      pdf.text('Rapport confidentiel • Données stockées localement • Généré par FestiRisque', 20, pageHeight - 15);
      pdf.text(`Page ${i}/${pageCount}`, pdf.internal.pageSize.getWidth() - 30, pageHeight - 15);
    }
  }
} 