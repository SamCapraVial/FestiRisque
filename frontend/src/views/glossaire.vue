<template>
  <div class="glossaire-container">
    <h1 class="page-title">
      <span class="icon">📖</span>
      <span>Glossaire Festif</span>
    </h1>
    <p class="page-description">
      Un lexique des termes festifs pour mieux comprendre l'univers des festivals et des soirees.
    </p>

    <div class="search-container">
      <input 
        type="text" 
        v-model="searchTerm" 
        placeholder="Rechercher un terme..." 
        class="search-input"
      />
    </div>

    <div class="glossaire-content">
      <div 
        v-for="(section, index) in filteredGlossaire" 
        :key="index"
        class="glossaire-section"
      >
        <h2 class="section-letter">{{ section.letter }}</h2>
        <div class="term-list">
          <div 
            v-for="(term, termIndex) in section.terms" 
            :key="termIndex"
            class="term-card"
          >
            <h3 class="term-title">{{ term.name }}</h3>
            <p class="term-definition">{{ term.definition }}</p>
            <div class="term-tags" v-if="term.tags && term.tags.length">
              <span 
                v-for="(tag, tagIndex) in term.tags" 
                :key="tagIndex"
                class="term-tag"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="no-results" v-if="filteredGlossaire.length === 0">
        <p>Aucun terme trouve pour "{{ searchTerm }}"</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Glossaire",
  data() {
    return {
      searchTerm: "",
      glossaire: [
        {
          letter: "A",
          terms: [
            {
              name: "After",
              definition: "Soiree qui se deroule apres la fin d'une soiree principale, generalement au petit matin.",
              tags: ["Evenement", "Organisation"]
            },
            {
              name: "ASMR (Festival)",
              definition: "Type de festival axe sur des experiences sonores relaxantes, cree une atmosphere particuliere avec des elements musicaux subtils et immersifs.",
              tags: ["Type d'evenement", "Experience"]
            }
          ]
        },
        {
          letter: "B",
          terms: [
            {
              name: "Backing",
              definition: "Support musical preenregistre utilise par les artistes lors de leurs performances.",
              tags: ["Musique", "Technique"]
            },
            {
              name: "Beat",
              definition: "Rythme de base d'un morceau musical, particulierement important en musique electronique.",
              tags: ["Musique", "Technique"]
            },
            {
              name: "Bpm (Beats per Minute)",
              definition: "Mesure du tempo d'un morceau, indiquant le nombre de battements par minute.",
              tags: ["Musique", "Technique"]
            },
            {
              name: "Boiler Room",
              definition: "Concept de live streaming musical ou les DJs jouent devant un public restreint, filmes et diffuses en direct sur internet.",
              tags: ["Evenement", "Format"]
            }
          ]
        },
        {
          letter: "C",
          terms: [
            {
              name: "Chill Out",
              definition: "Espace dedie a la relaxation dans un festival ou une soiree, souvent avec une musique plus douce.",
              tags: ["Espace", "Ambiance"]
            },
            {
              name: "Crowd Control",
              definition: "Ensemble des mesures prises pour gerer la foule lors d'un evenement festif.",
              tags: ["Securite", "Organisation"]
            },
            {
              name: "Crowd Surfing",
              definition: "Action de se laisser porter par la foule, allonge sur le dos, lors d'un concert.",
              tags: ["Comportement", "Experience"]
            }
          ]
        },
        {
          letter: "D",
          terms: [
            {
              name: "DJ Set",
              definition: "Performance d'un DJ qui mixe des morceaux de musique en direct.",
              tags: ["Performance", "Musique"]
            },
            {
              name: "Drop",
              definition: "Moment culminant d'un morceau de musique electronique, souvent marque par une forte intensite rythmique.",
              tags: ["Musique", "Technique"]
            }
          ]
        },
        {
          letter: "E",
          terms: [
            {
              name: "Euphorie",
              definition: "Etat de bien-être intense ressenti lors d'un événement musical, caractérisé par une sensation d'extase et de connexion avec la musique et la foule.",
              tags: ["Sensation", "Experience"]
            },
            {
              name: "Ehpad",
              definition: "Terme d'argot designant la zone de recuperation dans un festival ou les personnes fatiguees peuvent se reposer.",
              tags: ["Espace", "Argot"]
            }
          ]
        },
        {
          letter: "F",
          terms: [
            {
              name: "Flashmob",
              definition: "Rassemblement eclair ou un groupe de personnes realise une choregraphie ou une action predefinie.",
              tags: ["Animation", "Participation"]
            },
            {
              name: "Free Party",
              definition: "Fete generalement illegale organisee dans un lieu non prevu a cet effet (foret, hangar abandonne...).",
              tags: ["Evenement", "Culture"]
            }
          ]
        },
        {
          letter: "G",
          terms: [
            {
              name: "Goa",
              definition: "Style de musique trance psychedelique originaire de Goa en Inde.",
              tags: ["Genre musical", "Culture"]
            },
            {
              name: "Groove",
              definition: "Sensation rythmique entrainante qui caracterise une musique et donne envie de danser, element essentiel des soirees electroniques.",
              tags: ["Musique", "Sensation"]
            }
          ]
        },
        {
          letter: "H",
          terms: [
            {
              name: "Hardcore",
              definition: "Genre de musique electronique caracterise par un tempo tres rapide et des sons distordus.",
              tags: ["Genre musical", "Style"]
            },
            {
              name: "Headliner",
              definition: "Artiste principal qui cloture generalement une soiree ou un festival.",
              tags: ["Artiste", "Organisation"]
            }
          ]
        },
        {
          letter: "K",
          terms: [
            {
              name: "Kicks",
              definition: "Eléments percussifs puissants dans un morceau de musique électronique, particulièrement présents dans les genres hardstyle et hardcore.",
              tags: ["Musique", "Technique"]
            }
          ]
        },
        {
          letter: "L",
          terms: [
            {
              name: "Live",
              definition: "Performance musicale en direct ou les artistes jouent leurs propres compositions, souvent avec des instruments electroniques.",
              tags: ["Performance", "Format"]
            },
            {
              name: "Loop",
              definition: "Sequence musicale repetee en boucle, element fondamental de la musique electronique.",
              tags: ["Musique", "Technique"]
            }
          ]
        },
        {
          letter: "M",
          terms: [
            {
              name: "Moshpit",
              definition: "Zone devant la scene ou les spectateurs se bousculent energiquement au rythme de la musique.",
              tags: ["Comportement", "Espace"]
            },
            {
              name: "Mapping",
              definition: "Technique de projection video sur des structures en 3D pour creer des illusions visuelles lors d'evenements.",
              tags: ["Visuel", "Technique"]
            }
          ]
        },
        {
          letter: "O",
          terms: [
            {
              name: "Open Air",
              definition: "Evenement musical organise en plein air.",
              tags: ["Type d'evenement", "Format"]
            }
          ]
        },
        {
          letter: "P",
          terms: [
            {
              name: "Plug & Play",
              definition: "Installation technique prete a l'emploi, ne necessitant pas de configuration complexe.",
              tags: ["Technique", "Organisation"]
            },
            {
              name: "Platines",
              definition: "Equipement permettant aux DJs de mixer leur musique, traditionnellement des platines vinyles ou numériques.",
              tags: ["Equipement", "Technique"]
            }
          ]
        },
        {
          letter: "R",
          terms: [
            {
              name: "Rave",
              definition: "Fete caracterisee par de la musique electronique, souvent organisee dans des lieux insolites et durant toute la nuit.",
              tags: ["Evenement", "Culture"]
            },
            {
              name: "Reduction des risques",
              definition: "Ensemble d'actions visant a minimiser les dangers lies a la consommation de substances et aux comportements a risque en milieu festif.",
              tags: ["Sante", "Prevention"]
            }
          ]
        },
        {
          letter: "S",
          terms: [
            {
              name: "Safe place",
              definition: "Espace securise ou les personnes peuvent se sentir a l'abri des discriminations et des comportements inappropries.",
              tags: ["Espace", "Bien-etre"]
            },
            {
              name: "Sound system",
              definition: "Ensemble d'equipements de sonorisation utilise pour diffuser de la musique lors d'evenements.",
              tags: ["Equipement", "Technique"]
            }
          ]
        },
        {
          letter: "T",
          terms: [
            {
              name: "Techno",
              definition: "Genre de musique electronique caracterise par un tempo regulier et des sons synthetiques.",
              tags: ["Genre musical", "Style"]
            },
            {
              name: "Trance",
              definition: "Genre de musique electronique caracterise par un tempo rapide et des melodies repetitives induisant un etat proche de la transe.",
              tags: ["Genre musical", "Style"]
            }
          ]
        },
        {
          letter: "V",
          terms: [
            {
              name: "VJ (Video Jockey)",
              definition: "Artiste creant et projetant des visuels en temps reel pendant un evenement musical.",
              tags: ["Artiste", "Visuel"]
            },
            {
              name: "Vibe",
              definition: "Ambiance ou atmosphere particuliere d'un evenement ou d'un lieu festif.",
              tags: ["Ambiance", "Ressenti"]
            }
          ]
        },
        {
          letter: "W",
          terms: [
            {
              name: "Warm-up",
              definition: "Set musical joue en debut de soiree pour preparer progressivement l'ambiance.",
              tags: ["Performance", "Organisation"]
            },
            {
              name: "Warehouse",
              definition: "Entrepot ou hangar utilise pour organiser des evenements festifs, particulierement des soirees electroniques.",
              tags: ["Lieu", "Espace"]
            }
          ]
        }
      ]
    };
  },
  computed: {
    filteredGlossaire() {
      if (!this.searchTerm) {
        return this.glossaire;
      }
      
      const search = this.searchTerm.toLowerCase();
      const filtered = [];
      
      this.glossaire.forEach(section => {
        const matchedTerms = section.terms.filter(term => 
          term.name.toLowerCase().includes(search) || 
          term.definition.toLowerCase().includes(search) ||
          (term.tags && term.tags.some(tag => tag.toLowerCase().includes(search)))
        );
        
        if (matchedTerms.length > 0) {
          filtered.push({
            letter: section.letter,
            terms: matchedTerms
          });
        }
      });
      
      return filtered;
    }
  }
};
</script>

