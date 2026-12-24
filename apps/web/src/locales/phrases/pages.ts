import type { Lang } from "../../i18n";

const CODES = ["de", "fr", "es", "nl", "it"] as const;

/**
 * Phrases of the sectioned pages (career, knowledge, prizes, grants, proposals).
 * One row per phrase: the English side of `pick("TR|EN")`, then de, fr, es, nl, it.
 */
const ROWS: [string, string, string, string, string, string][] = [
  // Funding call and late news
  ["The terms of the funding call are waiting.", "Die Bedingungen der Ausschreibung sind noch offen.", "Les conditions de l'appel à projets restent à remplir.", "Faltan por cumplir las condiciones de la convocatoria.", "De voorwaarden van de subsidieronde staan nog open.", "Restano da soddisfare le condizioni del bando."],
  ["weeks late", "Wochen verspätet", "semaines de retard", "semanas de retraso", "weken te laat", "settimane di ritardo"],
  // Lists
  ["Show more · {n} left", "Mehr anzeigen · noch {n}", "Afficher plus · {n} restants", "Mostrar más · quedan {n}", "Meer tonen · nog {n}", "Mostra altri · {n} rimasti"],
  ["Shorten the list", "Liste kürzen", "Réduire la liste", "Acortar la lista", "Lijst inkorten", "Accorcia l'elenco"],
  ["Decade", "Jahrzehnt", "Décennie", "Década", "Decennium", "Decennio"],
  ["All years", "Alle Jahre", "Toutes les années", "Todos los años", "Alle jaren", "Tutti gli anni"],
  ["Find a question", "Thema suchen", "Chercher un sujet", "Buscar un tema", "Onderwerp zoeken", "Cerca un tema"],
  ["No question matches these filters.", "Kein Thema passt zu diesen Filtern.", "Aucun sujet ne correspond à ces filtres.", "Ningún tema coincide con estos filtros.", "Geen onderwerp past bij deze filters.", "Nessun tema corrisponde a questi filtri."],
  ["Approved", "Bewilligt", "Acceptée", "Aprobada", "Toegekend", "Approvata"],
  ["Declined", "Abgelehnt", "Refusée", "Rechazada", "Afgewezen", "Respinta"],
  ["Other projects", "Weitere Projekte", "Autres projets", "Otros proyectos", "Andere projecten", "Altri progetti"],
  ["{n} prizes · your institute won {k}", "{n} Preise · {k} für Ihr Institut", "{n} prix · {k} pour votre institut", "{n} premios · {k} para su instituto", "{n} prijzen · {k} voor uw instituut", "{n} premi · {k} al vostro istituto"],
  // Knowledge
  ["All questions", "Alle Themen", "Tous les sujets", "Todos los temas", "Alle onderwerpen", "Tutti i temi"],
  ["Our questions", "Unsere Themen", "Nos sujets", "Nuestros temas", "Onze onderwerpen", "I nostri temi"],
  ["Conflicting", "Widersprüchlich", "Contradictoires", "Contradictorios", "Tegenstrijdig", "Contrastanti"],
  ["{n} questions · latest change first", "{n} Themen · letzte Änderung zuerst", "{n} sujets · dernier changement en premier", "{n} temas · el último cambio primero", "{n} onderwerpen · laatste wijziging eerst", "{n} temi · prima l'ultima modifica"],
  ["Institutes published conflicting results; an independent replication could settle it.", "Institute haben widersprüchliche Ergebnisse veröffentlicht; eine unabhängige Wiederholung könnte die Frage klären.", "Des instituts ont publié des résultats contradictoires ; une réplication indépendante pourrait trancher.", "Varios institutos publicaron resultados contradictorios; una réplica independiente podría resolverlo.", "Instituten publiceerden tegenstrijdige resultaten; een onafhankelijke herhaling kan uitsluitsel geven.", "Gli istituti hanno pubblicato risultati contrastanti; una replica indipendente potrebbe chiarire la questione."],
  ["Most later independent results contradict the first finding.", "Die meisten späteren unabhängigen Ergebnisse widersprechen dem ersten Befund.", "La plupart des résultats indépendants ultérieurs contredisent la première découverte.", "La mayoría de los resultados independientes posteriores contradicen el primer hallazgo.", "De meeste latere onafhankelijke resultaten spreken de eerste bevinding tegen.", "La maggior parte dei risultati indipendenti successivi contraddice la prima scoperta."],
  ["Published results do not support the hypothesis.", "Die veröffentlichten Ergebnisse stützen die Hypothese nicht.", "Les résultats publiés n'appuient pas l'hypothèse.", "Los resultados publicados no respaldan la hipótesis.", "De gepubliceerde resultaten ondersteunen de hypothese niet.", "I risultati pubblicati non sostengono l'ipotesi."],
  // Career
  ["At a glance", "Auf einen Blick", "En bref", "De un vistazo", "In één oogopslag", "In sintesi"],
  ["Correspondence", "Briefwechsel", "Correspondance", "Correspondencia", "Briefwisseling", "Corrispondenza"],
  ["Institute and direction", "Institut und Ausrichtung", "Institut et orientation", "Instituto y rumbo", "Instituut en koers", "Istituto e indirizzo"],
  ["Record and history", "Bilanz und Geschichte", "Bilan et histoire", "Balance e historia", "Balans en geschiedenis", "Bilancio e storia"],
  ["Waiting for your answer", "Wartet auf Ihre Antwort", "En attente de votre réponse", "A la espera de su respuesta", "Wacht op uw antwoord", "In attesa della vostra risposta"],
  ["New scientific title proposal", "Neuer Vorschlag für einen wissenschaftlichen Titel", "Nouvelle proposition de titre scientifique", "Nueva propuesta de título científico", "Nieuw voorstel voor een wetenschappelijke titel", "Nuova proposta di titolo scientifico"],
  ["All waiting letters", "Alle offenen Briefe", "Toutes les lettres en attente", "Todas las cartas pendientes", "Alle openstaande brieven", "Tutte le lettere in attesa"],
  ["Latest events", "Letzte Ereignisse", "Derniers événements", "Últimos acontecimientos", "Laatste gebeurtenissen", "Ultimi eventi"],
  ["Full history", "Gesamte Geschichte", "Toute l'histoire", "Historia completa", "Volledige geschiedenis", "Storia completa"],
  ["Kind of event", "Art des Ereignisses", "Type d'événement", "Tipo de acontecimiento", "Soort gebeurtenis", "Tipo di evento"],
  ["All events", "Alle Ereignisse", "Tous les événements", "Todos los acontecimientos", "Alle gebeurtenissen", "Tutti gli eventi"],
  ["{n} events · newest first", "{n} Ereignisse · neueste zuerst", "{n} événements · les plus récents d'abord", "{n} acontecimientos · los más recientes primero", "{n} gebeurtenissen · nieuwste eerst", "{n} eventi · prima i più recenti"],
  // Correspondence
  ["Scientific correspondence · Conflicting findings", "Wissenschaftlicher Briefwechsel · Widersprüchliche Befunde", "Correspondance scientifique · Résultats contradictoires", "Correspondencia científica · Hallazgos contradictorios", "Wetenschappelijke briefwisseling · Tegenstrijdige bevindingen", "Corrispondenza scientifica · Risultati contrastanti"],
  ["Studies where an independent institute reported a different result on the same question. Responses are accepted through the end of the deadline day.", "Studien, bei denen ein unabhängiges Institut zum selben Thema ein anderes Ergebnis gemeldet hat. Antworten sind bis zum Ende des letzten Tages möglich.", "Études pour lesquelles un institut indépendant a annoncé un résultat différent sur le même sujet. Les réponses sont acceptées jusqu'à la fin du dernier jour.", "Estudios en los que un instituto independiente comunicó un resultado distinto sobre el mismo tema. Se aceptan respuestas hasta el final del último día.", "Studies waarbij een onafhankelijk instituut een ander resultaat over hetzelfde onderwerp meldde. Antwoorden kan tot het einde van de laatste dag.", "Studi in cui un istituto indipendente ha riportato un risultato diverso sullo stesso tema. Si può rispondere fino alla fine dell'ultimo giorno."],
  ["No letter is waiting for an answer now.", "Derzeit wartet kein Brief auf Antwort.", "Aucune lettre n'attend de réponse pour le moment.", "Ahora ninguna carta espera respuesta.", "Er wacht nu geen brief op antwoord.", "Al momento nessuna lettera attende risposta."],
  ["Past letters", "Frühere Briefe", "Lettres passées", "Cartas anteriores", "Eerdere brieven", "Lettere passate"],
  ["All results", "Alle Ergebnisse", "Tous les résultats", "Todos los resultados", "Alle resultaten", "Tutti i risultati"],
  ["Deadline passed", "Frist abgelaufen", "Délai dépassé", "Plazo vencido", "Termijn verstreken", "Termine scaduto"],
  ["Deadline (inclusive)", "Letzter Antworttag (einschließlich)", "Dernier jour de réponse (inclus)", "Último día de respuesta (incluido)", "Laatste antwoorddag (inbegrepen)", "Ultimo giorno per rispondere (incluso)"],
  ["Share existing data", "Vorhandene Daten teilen", "Partager les données existantes", "Compartir los datos existentes", "Bestaande gegevens delen", "Condividi i dati esistenti"],
  ["Shared measurements do not create a new independent error group.", "Geteilte Messungen bilden keine neue unabhängige Fehlergruppe.", "Des mesures partagées ne créent pas de nouveau groupe d'erreur indépendant.", "Las mediciones compartidas no crean un nuevo grupo de error independiente.", "Gedeelde metingen vormen geen nieuwe onafhankelijke foutgroep.", "Le misure condivise non creano un nuovo gruppo di errore indipendente."],
  ["Propose joint study", "Gemeinsame Studie vorschlagen", "Proposer une étude commune", "Proponer un estudio conjunto", "Gezamenlijke studie voorstellen", "Proponi uno studio congiunto"],
  ["No joint success is recorded before the counterpart accepts.", "Ein gemeinsamer Erfolg wird erst verbucht, wenn die Gegenseite zustimmt.", "Aucun succès commun n'est enregistré avant l'accord de l'autre partie.", "No se registra ningún éxito conjunto hasta que la otra parte acepte.", "Er wordt geen gezamenlijk succes genoteerd voordat de andere partij instemt.", "Nessun successo congiunto viene registrato prima che l'altra parte accetti."],
  ["Re-examine with own team", "Mit eigenem Team erneut prüfen", "Réexaminer avec votre équipe", "Reexaminar con su equipo", "Met eigen team opnieuw onderzoeken", "Riesamina con la vostra squadra"],
  ["The same error source may persist unless a new independent error group is added.", "Dieselbe Fehlerquelle kann bestehen bleiben, solange keine neue unabhängige Fehlergruppe hinzukommt.", "La même source d'erreur peut subsister sans nouveau groupe d'erreur indépendant.", "La misma fuente de error puede persistir si no se añade un nuevo grupo de error independiente.", "Dezelfde foutbron kan blijven bestaan zolang er geen nieuwe onafhankelijke foutgroep bijkomt.", "La stessa fonte di errore può persistere senza un nuovo gruppo di errore indipendente."],
  ["Defer response", "Vorerst nicht antworten", "Ne pas répondre pour l'instant", "No responder por ahora", "Voorlopig niet antwoorden", "Non rispondere per ora"],
  ["Produces no automatic scientific fault or reputation loss.", "Führt nicht automatisch zu einem wissenschaftlichen Fehler oder Ansehensverlust.", "N'entraîne automatiquement ni faute scientifique ni perte de réputation.", "No produce automáticamente una falta científica ni pérdida de reputación.", "Leidt niet automatisch tot een wetenschappelijke fout of reputatieverlies.", "Non comporta automaticamente errori scientifici o perdita di reputazione."],
  ["Awaiting response", "Wartet auf Antwort", "En attente de réponse", "Pendiente de respuesta", "Wacht op antwoord", "In attesa di risposta"],
  ["Resolved", "Geklärt", "Résolu", "Resuelto", "Opgelost", "Risolto"],
  ["Dispute continues", "Streit dauert an", "Le désaccord persiste", "La disputa continúa", "Geschil duurt voort", "La disputa continua"],
  ["Insufficient evidence", "Belege reichen nicht aus", "Preuves insuffisantes", "Pruebas insuficientes", "Onvoldoende bewijs", "Prove insufficienti"],
  ["Two studies", "Zwei Studien", "Deux études", "Dos estudios", "Twee studies", "Due studi"],
  ["error groups", "Fehlergruppen", "groupes d'erreur", "grupos de error", "foutgroepen", "gruppi di errore"],
  ["Opened", "Eröffnet", "Ouverture", "Apertura", "Geopend", "Apertura"],
  ["Recorded decision", "Festgehaltene Entscheidung", "Décision enregistrée", "Decisión registrada", "Vastgelegd besluit", "Decisione registrata"],
];

export const pagesPhrases: Partial<Record<Lang, Record<string, string>>> = Object.fromEntries(
  CODES.map((code, k) => [code, Object.fromEntries(ROWS.map((row) => [row[0], row[k + 1]]))]),
);
