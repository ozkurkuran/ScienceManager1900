import type { ManualContent } from "./types";

export const itManual: ManualContent = {
  title: "Manuale d'uso dettagliato",
  subtitle:
    "Tutti i sistemi, gli algoritmi, le formule di calcolo e gli effetti 'cosa succede se…' di ScienceManager1900.",
  searchPlaceholder: "Cerca nel manuale (prova, revisione, stipendio, calibrazione)...",
  allCategories: "Tutto",
  expandAll: "Espandi tutto",
  collapseAll: "Comprimi tutto",
  noResults: "Nessuna sezione corrisponde alla ricerca.",
  formulaLabel: "Calcolo / Formula",
  effectsLabel: "Cosa succede se…",
  tocLabel: "Vai alla sezione",
  sectionCountLabel: "{s} sezioni · {n} argomenti",
  note:
    "Tutte le formule derivano direttamente dalle costanti del motore di gioco. L'interfaccia mostra le prove in modo qualitativo; questi numeri spiegano in modo trasparente la meccanica.",
  sections: [
    {
      id: "basics",
      title: "1. Ciclo base, tempo e difficoltà",
      summary: "Carriera (1900–2026 e, se vuoi, fino al 2100), avanzamento settimanale, difficoltà e punteggio.",
      items: [
        {
          heading: "Simulazione settimanale e punteggio",
          body: "Ogni passo avanza la settimana (t) di uno. Ricerca, usura, fatica, stipendi e revisioni vengono calcolati a fine settimana.",
          formula:
            "data(t) = 1900-01-01 + t × 7 giorni | Facile: 1.50×/1.15×/0.75× | Normale: 1.00× | Difficile: 0.75×/0.85×/1.25×\n" +
            "punteggio = arrotonda((30×a + 25×r + 20×u + 15×d + 10×n) / 100)",
          effects: [
            "In pausa (Spazio) puoi preparare bozze senza costi né rischi.",
          ],
        },
      ],
    },
    {
      id: "research",
      title: "2. Ricerca, misure e prova bayesiana",
      summary: "Carico di lavoro, protocolli, gruppi di errore e combinazione bayesiana.",
      items: [
        {
          heading: "Soglia di Weibull e avanzamento",
          body: "Ogni misura ha un carico deterministico ma variabile.",
          formula:
            "soglia = max(1, arrotonda(1850 × effort × (-ln(1 - u))^(1/2)))\n" +
            "forza = Σ(fondatore: 0.84, assunto: 0.55 + stipendio/3000) | lavoro = max(1, arrotonda(1000 × forza^0.8 × workRate × planRate))",
          effects: [
            "Protocolli: Diretto (1.00×/1.00×), Comparativo (0.90×/1.00×), Screening (1.18×/1.14×), Precisione (0.92×/0.84×).",
            "Esperimenti in cieco: velocità 0.80×, bias sistematico dimezzato.",
            "Dopo il 1920 i metodi dell’epoca aumentano planRate: +0.70 nel 1945, +0.90 nel 1960, +1.10 nel 1990. La tua esperienza di pubblicazione aggiunge fino a +0.25 e uno strumento con meno di 25 anni +0.20.",
          ],
        },
        {
          heading: "Gruppi di errore e formula bayesiana",
          body: "Le misure dello stesso strumento e della stessa epoca condividono un bias sistematico.",
          formula:
            "prior = 0.20 | bias = cieco ? 0.175 : 0.35 | logOdds = ln(0.20/0.80) + Σ [ (2×media - 1)/(2×(1/peso + bias²)) ]",
          effects: [
            "Prova forte: p ≥ 0.95 E almeno 2 gruppi di errore indipendenti.",
            "Se p < 0.10, i dati confutano l'ipotesi.",
          ],
        },
      ],
    },
    {
      id: "publishing",
      title: "3. Revisione paritaria, riviste e diritti",
      summary: "Tre livelli di rivista, tempi, rischio di revisione e guadagni.",
      items: [
        {
          heading: "Rischio e diritti",
          body: "Le riviste più selettive richiedono più misure e prove forti.",
          formula:
            "obiettivo = base + j | durata base = [2, 3, 5] settimane\n" +
            "rischio = max(0.025, 0.18 + 0.04×j + (gruppi < 2 ? 0.09 : 0) - sconto(max 0.12) - min(0.08, misure×0.008))",
          effects: [
            "Diritti: [10000, 19000, 30000]; risultati deboli moderni pagano 0.35×.",
          ],
        },
      ],
    },
    {
      id: "economy",
      title: "4. Economia, bilancio, fondi e prelievo riserve",
      summary: "Spese settimanali, costi inattivi, cicli di mercato e finanziamenti.",
      items: [
        {
          heading: "Spese e prelievo annuale",
          body: "Strumenti extra e personale inattivo generano costi settimanali nascosti.",
          formula:
            "inattivo: strumento +165/sett | personale +75/sett | progetto: +420/sett\n" +
            "prelievo = floor(max(0, cassa - 300000×fattoreReddito) / 5)",
          effects: [
            "Fondo: base 0.81 (1°: 1.00), competitivo 0.44 + prestigio + partner×0.035 - crisi×0.14 (max 0.92).",
          ],
        },
      ],
    },
    {
      id: "devices",
      title: "5. Strumenti, usura, calibrazione e rivendita",
      summary: "Precisione (σ), guasti, manutenzione e valore usato.",
      items: [
        {
          heading: "Usura e rivendita",
          body: "Ogni settimana attiva riduce la condizione di 1 punto.",
          formula:
            "σ: [0.86, 0.68, 0.54, 0.50, 0.40, 0.31] | guasto ×(1 + (100-cond)/50) | rumore ×(1 + (100-cond)/200)\n" +
            "rivendita = prezzoAttuale × condizione(rotto 0.15; 0.20..0.80) × domanda(0.60..1.20) × (fuoriProd ? 0.80 : 1)",
          effects: [
            "Riparazione (7500): condizione 70. Calibrazione/servizio (3500): condizione 100 + nuovo gruppo di errore.",
            "Acquisto usato: ogni stagione (13 settimane) un rivenditore offre al massimo 2 strumenti usati, condizione 45–85, prezzo = prezzoNuovo × (0.55 + 0.40 × cond/100); installati subito, senza garanzia, sempre più cari della rivendita.",
          ],
        },
      ],
    },
    {
      id: "staff",
      title: "6. Personale, specializzazione, fatica e contratti",
      summary: "Apprendimento, bonus, fatica e offerte rivali.",
      items: [
        {
          heading: "Specializzazione e contratti",
          body: "2600 punti conferiscono la specializzazione (+9 bonus; +4 da 1300).",
          formula: "stanco (≥60): 0.85× | demotivato (<40): 0.90× | contratto: 156 sett | controfferta: 8×stipendio",
          effects: [
            "Se motivazione + lealtà < 50, i rivali possono offrire ogni 4 settimane.",
          ],
        },
      ],
    },
    {
      id: "fields",
      title: "7. Discipline, affinità e prerequisiti",
      summary: "Coerenza (kinship), pubblicazioni congiunte e sblocco automatico.",
      items: [
        {
          heading: "Bonus di focus",
          body: "I campi vicini aumentano velocità e precisione.",
          formula: "velocità = 0.90 + 0.25×kinship (1.15× focalizzato, 0.90× disperso) | rumore = 1 - 0.10×kinship",
          effects: [
            "Senza prerequisito: velocità 0.75×. Dopo 2 anni il tema si sblocca comunque.",
          ],
        },
      ],
    },
    {
      id: "council",
      title: "8. Consiglio, fornitori, studenti e ricorsi",
      summary: "Fondi ponte, ricorsi di priorità, fornitori e calcolo.",
      items: [
        {
          heading: "Fornitori",
          body: "Meridyen (2 sett, 1.00×, 26 sett garanzia), Atlas (4 sett/+8 in crisi, 0.86×, 13 sett), Nord (1 sett, 1.16×, 52 sett + 2 servizi).",
          effects: [
            "Vincere un ricorso di priorità (1200) assegna +2 reputazione.",
          ],
        },
      ],
    },
    {
      id: "society",
      title: "9. Società, storia e rivali",
      summary: "Ritardo della letteratura, etica, brevetti e strategie rivali.",
      items: [
        {
          heading: "Fattori storici",
          body: "Comunicazione, etica, brevetti ed errori storici incidono su ogni epoca.",
          effects: [
            "Tre rivali: seguace, replicatore e divergente.",
          ],
        },
      ],
    },
    {
      id: "quick",
      title: "10. Guida rapida: cosa succede se…",
      summary: "Risposte rapide alle situazioni più frequenti.",
      items: [
        {
          heading: "Casi frequenti",
          body: "Controllo rapido prima di decidere.",
          effects: [
            "Prova inconcludente inviata → Nessuna reputazione e 0.35× diritti in modalità moderna.",
            "Solo uno strumento → +0.09 rischio revisione, rifiuto al livello 2.",
            "Tasti: Spazio (pausa/avvia), Invio (conferma), Esc (chiudi).",
          ],
        },
      ],
    },
  ],
};
