import type { ManualContent } from "./types";

export const deManual: ManualContent = {
  title: "Ausführliches Benutzerhandbuch",
  subtitle:
    "Alle Systeme, Algorithmen, Berechnungsformeln und ‚Was passiert, wenn…‘-Auswirkungen in ScienceManager1900.",
  searchPlaceholder: "Handbuch durchsuchen (z. B. Evidenz, Gutachten, Gehalt, Kalibrierung)...",
  allCategories: "Alle",
  expandAll: "Alle öffnen",
  collapseAll: "Alle schließen",
  noResults: "Kein Abschnitt passt zu Ihrer Suche.",
  formulaLabel: "Berechnung / Formel",
  effectsLabel: "Was passiert, wenn…",
  tocLabel: "Zu Abschnitt springen",
  sectionCountLabel: "{s} Abschnitte · {n} Themen",
  note:
    "Alle Formeln stammen direkt aus den aktuellen Engine-Konstanten. Die Oberfläche zeigt Evidenz und Wahrscheinlichkeiten qualitativ an; diese Zahlen erklären die Mechanik dahinter transparent.",
  sections: [
    {
      id: "basics",
      title: "1. Grundschleife, Zeit und Schwierigkeit",
      summary: "Karrierezeitraum (1900–2026), Wochenablauf, Schwierigkeitsmultiplikatoren und Gesamtwertung.",
      items: [
        {
          heading: "Wöchentliche Simulation",
          body: "Das Spiel läuft wochenweise. Jede Aktion oder Uhr-Schritt erhöht die Woche (t) um eins. Fortschritt, Verschleiß, Müdigkeit, Verträge, Gehälter und Gutachten werden am Wochenede berechnet.",
          formula: "Datum(t) = 1900-01-01 + t × 7 Tage  |  Endwoche = letzte Woche 2026 (2100, wenn du weitermachst)",
          effects: [
            "Bei pausierter Uhr (Leertaste) kannst du Anträge prüfen und Entwürfe kostenlos speichern.",
            "Mit Auto-Pause stoppt die Zeit bei Geräteausfall, Fristentscheidung, Rivalen-Veröffentlichung und Geldmangel.",
          ],
        },
        {
          heading: "Schwierigkeitsgrade",
          body: "Die Schwierigkeit betrifft nur dein Institut; Rivalen spielen immer normal.",
          formula: "Leicht: Geld 1.50× · Förderung 1.15× · Ausfall 0.75× | Normal: 1.00× | Schwer: Geld 0.75× · Förderung 0.85× · Ausfall 1.25× (Obergrenze 0.95)",
        },
        {
          heading: "Gesamtwertung",
          body: "Die Endwertung kombiniert fünf gewichtete Faktoren.",
          formula: "Punkte = runden((30×a + 25×r + 20×u + 15×d + 10×n) / 100)",
        },
      ],
    },
    {
      id: "research",
      title: "2. Forschung, Messungen und Bayes-Evidenz",
      summary: "Arbeitsaufwand pro Messung, Protokolle, Fehlergruppen und Evidenz-Zusammenführung.",
      items: [
        {
          heading: "Weibull-Schwelle und Wochenleistung",
          body: "Jede Messung besitzt eine deterministische Arbeitslast-Schwelle. Der Wochenfortschritt hängt von Teamstärke^0.8, Protokollgeschwindigkeit und Modifikatoren ab.",
          formula:
            "Schwelle = max(1, runden(1850 × effort × (-ln(1 - u))^(1/2)))\n" +
            "Teamstärke = Σ(Gründer: 0.84, Angestellte: 0.55 + Gehalt/3000) | Wochenarbeit = max(1, runden(1000 × Teamstärke^0.8 × workRate × planRate))",
          effects: [
            "Zweite Forschende beschleunigen Projekte mit abnehmendem Ertrag (Exponent 0.8).",
            "Blinde Experimente laufen mit 0.80× Tempo, halbieren aber den systematischen Fehler.",
            "Nach 1920 heben die Methoden der Zeit planRate: +0.70 im Jahr 1945, +0.90 im Jahr 1960, +1.10 im Jahr 1990. Die eigene Publikationserfahrung bringt bis zu +0.25, ein höchstens 25 Jahre altes Gerät +0.20.",
          ],
        },
        {
          heading: "Vier Protokolle",
          body: "Wähle zwischen höherem Tempo und geringerer Streuung.",
          formula: "Direkt (0): 1.00× / 1.00× | Vergleich (1): 0.90× / 1.00× | Screening (2): 1.18× / 1.14× | Präzision (3): 0.92× / 0.84×",
        },
        {
          heading: "Bayes-Pooling und Fehlergruppen",
          body: "Messungen derselben Fehlergruppe (gleiches Gerät und Kalibrierungsepoche) teilen einen systematischen Bias.",
          formula:
            "Prior = 0.20 | Gruppe = [Institut, Seriennr, Epoche] | Bias = blind ? 0.175 : 0.35\n" +
            "logOdds = ln(0.20/0.80) + Σ [ (2×Mittel - 1) / (2×(1/Gewicht + Bias²)) ] | p = 1/(1 + e^(-logOdds))",
          effects: [
            "Starke Evidenz erfordert p ≥ 0.95 UND mindestens 2 unabhängige Fehlergruppen.",
            "Ein zweites Gerät oder eine Kalibrierung (erhöht die Epoche) öffnet eine neue Fehlergruppe.",
            "Bei p < 0.10 widersprechen die Daten der Hypothese.",
          ],
        },
      ],
    },
    {
      id: "publishing",
      title: "3. Begutachtung, Zeitschriften und Tantiemen",
      summary: "Drei Zeitschriftenstufen, Gutachtendauer, Revisionsrisiko und Einnahmen.",
      items: [
        {
          heading: "Anforderungen und Revisionsrisiko",
          body: "Höhere Zeitschriften fordern mehr Messungen und stärkere Evidenz.",
          formula:
            "Ziel = Basis + j | Basisdauer = [2, 3, 5] Wochen × Jahresfaktor\n" +
            "Risiko = max(0.025, 0.18 + 0.04×j + (Gruppen < 2 ? 0.09 : 0) - Rabatt(max 0.12) - min(0.08, Messungen×0.008))",
          effects: [
            "Stufe 2 verlangt starke Evidenz (p ≥ 0.95 und ≥ 2 Gruppen), sonst folgt eine Revision.",
            "Tantiemen: [10000, 19000, 30000]; schwache moderne Ergebnisse (0.10 ≤ p < 0.80) bringen nur 0.35×.",
          ],
        },
      ],
    },
    {
      id: "economy",
      title: "4. Wirtschaft, Budget, Förderungen und Reserveabgabe",
      summary: "Laufende Kosten, Leerlaufkosten, Marktzyklus, Förderchancen und Insolvenz.",
      items: [
        {
          heading: "Wöchentliche Ausgaben und Marktzyklus",
          body: "Neben Gehältern und Projektkosten (420/Woche) belasten ungenutzte Geräte und Personal das Budget.",
          formula:
            "Leerlauf: Gerät +165/Woche | Personal +75/Woche\n" +
            "Inflation = min(20, floor((Jahr-1900)/5)) | Krise = +8 | Sektorrabatt = -10",
          effects: [
            "Fällt das Barvermögen unter null, wird das Institut geschlossen.",
            "Reserveabgabe am Jahresende: floor(max(0, Geld - 300000×Einkommensfaktor) / 5).",
            "Förderung: Basis 0.81 (erstmalig 1.00), kompetitiv 0.44 + Ruf + Partnerschaft×0.035 - Krise×0.14 (max 0.92; Cooldown 32–48 Wochen, nach Ablehnung 8).",
          ],
        },
      ],
    },
    {
      id: "devices",
      title: "5. Geräte, Verschleiß, Kalibrierung und Weiterverkauf",
      summary: "Präzision (σ), Nachbarschaftsstörung, Reparatur, Service und Wiederverkaufswert.",
      items: [
        {
          heading: "Genauigkeit, Verschleiß und Verkaufswert",
          body: "Aktive Geräte verlieren pro Woche 1 Zustandspunkt.",
          formula:
            "σ: [0.86, 0.68, 0.54, 0.50, 0.40, 0.31] | Ausfallfaktor = 1 + (100-Zustand)/50 | Rauschen = 1 + (100-Zustand)/200\n" +
            "Verkauf = Neupreis × Zustand(defekt 0.15; 0.20..0.80) × Nachfrage(0.60..1.20) × (eingestellt ? 0.80 : 1)",
          effects: [
            "Reparatur (7500) stellt Zustand 70 her; Kalibrierung/Service (3500) stellt Zustand 100 her und erzeugt eine neue Fehlergruppe.",
            "Präzisionsgeräte (Typ 0) nicht direkt neben Störquelle (Modell 1) platzieren.",
            "Gebrauchtkauf: Jede Saison (13 Wochen) bietet ein Händler höchstens 2 gebrauchte Geräte mit Zustand 45–85 an, Preis = Neupreis × (0.55 + 0.40 × Zustand/100); sofort aufgestellt, ohne Garantie, stets teurer als der Verkaufswert.",
          ],
        },
      ],
    },
    {
      id: "staff",
      title: "6. Personal, Spezialisierung, Müdigkeit und Verträge",
      summary: "Lernrate, Fachbonus, Erschöpfung und Abwerbeangebote.",
      items: [
        {
          heading: "Spezialisierung und Verträge",
          body: "Ab 2600 Punkten gilt eine Person als spezialisiert (+9 Bonus; ab 1300 +4).",
          formula:
            "Lernrate = 100 + (Skill-8)×3 + Eignung + Bildung | Müde (≥60): 0.85× | Unmotiviert (<40): 0.90×\n" +
            "Vertrag: 156 Wochen | Einstellung/Verlängerung: 4×Gehalt | Gegenangebot: 8×Gehalt",
          effects: [
            "Liegt Motivation + Loyalität unter 50, können Rivalen alle 4 Wochen Angebote senden.",
          ],
        },
      ],
    },
    {
      id: "fields",
      title: "7. Disziplinen, Verwandtschaft und Voraussetzungen",
      summary: "Fokusbonus (Kinship), gemeinsame Publikationen und Freischaltungen.",
      items: [
        {
          heading: "Fokus und Themenfreischaltung",
          body: "Ähnliche Felder stärken Geschwindigkeit und Präzision (Abklingfaktor 0.85 pro älterem Projekt).",
          formula: "Tempo = 0.90 + 0.25×Kinship (1.15× fokussiert, 0.90× verstreut) | Rauschen = 1 - 0.10×Kinship",
          effects: [
            "Fehlende Grundlage bedeutet 0.75× Tempo; nach 2 Jahren öffnet sich ein Thema trotzdem.",
            "Gemeinsame Publikationen erfordern Zweitfach mit Verwandtschaft ≥ 0.50.",
          ],
        },
      ],
    },
    {
      id: "council",
      title: "8. Rat, Lieferanten, Studierende und Einsprüche",
      summary: "Brückenförderung, Prioritätseinspruch, Lieferantenvergleich und Rechenleistung.",
      items: [
        {
          heading: "Lieferanten und Maßnahmen",
          body: "Meridian (Inland: 2 W., 1.00×, 26 W. Garantie), Atlas (Import: 4 W./+8 Krisenw., 0.86×, 13 W. Garantie), Nord (Regional: 1 W., 1.16×, 52 W. Garantie, 2 Services).",
          effects: [
            "Gewonnener Prioritätseinspruch (1200) bringt +2 Ruf.",
            "Studierende behalten: +1 Skill (Leitung), +1 Ruf; platzieren: +2 Ruf (eigenes Institut), +1 (Partner).",
            "Zusätzliche Rechenkapazität (12000) beschleunigt 2 Projekte gleichzeitig.",
          ],
        },
      ],
    },
    {
      id: "society",
      title: "9. Gesellschaft, Geschichte und Rivalen",
      summary: "Literaturverzögerung, Ethikkosten, Patente und Rivalenstrategien.",
      items: [
        {
          heading: "Historische Einflüsse",
          body: "Kommunikationsgeschwindigkeit, Ethikregeln, Patente und historische Irrtümer prägen moderne Karrieren.",
          effects: [
            "Rivalen reagieren unterschiedlich: Folger, Replikator und Ausweicher.",
            "Delegierte Labore wachsen nur bei 156 Wochen Cash-Reichweite.",
          ],
        },
      ],
    },
    {
      id: "quick",
      title: "10. Kurzreferenz: Was passiert, wenn…",
      summary: "Schnelle Antworten für häufige Spielsituationen.",
      items: [
        {
          heading: "Häufige Situationen",
          body: "Kompakte Übersicht für schnelle Entscheidungen.",
          effects: [
            "Unklare Evidenz eingereicht → Kein Ruf, nur 0.35× Tantieme im modernen Modus.",
            "Nur ein Gerät genutzt → +0.09 Revisionsrisiko, Stufe 2 lehnt ab.",
            "Gerät defekt → Projekt pausiert, Kosten laufen weiter.",
            "Geld unter null → Karriereende.",
            "Zu hohe Barreserven → Ein Fünftel über dem Schwellenwert wird jährlich abgeschöpft.",
            "Tasten: Leertaste (Pause/Start), Enter (Bestätigen), Esc (Schließen).",
          ],
        },
      ],
    },
  ],
};
