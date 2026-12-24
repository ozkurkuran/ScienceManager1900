import type { ManualContent } from "./types";

export const frManual: ManualContent = {
  title: "Manuel d'utilisation détaillé",
  subtitle:
    "Tous les systèmes, algorithmes, formules de calcul et effets « que se passe-t-il si… » de ScienceManager1900.",
  searchPlaceholder: "Rechercher dans le manuel (preuve, revue, salaire, étalonnage)...",
  allCategories: "Tout",
  expandAll: "Tout ouvrir",
  collapseAll: "Tout fermer",
  noResults: "Aucune section ne correspond à votre recherche.",
  formulaLabel: "Calcul / Formule",
  effectsLabel: "Que se passe-t-il si…",
  tocLabel: "Aller à la section",
  sectionCountLabel: "{s} sections · {n} sujets",
  note:
    "Toutes les formules proviennent directement des constantes du moteur de jeu. L'interface affiche les preuves de façon qualitative ; ces chiffres rendent les mécaniques transparentes.",
  sections: [
    {
      id: "basics",
      title: "1. Boucle principale, temps et difficulté",
      summary: "Carrière (1900–2026), progression hebdomadaire, difficulté et score final.",
      items: [
        {
          heading: "Simulation hebdomadaire",
          body: "Le jeu avance semaine par semaine. Progrès, usure, fatigue, contrats, salaires et décisions éditoriales sont résolus en fin de semaine.",
          formula: "date(t) = 1900-01-01 + t × 7 jours  |  fin = dernière semaine de 2026 (2100 si vous continuez)",
          effects: [
            "En pause (Espace), vous pouvez préparer vos brouillons sans frais ni risque.",
            "La pause automatique arrête le temps lors des pannes, décisions urgentes, publications rivales et tensions de trésorerie.",
          ],
        },
        {
          heading: "Niveaux de difficulté et score",
          body: "La difficulté ne s'applique qu'à votre institut.",
          formula:
            "Facile : 1.50× / 1.15× / 0.75× | Normal : 1.00× | Difficile : 0.75× / 0.85× / 1.25× (plafond 0.95)\n" +
            "score = arrondi((30×a + 25×r + 20×u + 15×d + 10×n) / 100)",
        },
      ],
    },
    {
      id: "research",
      title: "2. Recherche, mesures et preuve bayésienne",
      summary: "Charge de travail, protocoles, groupes d'erreur et agrégation bayésienne.",
      items: [
        {
          heading: "Seuil de Weibull et rythme hebdomadaire",
          body: "Chaque mesure suit une charge de travail déterministe mais variée.",
          formula:
            "seuil = max(1, arrondi(1850 × effort × (-ln(1 - u))^(1/2)))\n" +
            "puissance = Σ(fondateur : 0.84, recruté : 0.55 + salaire/3000) | travail = max(1, arrondi(1000 × puissance^0.8 × workRate × planRate))",
          effects: [
            "Ajouter un chercheur accélère le projet avec des rendements décroissants (exposant 0.8).",
            "Les expériences en aveugle tournent à 0.80× mais divisent le biais systématique par deux.",
            "Après 1920, les méthodes de l’époque augmentent planRate : +0.70 en 1945, +0.90 en 1960, +1.10 en 1990. Votre expérience de publication ajoute jusqu’à +0.25 et un instrument de moins de 25 ans +0.20.",
          ],
        },
        {
          heading: "Protocoles et preuve bayésienne",
          body: "Les mesures issues d'un même appareil et d'une même époque d'étalonnage partagent un biais commun.",
          formula:
            "Direct : 1.00×/1.00× | Comparatif : 0.90×/1.00× | Dépistage : 1.18×/1.14× | Précision : 0.92×/0.84×\n" +
            "prior = 0.20 | biais = aveugle ? 0.175 : 0.35 | logOdds = ln(0.20/0.80) + Σ [ (2×moy - 1)/(2×(1/poids + biais²)) ]",
          effects: [
            "Preuve forte : p ≥ 0.95 ET au moins 2 groupes d'erreur indépendants.",
            "Utiliser un autre appareil ou étalonner (incrémente l'époque) crée un nouveau groupe.",
            "Si p < 0.10, les données contredisent l'hypothèse.",
          ],
        },
      ],
    },
    {
      id: "publishing",
      title: "3. Évaluation par les pairs, revues et droits",
      summary: "Trois niveaux de revues, délais, risque de révision et revenus.",
      items: [
        {
          heading: "Exigences et risque de révision",
          body: "Les revues plus sélectives exigent plus de mesures et une preuve forte.",
          formula:
            "cible = base + j | durée base = [2, 3, 5] semaines\n" +
            "risque = max(0.025, 0.18 + 0.04×j + (groupes < 2 ? 0.09 : 0) - remise(max 0.12) - min(0.08, mesures×0.008))",
          effects: [
            "Droits : [10000, 19000, 30000] ; un résultat faible moderne (0.10 ≤ p < 0.80) ne rapporte que 0.35×.",
          ],
        },
      ],
    },
    {
      id: "economy",
      title: "4. Économie, budget, subventions et prélèvement",
      summary: "Coûts fixes, appareils/personnel inactifs, cycles de marché et subventions.",
      items: [
        {
          heading: "Dépenses, cycles et impôt sur les réserves",
          body: "Les ressources inactives génèrent un coût hebdomadaire caché.",
          formula:
            "inactif : appareil +165/sem | personnel +75/sem | projet : +420/sem\n" +
            "prélèvement annuel = floor(max(0, trésorerie - 300000×facteurRevenu) / 5)",
          effects: [
            "Subvention : base 0.81 (1re : 1.00), compétitive 0.44 + réputation + partenariats×0.035 - crise×0.14 (plafond 0.92 ; délai 32–48 sem, 8 après un refus).",
            "Une trésorerie négative entraîne la fermeture de l'institut.",
          ],
        },
      ],
    },
    {
      id: "devices",
      title: "5. Appareils, usure, étalonnage et revente",
      summary: "Précision (σ), interférences, pannes et valeur de revente.",
      items: [
        {
          heading: "Précision, usure et revente",
          body: "Un appareil actif perd 1 point d'état par semaine.",
          formula:
            "σ : [0.86, 0.68, 0.54, 0.50, 0.40, 0.31] | panne ×(1 + (100-état)/50) | bruit ×(1 + (100-état)/200)\n" +
            "revente = prixActuel × état(cassé 0.15 ; 0.20..0.80) × demande(0.60..1.20) × (retiré ? 0.80 : 1)",
          effects: [
            "Réparation (7500) : état 70. Service/étalonnage (3500) : état 100 + nouveau groupe d'erreur.",
            "Achat d'occasion : chaque saison (13 semaines), un revendeur propose au plus 2 appareils usagés, état 45–85, prix = prixNeuf × (0.55 + 0.40 × état/100) ; installés aussitôt, sans garantie, toujours plus chers que la revente.",
          ],
        },
      ],
    },
    {
      id: "staff",
      title: "6. Personnel, spécialisation, fatigue et contrats",
      summary: "Apprentissage, bonus de discipline, fatigue et offres concurrentes.",
      items: [
        {
          heading: "Spécialisation et contrats",
          body: "2600 points confèrent la spécialisation (+9 bonus ; +4 à 1300).",
          formula: "fatigué (≥60) : 0.85× | démotivé (<40) : 0.90× | contrat : 156 sem | contre-offre : 8×salaire",
          effects: [
            "Si motivation + loyauté < 50, les rivaux peuvent envoyer une offre toutes les 4 semaines.",
          ],
        },
      ],
    },
    {
      id: "fields",
      title: "7. Disciplines, affinité et prérequis",
      summary: "Cohérence (kinship), articles conjoints et déblocage automatique.",
      items: [
        {
          heading: "Affinité et prérequis",
          body: "Les disciplines proches accélèrent les recherches et réduisent le bruit.",
          formula: "vitesse = 0.90 + 0.25×kinship (1.15× concentré, 0.90× dispersé) | bruit = 1 - 0.10×kinship",
          effects: [
            "Sans prérequis : vitesse 0.75×. Après 2 ans, le sujet s'ouvre malgré tout.",
          ],
        },
      ],
    },
    {
      id: "council",
      title: "8. Conseil, fournisseurs, étudiants et litiges",
      summary: "Financements passerelles, appels de priorité, fournisseurs et calcul.",
      items: [
        {
          heading: "Fournisseurs et options du conseil",
          body: "Meridyen (2 sem, 1.00×, garantie 26 sem), Atlas (4 sem / +8 en crise, 0.86×, 13 sem), Nord (1 sem, 1.16×, 52 sem + 2 services).",
          effects: [
            "Un appel de priorité gagné (1200) rapporte +2 de réputation.",
            "Garder un étudiant : +1 compétence, +1 réputation ; le placer : +2 réputation (+1 partenaire).",
          ],
        },
      ],
    },
    {
      id: "society",
      title: "9. Société, histoire et rivaux",
      summary: "Délai bibliographique, éthique, brevets et stratégies rivales.",
      items: [
        {
          heading: "Contexte historique",
          body: "Les évolutions de 1900 à 2026 modifient les délais, coûts éthiques, droits et biais historiques.",
          effects: [
            "Trois profils rivaux : suiveur, réplicateur et contrarien.",
          ],
        },
      ],
    },
    {
      id: "quick",
      title: "10. Mémo rapide : que se passe-t-il si…",
      summary: "Réponses rapides aux situations courantes.",
      items: [
        {
          heading: "Situations fréquentes",
          body: "Vérifiez rapidement les conséquences avant d'agir.",
          effects: [
            "Preuve incertaine soumise → Aucune réputation et 0.35× de droits en mode moderne.",
            "Un seul appareil → Risque de révision +0.09, refus au niveau 2.",
            "Panne → Le projet s'arrête, les salaires continuent.",
            "Raccourcis : Espace (pause/lecture), Entrée (valider), Échap (fermer).",
          ],
        },
      ],
    },
  ],
};