<style scoped>
.glossaire-container {
  padding: 20px;
  margin-bottom: 60px;
}

.page-title {
  display: flex;
  align-items: center;
  font-size: 1.8rem;
  margin-bottom: 10px;
  color: var(--light-text);
}

.icon {
  margin-right: 10px;
  font-size: 2rem;
}

.page-description {
  color: var(--dim-text);
  margin-bottom: 25px;
  font-size: 1rem;
  line-height: 1.5;
}

.search-container {
  margin-bottom: 25px;
}

.search-input {
  width: 100%;
  padding: 12px 16px;
  border-radius: var(--border-radius);
  border: 1px solid rgba(255, 255, 255, 0.1);
  background-color: var(--card-bg);
  color: var(--light-text);
  font-size: 1rem;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.glossaire-section {
  margin-bottom: 30px;
}

.section-letter {
  font-size: 1.5rem;
  color: var(--primary-color);
  margin-bottom: 15px;
  padding-bottom: 5px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.term-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 15px;
}

.term-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 16px;
  box-shadow: var(--shadow);
  transition: transform 0.2s ease;
}

.term-card:hover {
  transform: translateY(-2px);
}

.term-title {
  color: var(--secondary-color);
  font-size: 1.2rem;
  margin-bottom: 10px;
  font-weight: 600;
}

.term-definition {
  color: var(--light-text);
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 12px;
}

.term-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.term-tag {
  background-color: rgba(85, 98, 236, 0.2);
  color: var(--primary-color);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.no-results {
  padding: 30px;
  text-align: center;
  color: var(--dim-text);
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
}

@media (min-width: 768px) {
  .term-list {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style> 