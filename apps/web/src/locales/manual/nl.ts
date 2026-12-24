import type { ManualContent } from "./types";

export const nlManual: ManualContent = {
  title: "Uitgebreide handleiding",
  subtitle:
    "Alle systemen, algoritmen, rekenformules en 'wat gebeurt er als…'-gevolgen in ScienceManager1900.",
  searchPlaceholder: "Zoek in handleiding (bewijs, review, salaris, kalibratie)...",
  allCategories: "Alles",
  expandAll: "Alles openen",
  collapseAll: "Alles sluiten",
  noResults: "Geen sectie komt overeen met uw zoekopdracht.",
  formulaLabel: "Berekening / Formule",
  effectsLabel: "Wat gebeurt er als…",
  tocLabel: "Ga naar sectie",
  sectionCountLabel: "{s} secties · {n} onderwerpen",
  note:
    "Alle formules komen rechtstreeks uit de engine-constanten. De interface toont bewijs kwalitatief; deze getallen maken de werking transparant.",
  sections: [
    {
      id: "basics",
      title: "1. Basislus, tijd en moeilijkheid",
      summary: "Carrière (1900–2026 en, als je wilt, tot 2100), weekcyclus, moeilijkheidsgraden en eindscore.",
      items: [
        {
          heading: "Wekelijkse simulatie en score",
          body: "Elke stap verhoogt week (t) met één. Onderzoek, slijtage, vermoeidheid, salarissen en reviews worden wekelijks verwerkt.",
          formula:
            "datum(t) = 1900-01-01 + t × 7 dagen | Makkelijk: 1.50×/1.15×/0.75× | Normaal: 1.00× | Moeilijk: 0.75×/0.85×/1.25×\n" +
            "score = afronden((30×a + 25×r + 20×u + 15×d + 10×n) / 100)",
          effects: [
            "Op pauze (Spatie) kunt u kosteloos voorstellen en concepten voorbereiden.",
          ],
        },
      ],
    },
    {
      id: "research",
      title: "2. Onderzoek, metingen en Bayesiaans bewijs",
      summary: "Werklast, protocollen, foutgroepen en bewijsbundeling.",
      items: [
        {
          heading: "Weibull-drempel en voortgang",
          body: "Elke meting heeft een vaste maar gevarieerde drempel.",
          formula:
            "drempel = max(1, afronden(1850 × effort × (-ln(1 - u))^(1/2)))\n" +
            "teamkracht = Σ(oprichter: 0.84, personeel: 0.55 + salaris/3000) | werk = max(1, afronden(1000 × teamkracht^0.8 × workRate × planRate))",
          effects: [
            "Protocollen: Direct (1.00×/1.00×), Vergelijkend (0.90×/1.00×), Screening (1.18×/1.14×), Precisie (0.92×/0.84×).",
            "Blinde proeven draaien op 0.80× snelheid maar halveren de systematische bias.",
            "Na 1920 verhogen de methoden van de tijd planRate: +0.70 in 1945, +0.90 in 1960, +1.10 in 1990. Je eigen publicatie-ervaring voegt tot +0.25 toe en een instrument jonger dan 25 jaar +0.20.",
          ],
        },
        {
          heading: "Foutgroepen en Bayesiaanse update",
          body: "Metingen van hetzelfde apparaat en kalibratie-epoch delen één systematische fout.",
          formula:
            "prior = 0.20 | bias = blind ? 0.175 : 0.35 | logOdds = ln(0.20/0.80) + Σ [ (2×gem - 1)/(2×(1/gewicht + bias²)) ]",
          effects: [
            "Sterk bewijs vereist p ≥ 0.95 EN minimaal 2 onafhankelijke foutgroepen.",
            "Bij p < 0.10 spreken de data de hypothese tegen.",
          ],
        },
      ],
    },
    {
      id: "publishing",
      title: "3. Peer review, tijdschriften en opbrengsten",
      summary: "Drie niveaus, doorlooptijd, revisierisico en royalty's.",
      items: [
        {
          heading: "Risico en opbrengst",
          body: "Selectievere tijdschriften vragen meer metingen en sterker bewijs.",
          formula:
            "doel = basis + j | basisduur = [2, 3, 5] weken\n" +
            "risico = max(0.025, 0.18 + 0.04×j + (groepen < 2 ? 0.09 : 0) - korting(max 0.12) - min(0.08, metingen×0.008))",
          effects: [
            "Royalty's: [10000, 19000, 30000]; zwakke moderne resultaten betalen 0.35×.",
          ],
        },
      ],
    },
    {
      id: "economy",
      title: "4. Economie, budget, subsidies en reserveheffing",
      summary: "Weekkosten, leegstandskosten, marktcyclus en subsidies.",
      items: [
        {
          heading: "Kosten en reserveheffing",
          body: "Ongebruikte apparaten en vrij personeel kosten elke week geld.",
          formula:
            "leegstand: apparaat +165/wk | personeel +75/wk | project: +420/wk\n" +
            "reserveheffing = floor(max(0, kas - 300000×inkomensfactor) / 5)",
          effects: [
            "Subsidie: basis 0.81 (1e: 1.00), competitief 0.44 + aanzien + partners×0.035 - crisis×0.14 (max 0.92).",
          ],
        },
      ],
    },
    {
      id: "devices",
      title: "5. Apparaten, slijtage, kalibratie en doorverkoop",
      summary: "Precisie (σ), storingen, service en restwaarde.",
      items: [
        {
          heading: "Slijtage en verkoopwaarde",
          body: "Elk actief apparaat verliest 1 conditiepunt per week.",
          formula:
            "σ: [0.86, 0.68, 0.54, 0.50, 0.40, 0.31] | storing ×(1 + (100-cond)/50) | ruis ×(1 + (100-cond)/200)\n" +
            "verkoop = nieuwprijs × conditie(defect 0.15; 0.20..0.80) × vraag(0.60..1.20) × (uitproductie ? 0.80 : 1)",
          effects: [
            "Reparatie (7500) herstelt tot 70; kalibratie/service (3500) tot 100 en opent een nieuwe foutgroep.",
            "Tweedehands kopen: elk seizoen (13 weken) biedt een handelaar hooguit 2 gebruikte apparaten aan, conditie 45–85, prijs = nieuwprijs × (0.55 + 0.40 × cond/100); direct geplaatst, zonder garantie, altijd duurder dan de verkoopwaarde.",
          ],
        },
      ],
    },
    {
      id: "staff",
      title: "6. Personeel, specialisatie, vermoeidheid en contracten",
      summary: "Leersnelheid, vakbonus, vermoeidheid en aanbiedingen.",
      items: [
        {
          heading: "Specialisatie en contracten",
          body: "Bij 2600 punten is een onderzoeker gespecialiseerd (+9 bonus; +4 vanaf 1300).",
          formula: "moe (≥60): 0.85× | ongemotiveerd (<40): 0.90× | contract: 156 wk | tegenbod: 8×salaris",
          effects: [
            "Onder motivatie + loyaliteit 50 kunnen rivalen elke 4 weken een bod doen.",
          ],
        },
      ],
    },
    {
      id: "fields",
      title: "7. Disciplines, verwantschap en vereisten",
      summary: "Focus (kinship), gezamenlijke papers en automatische ontgrendeling.",
      items: [
        {
          heading: "Focusbonus",
          body: "Aangrenzende vakgebieden verhogen snelheid en precisie.",
          formula: "snelheid = 0.90 + 0.25×kinship (1.15× gericht, 0.90× verspreid) | ruis = 1 - 0.10×kinship",
          effects: [
            "Zonder voorkennis: 0.75× snelheid. Na 2 jaar opent het onderwerp alsnog.",
          ],
        },
      ],
    },
    {
      id: "council",
      title: "8. Raad, leveranciers, studenten en bezwaar",
      summary: "Brugfinanciering, prioriteitsbezwaar, leveranciers en rekenkracht.",
      items: [
        {
          heading: "Leveranciers",
          body: "Meridyen (2 wk, 1.00×, 26 wk garantie), Atlas (4 wk/+8 in crisis, 0.86×, 13 wk), Noord (1 wk, 1.16×, 52 wk + 2 services).",
          effects: [
            "Gewonnen bezwaar (1200) geeft +2 reputatie.",
          ],
        },
      ],
    },
    {
      id: "society",
      title: "9. Maatschappij, geschiedenis en rivalen",
      summary: "Literatuurvertraging, ethiek, patenten en rivalengedrag.",
      items: [
        {
          heading: "Historische factoren",
          body: "Communicatie, ethiek, patenten en historische dwalingen beïnvloeden elke periode.",
          effects: [
            "Drie rivalen: volger, replicator en contrair.",
          ],
        },
      ],
    },
    {
      id: "quick",
      title: "10. Snel overzicht: wat gebeurt er als…",
      summary: "Directe antwoorden op veelvoorkomende situaties.",
      items: [
        {
          heading: "Veelvoorkomende gevallen",
          body: "Handige vuistregels tijdens het spelen.",
          effects: [
            "Onzeker resultaat ingediend → Geen reputatie en 0.35× royalty in moderne modus.",
            "Eén apparaat gebruikt → +0.09 revisierisico, niveau 2 wijst af.",
            "Sneltoetsen: Spatie (pauze/start), Enter (bevestig), Esc (sluit).",
          ],
        },
      ],
    },
  ],
};
