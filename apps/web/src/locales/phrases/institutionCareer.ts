import type { Lang } from "../../i18n";

const CODES = ["de", "fr", "es", "nl", "it"] as const;

/**
 * Phrases for K0–K6 institutional management, B0–B8 22-discipline scientific
 * career map, scientific identity, maintenance controls, Campaign, AnnualReport,
 * and common ledger/method labels.
 *
 * One row per phrase: the English side of `pick("TR|EN")`, then de, fr, es, nl, it.
 */
const ROWS: [string, string, string, string, string, string][] = [
  // ---------- InstitutionPanel.tsx (K1–K5) ----------
  ["Hiring", "Einstellung", "Recrutement", "Contratación", "Werving", "Assunzione"],
  ["Replacement hiring", "Nachbesetzung", "Remplacement", "Contratación de reemplazo", "Vervanging", "Sostituzione"],
  ["Campus expansion", "Campusausbau", "Extension du campus", "Ampliación del campus", "Campusuitbreiding", "Ampliamento del campus"],
  ["Room conversion", "Raumumbau", "Reconversion de salle", "Conversión de sala", "Ruimteombouw", "Conversione di sala"],
  ["Device modernization", "Gerätemodernisierung", "Modernisation d'appareil", "Modernización de equipo", "Apparaatmodernisering", "Ammodernamento strumenti"],
  ["Device sale", "Geräteverkauf", "Vente d'appareil", "Venta de equipo", "Apparaatverkoop", "Vendita strumento"],
  ["Special wing", "Spezialtrakt", "Aile spécialisée", "Ala especializada", "Speciale vleugel", "Ala speciale"],
  ["Permission disabled", "Berechtigung deaktiviert", "Autorisation désactivée", "Permiso desactivado", "Toestemming uitgeschakeld", "Autorizzazione disattivata"],
  ["Advisory-only mode", "Nur Beratungsmodus", "Mode conseil uniquement", "Solo modo asesor", "Alleen adviesmodus", "Solo modalità consultiva"],
  ["Insufficient cash", "Nicht genug Barmittel", "Trésorerie insuffisante", "Efectivo insuficiente", "Onvoldoende kasgeld", "Liquidità insufficiente"],
  ["Reserve protected", "Rücklage geschützt", "Réserve protégée", "Reserva protegida", "Reserve beschermd", "Riserva protetta"],
  ["Cash runway protected", "Liquiditätsreichweite geschützt", "Autonomie financière protégée", "Margen de caja protegido", "Kasreserve beschermd", "Autonomia di cassa protetta"],
  ["Strategy limit", "Strategiegrenze", "Limite de stratégie", "Límite de estrategia", "Strategielimiet", "Limite di strategia"],
  ["No eligible candidate", "Kein geeigneter Kandidat", "Aucun candidat éligible", "Sin candidato adecuado", "Geen geschikte kandidaat", "Nessun candidato idoneo"],
  ["No vacant post", "Keine freie Stelle", "Aucun poste vacant", "Sin puesto vacante", "Geen vacature", "Nessun posto vacante"],
  ["Role closed", "Stelle geschlossen", "Poste fermé", "Puesto cerrado", "Functie gesloten", "Posizione chiusa"],
  ["Successor present", "Nachfolger vorhanden", "Successeur présent", "Sucesor disponible", "Opvolger aanwezig", "Successore presente"],
  ["Device incompatible", "Gerät nicht kompatibel", "Appareil incompatible", "Equipo incompatible", "Apparaat onverenigbaar", "Strumento incompatibile"],
  ["Device not needed", "Gerät nicht benötigt", "Appareil non nécessaire", "Equipo innecesario", "Apparaat niet nodig", "Strumento non necessario"],
  ["Last working device", "Letztes funktionsfähiges Gerät", "Dernier appareil fonctionnel", "Último equipo operativo", "Laatste werkende apparaat", "Ultimo strumento funzionante"],
  ["No floor space", "Kein Platz im Labor", "Plus d'espace disponible", "Sin espacio disponible", "Geen vloerruimte", "Nessuno spazio disponibile"],
  ["Cooldown active", "Wartezeit aktiv", "Délai d'attente actif", "Tiempo de espera activo", "Wachttijd actief", "Periodo di attesa attivo"],
  ["Scientific requirement unmet", "Wissenschaftliche Voraussetzung fehlt", "Condition scientifique non remplie", "Requisito científico pendiente", "Wetenschappelijke voorwaarde ontbreekt", "Requisito scientifico non soddisfatto"],
  ["Construction in progress", "Bauarbeiten laufen", "Travaux en cours", "Obras en curso", "Bouw in uitvoering", "Lavori in corso"],
  ["Staff busy", "Personal ausgelastet", "Personnel occupé", "Personal ocupado", "Personeel bezet", "Personale occupato"],
  ["Group budget cap exceeded", "Gruppenbudgetgrenze überschritten", "Plafond budgétaire du groupe dépassé", "Límite presupuestario del grupo superado", "Groepsbudgetlimiet overschreden", "Limite di budget del gruppo superato"],
  ["Locked by player", "Vom Spieler gesperrt", "Verrouillé par le joueur", "Bloqueado por el jugador", "Vergrendeld door speler", "Bloccato dal giocatore"],
  ["Device in queue", "Gerät in Warteschlange", "Appareil en file d'attente", "Equipo en cola", "Apparaat in wachtrij", "Strumento in coda"],
  ["Already active", "Bereits aktiv", "Déjà actif", "Ya activo", "Al actief", "Già attivo"],
  ["Replacement", "Nachbesetzung", "Remplacement", "Reemplazo", "Vervanging", "Sostituzione"],
  ["Training", "Fortbildung", "Formation", "Formación", "Opleiding", "Formazione"],
  ["Device purchase", "Gerätekauf", "Achat d'appareil", "Compra de equipo", "Apparaataankoop", "Acquisto strumento"],
  ["Retrofit", "Modernisierung", "Modernisation", "Modernización", "Modernisering", "Ammodernamento"],
  ["Campus", "Campus", "Campus", "Campus", "Campus", "Campus"],
  ["Room assignment", "Raumzuweisung", "Affectation de salle", "Asignación de sala", "Ruimtetoewijzing", "Assegnazione sala"],
  ["Group project", "Gruppenprojekt", "Projet de groupe", "Proyecto de grupo", "Groepsproject", "Progetto di gruppo"],
  ["Research group", "Forschungsgruppe", "Groupe de recherche", "Grupo de investigación", "Onderzoeksgroep", "Gruppo di ricerca"],
  ["Institutional governance and decision rationale", "Institutsleitung und Entscheidungsgründe", "Gouvernance institutionnelle et motifs des décisions", "Gobernanza institucional y motivos de decisión", "Instituutsbestuur en besluitmotivering", "Governo dell'istituto e motivazioni delle decisioni"],
  ["Lab rooms", "Laborräume", "Salles de laboratoire", "Salas de laboratorio", "Laboratoriumruimtes", "Sale di laboratorio"],
  ["Concurrent project limit", "Grenze gleichzeitiger Projekte", "Limite de projets simultanés", "Límite de proyectos simultáneos", "Limiet gelijktijdige projecten", "Limite di progetti simultanei"],
  ["Approved / Deferred", "Genehmigt / Zurückgestellt", "Approuvées / Reportées", "Aprobadas / Aplazadas", "Goedgekeurd / Uitgesteld", "Approvate / Rinviate"],
  ["Why was it not taken?", "Warum wurde dies nicht umgesetzt?", "Pourquoi cela n'a-t-il pas été fait ?", "¿Por qué no se realizó?", "Waarom is dit niet uitgevoerd?", "Perché non è stato fatto?"],
  ["Why was it not taken? · Latest decision", "Warum nicht umgesetzt? · Letzte Entscheidung", "Pourquoi non réalisé ? · Dernière décision", "¿Por qué no se realizó? · Última decisión", "Waarom niet uitgevoerd? · Laatste besluit", "Perché non eseguito? · Ultima decisione"],
  ["Upfront cost", "Sofortkosten", "Coût initial", "Coste inicial", "Aanvangskosten", "Costo iniziale"],
  ["Protected reserve", "Geschützte Rücklage", "Réserve protégée", "Reserva protegida", "Beschermde reserve", "Riserva protetta"],
  ["Next review", "Nächste Prüfung", "Prochain examen", "Próxima revisión", "Volgende beoordeling", "Prossima revisione"],
  ["No automated management decision has been rejected or deferred yet.", "Bisher wurde keine automatische Verwaltungsentscheidung abgelehnt oder zurückgestellt.", "Aucune décision de gestion automatique n'a encore été refusée ou reportée.", "Todavía no se ha rechazado ni aplazado ninguna decisión automática de gestión.", "Er is nog geen automatisch bestuursbesluit afgewezen of uitgesteld.", "Nessuna decisione automatica di gestione è stata ancora respinta o rinviata."],
  ["Institutional permissions", "Institutsberechtigungen", "Autorisations de l'institut", "Permisos institucionales", "Instituutsbevoegdheden", "Autorizzazioni dell'istituto"],
  ["Laboratory rooms and discipline allocation", "Laborräume und Fachgebietszuordnung", "Salles de laboratoire et répartition des disciplines", "Salas de laboratorio y asignación de disciplinas", "Laboratoriumruimtes en vakgebiedindeling", "Sale di laboratorio e assegnazione delle discipline"],
  ["Room", "Raum", "Salle", "Sala", "Ruimte", "Sala"],
  ["General laboratory", "Allgemeines Labor", "Laboratoire général", "Laboratorio general", "Algemeen laboratorium", "Laboratorio generale"],
  ["Converting", "Im Umbau", "En reconversion", "En conversión", "In ombouw", "In conversione"],
  ["Room discipline", "Raumfachgebiet", "Discipline de la salle", "Disciplina de la sala", "Ruimtevakgebied", "Disciplina della sala"],
  ["General", "Allgemein", "Général", "General", "Algemeen", "Generale"],
  ["Staff vacancies", "Offene Stellen", "Postes vacants", "Vacantes de personal", "Vacatures", "Posti vacanti"],
  ["open", "offen", "ouverts", "abiertas", "open", "aperti"],
  ["Post", "Stelle", "Poste", "Puesto", "Functie", "Posizione"],
  ["Closed", "Geschlossen", "Fermé", "Cerrado", "Gesloten", "Chiuso"],
  ["Open · Review", "Offen · Prüfung", "Ouvert · Examen", "Abierto · Revisión", "Open · Beoordeling", "Aperto · Revisione"],
  ["Reopen", "Wieder öffnen", "Rouvrir", "Reabrir", "Heropenen", "Riapri"],
  ["Recent management decisions", "Letzte Verwaltungsentscheidungen", "Décisions de gestion récentes", "Decisiones de gestión recientes", "Recente bestuursbesluiten", "Decisioni di gestione recenti"],

  // ---------- CareerMapPanel.tsx (B1–B3, B5, B7) ----------
  ["Scientific career map, identity and maintenance", "Wissenschaftliche Karriere-Karte, Identität und Wartung", "Carte de carrière scientifique, identité et maintenance", "Mapa de carrera científica, identidad y mantenimiento", "Wetenschappelijke carrièrekaart, identiteit en onderhoud", "Mappa della carriera scientifica, identità e manutenzione"],
  ["Institutional scientific identity", "Wissenschaftliche Institutsidentität", "Identité scientifique de l'institut", "Identidad científica del instituto", "Wetenschappelijke instituutsidentiteit", "Identità scientifica dell'istituto"],
  ["Scientific identity", "Wissenschaftliche Identität", "Identité scientifique", "Identidad científica", "Wetenschappelijke identiteit", "Identità scientifica"],
  ["Founding identity", "Gründungsidentität", "Identité fondatrice", "Identidad fundacional", "Oprichtingsidentiteit", "Identità fondativa"],
  ["New scientific title proposal ({y}):", "Neuer Vorschlag für den wissenschaftlichen Titel ({y}):", "Nouvelle proposition de titre scientifique ({y}) :", "Nueva propuesta de título científico ({y}):", "Nieuw voorstel voor wetenschappelijke titel ({y}):", "Nuova proposta di titolo scientifico ({y}):"],
  ["Your custom institute name is never changed without consent; acceptance or refusal is stored in identity history.", "Ihr eigener Institutsname wird niemals ohne Zustimmung geändert; Annahme oder Ablehnung wird in der Identitätsgeschichte gespeichert.", "Le nom personnalisé de votre institut n'est jamais modifié sans votre accord ; l'acceptation ou le refus est consigné dans l'historique d'identité.", "El nombre personalizado de su instituto nunca se cambia sin consentimiento; la aceptación o rechazo queda en el historial de identidad.", "Uw eigen instituutsnaam wordt nooit zonder toestemming gewijzigd; aanvaarding of afwijzing wordt opgeslagen in de identiteitsgeschiedenis.", "Il nome personalizzato dell'istituto non viene mai cambiato senza consenso; l'accettazione o il rifiuto resta nello storico dell'identità."],
  ["Accept title", "Titel annehmen", "Accepter le titre", "Aceptar título", "Titel aanvaarden", "Accetta titolo"],
  ["Keep current name", "Aktuellen Namen behalten", "Conserver le nom actuel", "Mantener el nombre actual", "Huidige naam behouden", "Mantieni il nome attuale"],
  ["Identity history", "Identitätsgeschichte", "Historique d'identité", "Historial de identidad", "Identiteitsgeschiedenis", "Storico dell'identità"],
  ["Accepted", "Angenommen", "Accepté", "Aceptado", "Aanvaard", "Accettato"],
  ["Proposed", "Vorgeschlagen", "Proposé", "Propuesto", "Voorgesteld", "Proposto"],
  ["22-discipline career map", "Karrierekarte der 22 Fachgebiete", "Carte de carrière des 22 disciplines", "Mapa de carrera de 22 disciplinas", "Carrièrekaart van 22 vakgebieden", "Mappa di carriera delle 22 discipline"],
  ["22-discipline career map and transition guide", "Karrierekarte der 22 Fachgebiete und Übergangsleitfaden", "Carte de carrière des 22 disciplines et guide de transition", "Mapa de carrera de 22 disciplinas y guía de transición", "Carrièrekaart van 22 vakgebieden en overgangsgids", "Mappa delle 22 discipline e guida alla transizione"],
  ["Target intent", "Zielabsicht", "Intention cible", "Intención objetivo", "Doelintentie", "Obiettivo previsto"],
  ["Clear target intent", "Zielabsicht löschen", "Effacer l'intention cible", "Borrar intención objetivo", "Doelintentie wissen", "Cancella obiettivo"],
  ["Save as target discipline intent", "Als Zielfachgebiet vormerken", "Enregistrer comme discipline cible", "Guardar como disciplina objetivo", "Opslaan als doelvakgebied", "Salva come disciplina obiettivo"],
  ["Direct transition", "Direkter Übergang", "Transition directe", "Transición directa", "Directe overgang", "Transizione diretta"],
  ["Via intermediate", "Über Zwischenfach", "Via discipline intermédiaire", "Vía disciplina intermedia", "Via tussenvakgebied", "Tramite disciplina intermedia"],
  ["Carried exp", "Übertragene Erfahrung", "Expérience acquise", "Experiencia transferida", "Meegenomen ervaring", "Esperienza trasferita"],
  ["Investment", "Investition", "Investissement", "Inversión", "Investering", "Investimento"],
  ["First reading year", "Erstes Messjahr", "Année de première mesure", "Primer año de medición", "Eerste meetjaar", "Primo anno di misura"],
  ["Specialist", "Fachkraft", "Spécialiste", "Especialista", "Specialist", "Specialista"],
  ["Waiting for specialist", "Wartet auf Fachkraft", "En attente d'un spécialiste", "Esperando especialista", "Wacht op specialist", "In attesa di specialista"],
  ["First topic", "Erstes Thema", "Premier sujet", "Primer tema", "Eerste onderwerp", "Primo tema"],
  ["Blocker", "Hindernis", "Blocage", "Bloqueo", "Blokkade", "Blocco"],
  ["Related subspecialty clusters", "Zugehörige Spezialisierungsfelder", "Domaines de spécialité associés", "Áreas de subespecialidad asociadas", "Verwante specialisatieclusters", "Aree di subspecialità correlate"],
  ["Trailing 52-week effort and expansion candidates", "Forschungsaufwand der letzten 52 Wochen und Expansionskandidaten", "Effort des 52 dernières semaines et disciplines candidates", "Esfuerzo de las últimas 52 semanas y candidatos de expansión", "Inzet afgelopen 52 weken en uitbreidingskandidaten", "Impegno delle ultime 52 settimane e candidati di espansione"],
  ["researcher-wk", "Forscher-Wo.", "sem.-chercheur", "sem.-investigador", "onderzoeker-wk", "sett.-ricercatore"],
  ["No researcher-weeks recorded in the trailing 52 weeks.", "In den letzten 52 Wochen wurden keine Forscherwochen verzeichnet.", "Aucune semaine-chercheur enregistrée au cours des 52 dernières semaines.", "No se han registrado semanas-investigador en las últimas 52 semanas.", "Geen onderzoeker-weken geregistreerd in de afgelopen 52 weken.", "Nessuna settimana-ricercatore registrata nelle ultime 52 settimane."],
  ["Waiting target disciplines", "Wartende Zielfachgebiete", "Disciplines cibles en attente", "Disciplinas objetivo en espera", "Wachtende doelvakgebieden", "Discipline obiettivo in attesa"],
  ["Auto-expansion candidates", "Kandidaten für automatische Erweiterung", "Candidats à l'extension automatique", "Candidatos de expansión automática", "Kandidaten voor automatische uitbreiding", "Candidati all'espansione automatica"],
  ["topics", "Themen", "sujets", "temas", "onderwerpen", "temi"],
  ["Maintenance load and routine repair controls", "Wartungslast und Routine-Reparatureinstellungen", "Charge de maintenance et réparations de routine", "Carga de mantenimiento y controles de reparación rutinaria", "Onderhoudslast en instellingen voor routinereparaties", "Carico di manutenzione e controlli di riparazione ordinaria"],
  ["breakdowns", "Ausfälle", "pannes", "averías", "storingen", "guasti"],
  ["Maintenance options", "Wartungsoptionen", "Options de maintenance", "Opciones de mantenimiento", "Onderhoudsopties", "Opzioni di manutenzione"],
  ["Permitted auto minor repair", "Automatische Kleinreparatur erlauben", "Autoriser les petites réparations automatiques", "Permitir reparaciones menores automáticas", "Automatische kleine reparaties toestaan", "Consenti piccole riparazioni automatiche"],
  ["Coalesce repeated notices", "Wiederholte Meldungen bündeln", "Regrouper les avis répétés", "Agrupar avisos repetidos", "Herhaalde meldingen bundelen", "Raggruppa avvisi ripetuti"],
  ["Preventive maintenance", "Vorbeugende Wartung", "Maintenance préventive", "Mantenimiento preventivo", "Preventief onderhoud", "Manutenzione preventiva"],
  ["Unique breakdowns", "Einzelne Ausfälle", "Pannes uniques", "Averías únicas", "Unieke storingen", "Guasti unici"],
  ["Active device-wk", "Aktive Geräte-Wo.", "Sem.-appareil actives", "Sem.-equipo activas", "Actieve apparaat-wk", "Sett.-strumento attive"],
  ["Lost exp-wk", "Verlorene Versuchs-Wo.", "Sem. d'essai perdues", "Sem. de ensayo perdidas", "Verloren proef-wk", "Sett. di esperimento perse"],
  ["Auto repairs", "Auto-Reparaturen", "Réparations auto", "Reparaciones auto", "Auto-reparaties", "Riparazioni auto"],
  ["Coalesced notices", "Gebündelte Meldungen", "Avis regroupés", "Avisos agrupados", "Gebundelde meldingen", "Avvisi raggruppati"],

  // ---------- Campaign.tsx (B2, B3, Groups & Focus) ----------
  ["Multi-field research share plan (total 100 shares)", "Forschungsanteilsplan für mehrere Fachgebiete (gesamt 100 Anteile)", "Plan de répartition multidisciplinaire (total 100 parts)", "Plan de reparto multidisciplinar (total 100 partes)", "Onderzoeksverdeling over meerdere vakgebieden (totaal 100 delen)", "Piano di ripartizione multidisciplinare (totale 100 quote)"],
  ["Allow automatic scientific expansion in free management", "Automatische wissenschaftliche Erweiterung im freien Betrieb erlauben", "Autoriser l'extension scientifique automatique en gestion libre", "Permitir expansión científica automática en gestión libre", "Automatische wetenschappelijke uitbreiding bij vrij beheer toestaan", "Consenti l'espansione scientifica automatica in gestione libera"],
  ["Plan discipline", "Plan-Fachgebiet", "Discipline du plan", "Disciplina del plan", "Planvakgebied", "Disciplina del piano"],
  ["Add discipline", "Fachgebiet hinzufügen", "Ajouter une discipline", "Añadir disciplina", "Vakgebied toevoegen", "Aggiungi disciplina"],
  ["Hold capacity when target is blocked", "Kapazität zurückhalten, wenn Ziel blockiert ist", "Retenir la capacité si la cible est bloquée", "Retener capacidad cuando el objetivo esté bloqueado", "Capaciteit vasthouden bij geblokkeerd doel", "Trattieni la capacità quando l'obiettivo è bloccato"],
  ["Invalid share plan: duplicate fields, non-positive shares, or totals other than 100 are rejected.", "Ungültiger Anteilsplan: doppelte Fachgebiete, nicht-positive Anteile oder Summen ungleich 100 werden abgelehnt.", "Plan de répartition invalide : les doublons, parts non positives ou totaux différents de 100 sont refusés.", "Plan de reparto no válido: se rechazan disciplinas repetidas, cuotas no positivas o totales distintos de 100.", "Ongeldig verdeelplan: dubbele vakgebieden, niet-positieve delen of totalen anders dan 100 worden afgewezen.", "Piano non valido: discipline duplicate, quote non positive o totali diversi da 100 vengono respinti."],
  ["Group policy · Advisory only", "Gruppenpolitik · Nur Beratung", "Politique de groupe · Conseil uniquement", "Política de grupo · Solo asesoramiento", "Groepsbeleid · Alleen advies", "Politica di gruppo · Solo consultiva"],
  ["Does not alter world", "Verändert die Welt nicht", "Ne modifie pas le monde", "No altera el mundo", "Verandert de wereld niet", "Non altera il mondo"],
  ["Group lead", "Gruppenleitung", "Responsable", "Responsable de grupo", "Groepsleider", "Capogruppo"],
  ["Policy", "Politik", "Politique", "Política", "Beleid", "Politica"],
  ["Fast publication", "Schnelle Veröffentlichung", "Publication rapide", "Publicación rápida", "Snelle publicatie", "Pubblicazione rapida"],
  ["Pioneer discovery", "Pionierentdeckung", "Découverte pionnière", "Descubrimiento pionero", "Pioniersontdekking", "Scoperta pionieristica"],
  ["Theoretical work", "Theoretische Arbeit", "Travail théorique", "Trabajo teórico", "Theoretisch werk", "Lavoro teorico"],
  ["Applied research", "Angewandte Forschung", "Recherche appliquée", "Investigación aplicada", "Toegepast onderzoek", "Ricerca applicata"],
  ["Austerity", "Sparsamkeit", "Austérité", "Austeridad", "Zuinigheid", "Austerità"],
  ["No eligible project", "Kein geeignetes Projekt", "Aucun projet éligible", "Sin proyecto elegible", "Geen geschikt project", "Nessun progetto idoneo"],
  ["Blocking constraint", "Blockierende Einschränkung", "Contrainte bloquante", "Restricción bloqueante", "Blokkerende beperking", "Vincolo bloccante"],
  ["Ruled out", "Ausgeschlossen", "Écarté", "Descartado", "Uitgesloten", "Escluso"],
  ["Single-field focus", "Fokus auf ein Fachgebiet", "Focus sur une discipline", "Enfoque en una sola disciplina", "Focus op één vakgebied", "Focus su una sola disciplina"],
  ["Working in nearby fields", "Arbeit in verwandten Fachgebieten", "Travail dans des disciplines proches", "Trabajando en campos cercanos", "Werkzaam in verwante vakgebieden", "Lavoro in discipline vicine"],
  ["Spread over related fields", "Auf verwandte Fachgebiete verteilt", "Réparti sur des disciplines liées", "Repartido en campos relacionados", "Verspreid over verwante vakgebieden", "Distribuito su discipline correlate"],
  ["Scattered over distant fields", "Auf entfernte Fachgebiete verstreut", "Dispersé sur des disciplines éloignées", "Disperso en campos distantes", "Verspreid over ver uiteenliggende vakgebieden", "Disperso su discipline distanti"],

  // ---------- AnnualReport.tsx ----------
  ["Reconciles the selected calendar year's scientific developments, institutional events and realized cash flows on one page.", "Führt die wissenschaftlichen Entwicklungen, Institutsereignisse und tatsächlichen Geldflüsse des gewählten Kalenderjahres auf einer Seite zusammen.", "Réunit sur une seule page les avancées scientifiques, les événements institutionnels et les flux de trésorerie réalisés de l'année choisie.", "Concilia en una sola página los avances científicos, eventos institucionales y flujos de caja reales del año seleccionado.", "Brengt de wetenschappelijke ontwikkelingen, instituutsgebeurtenissen en werkelijke kasstromen van het gekozen kalenderjaar op één pagina samen.", "Riconcilia in un'unica pagina gli sviluppi scientifici, gli eventi dell'istituto e i flussi di cassa effettivi dell'anno selezionato."],
  ["Highlight of the year", "Höhepunkt des Jahres", "Fait marquant de l'année", "Hito del año", "Hoogtepunt van het jaar", "Evento dell'anno"],
  ["The institute won a science prize", "Das Institut hat einen Wissenschaftspreis gewonnen", "L'institut a remporté un prix scientifique", "El instituto ganó un premio científico", "Het instituut won een wetenschapsprijs", "L'istituto ha vinto un premio scientifico"],
  ["Inspect awards", "Preise ansehen", "Voir les prix", "Ver premios", "Prijzen bekijken", "Esamina i premi"],
  ["{lab} independently verified your finding on {topic} ({date}).", "{lab} hat Ihren Befund zu {topic} unabhängig bestätigt ({date}).", "{lab} a confirmé de manière indépendante votre résultat sur {topic} ({date}).", "{lab} verificó de forma independiente su hallazgo sobre {topic} ({date}).", "{lab} heeft uw bevinding over {topic} onafhankelijk bevestigd ({date}).", "{lab} ha verificato in modo indipendente la vostra scoperta su {topic} ({date})."],
  ["Open paper record", "Artikelakte öffnen", "Ouvrir la fiche de l'article", "Abrir ficha del artículo", "Artikelkaart openen", "Apri scheda dell'articolo"],
  ["Published an independent verification on {topic} ({date}).", "Unabhängige Bestätigung zu {topic} veröffentlicht ({date}).", "Confirmation indépendante publiée sur {topic} ({date}).", "Se publicó una verificación independiente sobre {topic} ({date}).", "Onafhankelijke bevestiging over {topic} gepubliceerd ({date}).", "Pubblicata una verifica indipendente su {topic} ({date})."],
  ["Published a new finding on {topic} ({date}).", "Neuen Befund zu {topic} veröffentlicht ({date}).", "Nouveau résultat publié sur {topic} ({date}).", "Se publicó un nuevo hallazgo sobre {topic} ({date}).", "Nieuwe bevinding over {topic} gepubliceerd ({date}).", "Pubblicata una nuova scoperta su {topic} ({date})."],
  ["{lab} published on {topic} ({date}).", "{lab} hat zu {topic} veröffentlicht ({date}).", "{lab} a publié sur {topic} ({date}).", "{lab} publicó sobre {topic} ({date}).", "{lab} publiceerde over {topic} ({date}).", "{lab} ha pubblicato su {topic} ({date})."],
  ["No published findings or verifications are recorded for this year.", "Für dieses Jahr sind keine veröffentlichten Befunde oder Bestätigungen verzeichnet.", "Aucun résultat publié ni aucune confirmation n'est enregistré pour cette année.", "No hay hallazgos ni verificaciones publicadas registradas este año.", "Voor dit jaar zijn geen gepubliceerde bevindingen of bevestigingen geregistreerd.", "Non risultano scoperte o verifiche pubblicate per quest'anno."],
  ["Upcoming risk", "Bevorstehendes Risiko", "Risque à venir", "Riesgo próximo", "Dreigend risico", "Rischio imminente"],
  ["At current burn, a cash shortfall is projected on {date}.", "Bei aktuellen Ausgaben droht am {date} ein Zahlungsengpass.", "Au rythme actuel des dépenses, un déficit de trésorerie est prévu le {date}.", "Al ritmo actual de gasto, se prevé un déficit de caja el {date}.", "Bij het huidige uitgaventempo dreigt op {date} een kastekort.", "Al ritmo attuale di spesa, è previsto un ammanco di cassa il {date}."],
  ["Inspect finance", "Finanzen prüfen", "Examiner les finances", "Revisar finanzas", "Financiën bekijken", "Esamina le finanze"],
  ["{topic} is awaiting peer-review revision.", "{topic} wartet auf die Überarbeitung nach der Begutachtung.", "{topic} attend une révision suite à l'évaluation par les pairs.", "{topic} espera revisión tras la evaluación por pares.", "{topic} wacht op herziening na collegiale toetsing.", "{topic} attende la revisione dopo il referaggio."],
  ["{n} broken device(s) may slow research.", "{n} defekte(s) Gerät(e) können die Forschung verlangsamen.", "{n} appareil(s) en panne peuvent ralentir la recherche.", "{n} equipo(s) averiado(s) pueden frenar la investigación.", "{n} defecte apparaat/apparaten kunnen het onderzoek vertragen.", "{n} strumento/i guasto/i possono rallentare la ricerca."],
  ["Open workshop", "Werkstatt öffnen", "Ouvrir l'atelier", "Abrir taller", "Werkplaats openen", "Apri officina"],
  ["Prevent cash shortfall ({date}) — review costs and funding calls.", "Zahlungsengpass ({date}) abwenden — Ausgaben und Ausschreibungen prüfen.", "Éviter un déficit ({date}) — examinez les coûts et appels à financement.", "Evitar el déficit ({date}) — revise costes y convocatorias.", "Voorkom een kastekort ({date}) — bekijk kosten en subsidierondes.", "Previeni l'ammanco ({date}) — rivedi costi e bandi di finanziamento."],
  ["Finance", "Finanzen", "Finances", "Finanzas", "Financiën", "Finanze"],
  ["Complete peer-review revision for {topic}.", "Begutachtungsüberarbeitung für {topic} abschließen.", "Terminer la révision par les pairs pour {topic}.", "Completar la revisión por pares de {topic}.", "Collegiale herziening voor {topic} afronden.", "Completa la revisione paritaria per {topic}."],
  ["{topic} reached its measurement target; compare journals.", "{topic} hat das Messziel erreicht; Zeitschriften vergleichen.", "{topic} a atteint son objectif de mesures ; comparez les revues.", "{topic} alcanzó su meta de mediciones; compare revistas.", "{topic} bereikte het meetdoel; vergelijk tijdschriften.", "{topic} ha raggiunto l'obiettivo di misure; confronta le riviste."],
  ["Repair broken equipment ({n} device(s)).", "Defekte Geräte reparieren ({n} Gerät(e)).", "Réparer l'équipement en panne ({n} appareil(s)).", "Reparar equipos averiados ({n} equipo(s)).", "Defecte apparatuur repareren ({n} apparaat/apparaten).", "Ripara l'attrezzatura guasta ({n} strumento/i)."],
  ["Inspect next research proposal: {topic}.", "Nächsten Forschungsvorschlag prüfen: {topic}.", "Examiner la prochaine proposition de recherche : {topic}.", "Revisar la siguiente propuesta de investigación: {topic}.", "Volgend onderzoeksvoorstel bekijken: {topic}.", "Esamina la prossima proposta di ricerca: {topic}."],
  ["Inspect proposal", "Vorschlag prüfen", "Examiner la proposition", "Revisar propuesta", "Voorstel bekijken", "Esamina proposta"],
  ["Annual summary", "Jahresübersicht", "Résumé annuel", "Resumen anual", "Jaaroverzicht", "Riepilogo annuale"],
  ["Prev year", "Vorjahr", "Année préc.", "Año ant.", "Vorig jaar", "Anno prec."],
  ["Report year", "Berichtsjahr", "Année du rapport", "Año del informe", "Verslagjaar", "Anno del rapporto"],
  ["Next year", "Nächstes Jahr", "Année suiv.", "Año sig.", "Volgend jaar", "Anno succ."],
  ["Weeks {a}–{b}", "Wochen {a}–{b}", "Semaines {a}–{b}", "Semanas {a}–{b}", "Weken {a}–{b}", "Settimane {a}–{b}"],
  ["Closing year", "Abschlussjahr", "Année de clôture", "Año de cierre", "Slotjaar", "Anno di chiusura"],
  ["In progress · Partial year", "Laufend · Teiljahr", "En cours · Année partielle", "En curso · Año parcial", "Lopend · Deeljaar", "In corso · Anno parziale"],
  ["Full year", "Volles Jahr", "Année complète", "Año completo", "Volledig jaar", "Anno intero"],
  ["Archive record", "Archivdatensatz", "Archive", "Registro de archivo", "Archiefstuk", "Voce d'archivio"],
  ["Metric", "Kennzahl", "Indicateur", "Indicador", "Kengetal", "Indicatore"],
  ["Own publications", "Eigene Veröffentlichungen", "Publications propres", "Publicaciones propias", "Eigen publicaties", "Pubblicazioni proprie"],
  ["Independent verifications", "Unabhängige Bestätigungen", "Confirmations indépendantes", "Verificaciones independientes", "Onafhankelijke bevestigingen", "Verifiche indipendenti"],
  ["Citations received", "Erhaltene Zitate", "Citations reçues", "Citas recibidas", "Ontvangen citaties", "Citazioni ricevute"],
  ["Net cash change", "Netto-Kassenänderung", "Variation nette de trésorerie", "Cambio neto de caja", "Netto kasmutatie", "Variazione netta di cassa"],
  ["Closing cash", "Endbestand Kasse", "Trésorerie de clôture", "Caja de cierre", "Eindsaldo kas", "Cassa di chiusura"],
  ["Science", "Wissenschaft", "Science", "Ciencia", "Wetenschap", "Scienza"],
  ["New publications", "Neue Veröffentlichungen", "Nouvelles publications", "Nuevas publicaciones", "Nieuwe publicaties", "Nuove pubblicazioni"],
  ["New findings", "Neue Befunde", "Nouveaux résultats", "Nuevos hallazgos", "Nieuwe bevindingen", "Nuove scoperte"],
  ["Includes verifications arriving this year for prior-year papers", "Einschließlich Bestätigungen dieses Jahres für Artikel aus Vorjahren", "Inclut les confirmations reçues cette année pour des articles antérieurs", "Incluye verificaciones recibidas este año para artículos de años anteriores", "Inclusief bevestigingen dit jaar voor artikelen uit eerdere jaren", "Include le verifiche arrivate quest'anno per articoli di anni precedenti"],
  ["Inconclusive / negative", "Unentschieden / negativ", "Non concluant / négatif", "No concluyente / negativo", "Onbeslist / negatief", "Non conclusivo / negativo"],
  ["{ind} independent · {self} self", "{ind} unabhängig · {self} eigen", "{ind} indépendantes · {self} auto", "{ind} independientes · {self} propias", "{ind} onafhankelijk · {self} eigen", "{ind} indipendenti · {self} auto"],
  ["Independent verifications arriving this year ({n})", "In diesem Jahr eingegangene unabhängige Bestätigungen ({n})", "Confirmations indépendantes reçues cette année ({n})", "Verificaciones independientes recibidas este año ({n})", "Dit jaar ontvangen onafhankelijke bevestigingen ({n})", "Verifiche indipendenti ricevute quest'anno ({n})"],
  ["{y} paper (not recounted in new publications)", "Artikel aus {y} (nicht erneut bei neuen Veröffentlichungen gezählt)", "Article de {y} (non recompté dans les nouvelles publications)", "Artículo de {y} (no vuelto a contar en nuevas publicaciones)", "Artikel uit {y} (niet opnieuw geteld bij nieuwe publicaties)", "Articolo del {y} (non riconteggiato nelle nuove pubblicazioni)"],
  ["Your publications this year ({n})", "Ihre Veröffentlichungen in diesem Jahr ({n})", "Vos publications cette année ({n})", "Sus publicaciones este año ({n})", "Uw publicaties dit jaar ({n})", "Le vostre pubblicazioni quest'anno ({n})"],
  ["Your institute published no peer-reviewed papers this year.", "Ihr Institut hat in diesem Jahr keine begutachteten Artikel veröffentlicht.", "Votre institut n'a publié aucun article évalué par les pairs cette année.", "Su instituto no publicó ningún artículo revisado por pares este año.", "Uw instituut heeft dit jaar geen collegiaal getoetste artikelen gepubliceerd.", "Il vostro istituto non ha pubblicato articoli sottoposti a referaggio quest'anno."],
  ["Research effort by discipline (researcher-weeks)", "Forschungsaufwand nach Fachgebiet (Forscherwochen)", "Effort de recherche par discipline (semaines-chercheur)", "Esfuerzo de investigación por disciplina (semanas-investigador)", "Onderzoeksinzet per vakgebied (onderzoeker-weken)", "Impegno di ricerca per disciplina (settimane-ricercatore)"],
  ["Researcher-wk", "Forscher-Wo.", "Sem.-chercheur", "Sem.-investigador", "Onderzoeker-wk", "Sett.-ricercatore"],
  ["Scientific identity milestones", "Meilensteine der wissenschaftlichen Identität", "Jalons de l'identité scientifique", "Hitos de identidad científica", "Mijlpalen wetenschappelijke identiteit", "Tappe dell'identità scientifica"],
  ["Long-term citation and independent use distribution ({n} years)", "Langfristige Verteilung von Zitaten und unabhängiger Nutzung ({n} Jahre)", "Répartition à long terme des citations et usages indépendants ({n} ans)", "Distribución a largo plazo de citas y uso independiente ({n} años)", "Langetermijnverdeling van citaties en onafhankelijk gebruik ({n} jaar)", "Distribuzione a lungo termine di citazioni e uso indipendente ({n} anni)"],
  ["Year", "Jahr", "Année", "Año", "Jaar", "Anno"],
  ["Independent cites", "Unabhängige Zitate", "Citations indépendantes", "Citas independientes", "Onafhankelijke citaties", "Citazioni indipendenti"],
  ["Verifications", "Bestätigungen", "Confirmations", "Verificaciones", "Bevestigingen", "Verifiche"],
  ["Self-cites", "Selbstzitate", "Auto-citations", "Autocitas", "Zelfcitaties", "Autocitazioni"],
  ["Data reuse", "Datennutzung", "Réutilisation de données", "Reutilización de datos", "Hergebruik van data", "Riuso dei dati"],
  ["People and institutes", "Personen und Institute", "Personnes et instituts", "Personas e institutos", "Mensen en instituten", "Persone e istituti"],
  ["Hires", "Einstellungen", "Recrutements", "Contrataciones", "Aanstellingen", "Assunzioni"],
  ["Successions", "Generationenwechsel / Ruhestand", "Successions / départs", "Sucesiones / jubilaciones", "Opvolging / pensioen", "Successioni / pensionamenti"],
  ["Trainings", "Fortbildungen", "Formations", "Formaciones", "Opleidingen", "Formazioni"],
  ["Exchanges", "Briefwechsel / Tagungen", "Échanges / conférences", "Correspondencia / congresos", "Briefwisseling / congressen", "Scambi / conferenze"],
  ["Prizes", "Preise", "Prix", "Premios", "Prijzen", "Premi"],
  ["Rival papers arrived", "Eingetroffene Rivalenartikel", "Articles rivaux arrivés", "Artículos rivales recibidos", "Binnengekomen rivalenartikelen", "Articoli rivali ricevuti"],
  ["Prizes of the year ({n})", "Preise des Jahres ({n})", "Prix de l'année ({n})", "Premios del año ({n})", "Prijzen van het jaar ({n})", "Premi dell'anno ({n})"],
  ["Rival papers reaching the institute ({n})", "Am Institut eingetroffene Rivalenartikel ({n})", "Articles rivaux parvenus à l'institut ({n})", "Artículos rivales llegados al instituto ({n})", "Rivalenartikelen ontvangen door het instituut ({n})", "Articoli rivali giunti all'istituto ({n})"],
  ["Financial reconciliation", "Finanzabgleich", "Rapprochement financier", "Conciliación financiera", "Financiële aansluiting", "Riconciliazione finanziaria"],
  ["Opening cash", "Anfangsbestand Kasse", "Trésorerie d'ouverture", "Caja inicial", "Beginsaldo kas", "Cassa iniziale"],
  ["Recurring inflows (annual support)", "Laufende Einnahmen (Jahreszuwendung)", "Recettes récurrentes (dotation annuelle)", "Ingresos recurrentes (dotación anual)", "Terugkerende inkomsten (jaarlijkse bijdrage)", "Entrate ricorrenti (dotazione annuale)"],
  ["One-off inflows (grants, royalties, prizes, sales)", "Einmalige Einnahmen (Förderungen, Lizenzen, Preise, Verkäufe)", "Recettes ponctuelles (bourses, redevances, prix, ventes)", "Ingresos puntuales (becas, regalías, premios, ventas)", "Eenmalige inkomsten (beurzen, royalty's, prijzen, verkoop)", "Entrate una tantum (finanziamenti, diritti, premi, vendite)"],
  ["Debt inflows", "Kreditaufnahmen", "Apports d'emprunt", "Entradas por deuda", "Leningontvangsten", "Entrate da prestiti"],
  ["Recurring outflows (overhead, upkeep, pay, run)", "Laufende Ausgaben (Betrieb, Wartung, Gehälter, Projekte)", "Dépenses récurrentes (frais, entretien, salaires, projets)", "Gastos recurrentes (operación, mantenimiento, sueldos, proyectos)", "Terugkerende uitgaven (beheer, onderhoud, salaris, projecten)", "Uscite ricorrenti (gestione, manutenzione, stipendi, progetti)"],
  ["One-off outflows (devices, setup, hiring, expansion)", "Einmalige Ausgaben (Geräte, Einrichtung, Einstellung, Ausbau)", "Dépenses ponctuelles (appareils, installation, recrutement, extension)", "Gastos puntuales (equipos, montaje, contratación, ampliación)", "Eenmalige uitgaven (apparatuur, inrichting, werving, uitbreiding)", "Uscite una tantum (strumenti, allestimento, assunzioni, ampliamento)"],
  ["Debt repayments", "Schuldentilgung", "Remboursements d'emprunt", "Pagos de deuda", "Schuldaflossingen", "Rimborsi di prestiti"],
  ["Only realized ledger entries are included; the 12-week forecast is excluded.", "Es werden nur tatsächlich verbuchte Posten gezeigt; die 12-Wochen-Prognose ist nicht enthalten.", "Seules les écritures réalisées au grand livre sont incluses ; la prévision sur 12 semaines est exclue.", "Solo se incluyen los asientos reales del libro mayor; se excluye la previsión de 12 semanas.", "Alleen werkelijk geboekte posten zijn opgenomen; de 12-wekenprognose is uitgesloten.", "Sono incluse solo le registrazioni effettive a libro mastro; la previsione a 12 settimane è esclusa."],
  ["Ledger categories ({n})", "Kontenposten ({n})", "Postes du grand livre ({n})", "Partidas contables ({n})", "Grootboekposten ({n})", "Voci contabili ({n})"],
  ["Next decisions", "Nächste Entscheidungen", "Prochaines décisions", "Próximas decisiones", "Volgende besluiten", "Prossime decisioni"],
  ["Career complete · Inspection only", "Karriere abgeschlossen · Nur Ansicht", "Carrière terminée · Consultation seule", "Carrera completada · Solo consulta", "Carrière voltooid · Alleen inzage", "Carriera completata · Solo consultazione"],
  ["Archive year · Inspection only", "Archivjahr · Nur Ansicht", "Année d'archive · Consultation seule", "Año de archivo · Solo consulta", "Archiefjaar · Alleen inzage", "Anno d'archivio · Solo consultazione"],
  ["Past-year reports are read-only; switch to the current year for active decisions.", "Berichte vergangener Jahre sind schreibgeschützt; wechseln Sie für aktive Entscheidungen ins laufende Jahr.", "Les rapports des années passées sont en lecture seule ; passez à l'année en cours pour agir.", "Los informes de años anteriores son de solo lectura; cambie al año actual para tomar decisiones.", "Verslagen van voorgaande jaren zijn alleen-lezen; ga naar het huidige jaar voor actieve besluiten.", "I rapporti degli anni passati sono di sola lettura; passa all'anno corrente per agire."],
  ["No urgent blocker detected; you may continue current research.", "Kein dringendes Hindernis erkannt; Sie können die laufende Forschung fortsetzen.", "Aucun blocage urgent détecté ; vous pouvez poursuivre les recherches en cours.", "No se detecta ningún bloqueo urgente; puede continuar la investigación actual.", "Geen dringende blokkade gevonden; u kunt het lopende onderzoek voortzetten.", "Nessun blocco urgente rilevato; puoi proseguire la ricerca in corso."],

  // ---------- common.tsx (methods, ledger, journal) ----------
  ["Rapid spectrum scan", "Schneller Spektrum-Scan", "Balayage spectral rapide", "Barrido espectral rápido", "Snelle spectrumscan", "Scansione spettrale rapida"],
  ["Precision signal measurement", "Präzisions-Signalmessung", "Mesure de signal de précision", "Medición de señal de precisión", "Precisie-signaalmeting", "Misura del segnale di precisione"],
  ["Sample screening", "Proben-Screening", "Criblage d'échantillons", "Cribado de muestras", "Monsterscreening", "Screening dei campioni"],
  ["Precision sample comparison", "Präzisions-Probenvergleich", "Comparaison d'échantillons de précision", "Comparación precisa de muestras", "Precisie-monstervergelijking", "Confronto preciso dei campioni"],
  ["Rapid series screening", "Schnelle Reihenprüfung", "Criblage rapide de séries", "Cribado rápido de series", "Snelle reeksscreening", "Screening rapido di serie"],
  ["Precision series measurement", "Präzisions-Reihenmessung", "Mesure de série de précision", "Medición precisa de series", "Precisie-reeksmeting", "Misura di precisione in serie"],
  ["Record screening", "Akten-Sichtung", "Examen rapide des dossiers", "Revisión rápida de registros", "Snelle dossiercontrole", "Screening delle registrazioni"],
  ["Precision record analysis", "Präzisions-Aktenanalyse", "Analyse précise des dossiers", "Análisis preciso de registros", "Precisie-dossieranalyse", "Analisi precisa delle registrazioni"],
  ["Rapid pattern scan", "Schneller Muster-Scan", "Balayage rapide de motifs", "Barrido rápido de patrones", "Snelle patroonscan", "Scansione rapida di schemi"],
  ["Precision model fit", "Präzise Modellanpassung", "Ajustement précis du modèle", "Ajuste preciso del modelo", "Precieze modelpassing", "Adattamento preciso del modello"],
  ["Rapid screening", "Schnellprüfung", "Criblage rapide", "Cribado rápido", "Snelle screening", "Screening rapido"],
  ["Precision measurement", "Präzisionsmessung", "Mesure de précision", "Medición de precisión", "Precisiemeting", "Misura di precisione"],
  ["Instrument retrofit", "Gerätemodernisierung", "Modernisation d'instrument", "Modernización de instrumento", "Instrumentmodernisering", "Ammodernamento strumento"],
  ["Group coordination overhead", "Gruppenkoordinationskosten", "Frais de coordination de groupe", "Costes de coordinación de grupo", "Groepscoördinatiekosten", "Spese di coordinamento di gruppo"],
  ["Historical agenda", "Historische Agenda", "Programme historique", "Agenda histórica", "Historische agenda", "Agenda storica"],
  ["Licence income", "Lizenzeinnahmen", "Revenus de licence", "Ingresos por licencias", "Licentie-inkomsten", "Ricavi da licenze"],
  ["Flood in the archive · Institute journal", "Wasserschaden im Archiv · Institutsjournal", "Inondation aux archives · Journal de l'institut", "Inundación en el archivo · Diario del instituto", "Wateroverlast in het archief · Instituutsjournaal", "Allagamento in archivio · Giornale dell'istituto"],
  ["Archive recovery", "Archivrettung", "Sauvetage des archives", "Rescate del archivo", "Archiefherstel", "Recupero dell'archivio"],
  ["Team rescued the archive", "Team hat das Archiv gerettet", "L'équipe a sauvé les archives", "El equipo rescató el archivo", "Het team heeft het archief gered", "La squadra ha salvato l'archivio"],
  ["New invitation · Institute journal", "Neue Einladung · Institutsjournal", "Nouvelle invitation · Journal de l'institut", "Nueva invitación · Diario del instituto", "Nieuwe uitnodiging · Instituutsjournaal", "Nuovo invito · Giornale dell'istituto"],
  ["You won the publication race", "Sie haben das Publikationsrennen gewonnen", "Vous avez remporté la course à la publication", "Ganaste la carrera de publicación", "U hebt de publicatierace gewonnen", "Hai vinto la corsa alla pubblicazione"],
  ["Publication race tied", "Publikationsrennen unentschieden", "Course à la publication ex æquo", "Empate en la carrera de publicación", "Publicatierace gelijk geëindigd", "Corsa alla pubblicazione in parità"],
  ["Your rival published more", "Ihr Rivale hat mehr veröffentlicht", "Votre rival a publié davantage", "Su rival publicó más", "Uw rivaal publiceerde meer", "Il rivale ha pubblicato di più"],
  ["Debt payment", "Schuldentilgung", "Remboursement de dette", "Pago de deuda", "Schuldaflossing", "Pagamento del debito"],
  ["Investor refund", "Rückzahlung an Geldgeber", "Remboursement à l'investisseur", "Reembolso al inversor", "Terugbetaling aan investeerder", "Rimborso all'investitore"],
  ["Invitation income", "Einladungshonorar", "Revenus d'invitation", "Ingresos por invitación", "Uitnodigingsinkomsten", "Compenso da invito"],
  ["Publication race reward", "Prämie für Publikationsrennen", "Récompense de course à la publication", "Premio de la carrera de publicación", "Beloning publicatierace", "Premio corsa alla pubblicazione"],

  // ---------- packages/engine/careerMap.ts (B1 subspecialties) ----------
  ["Semiconductors", "Halbleiter", "Semi-conducteurs", "Semiconductores", "Halfgeleiders", "Semiconduttori"],
  ["Quantum technologies", "Quantentechnologien", "Technologies quantiques", "Tecnologías cuánticas", "Quantumtechnologieën", "Tecnologie quantistiche"],
  ["Advanced materials", "Fortschrittliche Werkstoffe", "Matériaux avancés", "Materiales avanzados", "Geavanceerde materialen", "Materiali avanzati"],
  ["Renewable energy and storage", "Erneuerbare Energie und Speicherung", "Énergies renouvelables et stockage", "Energía renovable y almacenamiento", "Hernieuwbare energie en opslag", "Energie rinnovabili e accumulo"],
  ["Genetics and biotechnology", "Genetik und Biotechnologie", "Génétique et biotechnologie", "Genética y biotecnología", "Genetica en biotechnologie", "Genetica e biotecnologia"],
  ["Computational neuroscience", "Computergestützte Neurowissenschaft", "Neurosciences computationnelles", "Neurociencia computacional", "Computationele neurowetenschap", "Neuroscienze computazionali"],
  ["Drug design", "Wirkstoffdesign", "Conception de médicaments", "Diseño de fármacos", "Geneesmiddelontwerp", "Progettazione di farmaci"],
  ["Clinical measurement and implants", "Klinische Messtechnik und Implantate", "Mesure clinique et implants", "Medición clínica e implantes", "Klinische meting en implantaten", "Misurazione clinica e impianti"],
  ["Robotics and computational sciences", "Robotik und Rechenwissenschaften", "Robotique et sciences computationnelles", "Robótica y ciencias computacionales", "Robotica en rekenwetenschappen", "Robotica e scienze computazionali"],

  // ---------- packages/engine/institution.ts (static K1–K5 rationales) ----------
  ["This action permission is disabled in institute management.", "Diese Berechtigung ist in der Institutsleitung deaktiviert.", "Cette autorisation est désactivée dans la gestion de l'institut.", "Este permiso de acción está desactivado en la gestión del instituto.", "Deze bevoegdheid is uitgeschakeld in het instituutsbeheer.", "Questa autorizzazione è disattivata nella gestione dell'istituto."],
  ["Research group is not active.", "Die Forschungsgruppe ist nicht aktiv.", "Le groupe de recherche n'est pas actif.", "El grupo de investigación no está activo.", "De onderzoeksgroep is niet actief.", "Il gruppo di ricerca non è attivo."],
  ["Group is in advisory-only mode.", "Die Gruppe befindet sich im reinen Beratungsmodus.", "Le groupe est en mode conseil uniquement.", "El grupo está en modo solo asesor.", "De groep staat in alleen-adviesmodus.", "Il gruppo è in modalità solo consultiva."],
  ["Project is locked by the player.", "Das Projekt wurde vom Spieler gesperrt.", "Le projet est verrouillé par le joueur.", "El proyecto está bloqueado por el jugador.", "Het project is vergrendeld door de speler.", "Il progetto è bloccato dal giocatore."],
  ["Device is locked by the player.", "Das Gerät wurde vom Spieler gesperrt.", "L'appareil est verrouillé par le joueur.", "El equipo está bloqueado por el jugador.", "Het apparaat is vergrendeld door de speler.", "Lo strumento è bloccato dal giocatore."],
  ["Group permission is disabled for this action.", "Die Gruppenberechtigung für diese Aktion ist deaktiviert.", "L'autorisation du groupe est désactivée pour cette action.", "El permiso del grupo está desactivado para esta acción.", "De groepsbevoegdheid voor deze actie is uitgeschakeld.", "L'autorizzazione del gruppo è disattivata per questa azione."],
  ["Group spending permission is disabled.", "Die Ausgabenerlaubnis der Gruppe ist deaktiviert.", "L'autorisation de dépense du groupe est désactivée.", "El permiso de gasto del grupo está desactivado.", "De uitgavenbevoegdheid van de groep is uitgeschakeld.", "L'autorizzazione di spesa del gruppo è disattivata."],
  ["Exceeds group budget cap.", "Überschreitet die Budgetgrenze der Gruppe.", "Dépasse le plafond budgétaire du groupe.", "Supera el límite presupuestario del grupo.", "Overschrijdt het budgetplafond van de groep.", "Supera il limite di budget del gruppo."],
  ["No device purchase authorization or 52-week interval not elapsed.", "Keine Kaufberechtigung für Geräte oder 52-Wochen-Frist noch nicht abgelaufen.", "Pas d'autorisation d'achat d'appareil ou délai de 52 semaines non écoulé.", "Sin autorización de compra de equipo o aún no pasaron 52 semanas.", "Geen aankoopbevoegdheid voor apparatuur of 52-wekentermijn nog niet verstreken.", "Nessuna autorizzazione all'acquisto strumenti o intervallo di 52 settimane non trascorso."],
  ["Insufficient cash for upfront cost.", "Nicht genug Barmittel für die Sofortkosten.", "Trésorerie insuffisante pour le coût initial.", "Efectivo insuficiente para el coste inicial.", "Onvoldoende kasgeld voor de aanvangskosten.", "Liquidità insufficiente per il costo iniziale."],
  ["Deferred to protect reserve and 12-week expense buffer.", "Zurückgestellt zum Schutz der Rücklage und des 12-Wochen-Puffers.", "Reporté pour protéger la réserve et le coussin de 12 semaines.", "Aplazado para proteger la reserva y el margen de 12 semanas.", "Uitgesteld om de reserve en 12-wekenbuffer te beschermen.", "Rinviato per proteggere la riserva e il margine di 12 settimane."],
  ["Hiring deferred while cash flow trend is below sustainable threshold.", "Einstellung zurückgestellt, solange der Cashflow unter der tragfähigen Schwelle liegt.", "Recrutement reporté tant que la trésorerie reste sous le seuil durable.", "Contratación aplazada mientras el flujo de caja esté por debajo del umbral sostenible.", "Werving uitgesteld zolang de kasstroom onder de duurzame drempel blijft.", "Assunzione rinviata finché il flusso di cassa resta sotto la soglia sostenibile."],
  ["No specialist candidate available; filled vacant post with regular researcher.", "Kein Fachkandidat verfügbar; freie Stelle mit allgemeinem Forscher besetzt.", "Aucun spécialiste disponible ; poste vacant pourvu par un chercheur généraliste.", "No hay especialista disponible; puesto cubierto con un investigador general.", "Geen specialist beschikbaar; vacature vervuld met reguliere onderzoeker.", "Nessuno specialista disponibile; posto coperto con un ricercatore ordinario."],
  ["Researcher hired to support parallel research capacity.", "Forscher eingestellt, um parallele Forschungskapazität zu stärken.", "Chercheur recruté pour renforcer la capacité de recherche en parallèle.", "Investigador contratado para apoyar la capacidad de investigación paralela.", "Onderzoeker aangenomen ter versterking van parallelle onderzoekscapaciteit.", "Ricercatore assunto per sostenere la capacità di ricerca parallela."],
  ["No eligible candidate available for the target discipline in this period; will recheck in 12 weeks.", "In diesem Zeitraum kein geeigneter Kandidat für das Zielfachgebiet; erneute Prüfung in 12 Wochen.", "Aucun candidat éligible pour la discipline cible sur cette période ; nouvel examen dans 12 semaines.", "No hay candidato elegible para la disciplina objetivo en este periodo; se revisará en 12 semanas.", "Geen geschikte kandidaat voor het doelvakgebied in deze periode; nieuwe controle over 12 weken.", "Nessun candidato idoneo per la disciplina obiettivo in questo periodo; nuovo controllo tra 12 settimane."],
  ["Device retrofit unlocked newer-generation research topics.", "Die Gerätemodernisierung hat Forschungsthemen neuerer Generation freigeschaltet.", "La modernisation de l'appareil a ouvert des sujets de nouvelle génération.", "La modernización del equipo desbloqueó temas de nueva generación.", "Apparaatmodernisering opende onderzoeksthema's van een nieuwere generatie.", "L'ammodernamento dello strumento ha sbloccato temi di nuova generazione."],
  ["Device retrofit reduced age-related failure and noise penalty.", "Die Modernisierung verringerte altersbedingte Ausfälle und Messrauschen.", "La modernisation a réduit les pannes liées à l'âge et le bruit de mesure.", "La modernización redujo las averías por antigüedad y el ruido de medición.", "Modernisering verminderde verouderingsstoringen en meetruis.", "L'ammodernamento ha ridotto i guasti dovuti all'età e il rumore di misura."],
  ["No empty floor space for a new device; expansion or sale required first.", "Kein freier Platz für ein neues Gerät; zuerst Ausbau oder Verkauf erforderlich.", "Aucun espace libre pour un nouvel appareil ; extension ou vente requise d'abord.", "No hay espacio libre para un nuevo equipo; se requiere ampliación o venta primero.", "Geen vrije vloerruimte voor een nieuw apparaat; eerst uitbreiding of verkoop nodig.", "Nessuno spazio libero per un nuovo strumento; serve prima un ampliamento o una vendita."],
  ["Device purchase deferred while cash runway is below 104 weeks.", "Gerätekauf zurückgestellt, solange die Reichweite unter 104 Wochen liegt.", "Achat d'appareil reporté tant que l'autonomie financière est inférieure à 104 semaines.", "Compra de equipo aplazada mientras el margen de caja sea inferior a 104 semanas.", "Apparaataankoop uitgesteld zolang de kasreserve onder 104 weken ligt.", "Acquisto strumento rinviato finché l'autonomia di cassa è inferiore a 104 settimane."],
  ["Purchased additional instrument to support parallel research teams.", "Zusätzliches Gerät für parallele Forschungsteams angeschafft.", "Instrument supplémentaire acquis pour soutenir les équipes en parallèle.", "Se adquirió un instrumento adicional para apoyar equipos de investigación paralelos.", "Extra instrument aangeschaft ter ondersteuning van parallelle onderzoeksteams.", "Acquistato uno strumento aggiuntivo per supportare squadre di ricerca parallele."],
  ["Sold unused obsolete device to protect cash runway.", "Ungenutztes veraltetes Gerät verkauft, um die Liquidität zu schützen.", "Appareil obsolète inutilisé vendu pour préserver la trésorerie.", "Se vendió un equipo obsoleto sin uso para proteger el margen de caja.", "Ongebruikt verouderd apparaat verkocht om de kasreserve te beschermen.", "Venduto strumento obsoleto inutilizzato per proteggere la liquidità."],
  ["Sold unused obsolete device to free lab floor space.", "Ungenutztes veraltetes Gerät verkauft, um Laborfläche freizugeben.", "Appareil obsolète inutilisé vendu pour libérer de l'espace au laboratoire.", "Se vendió un equipo obsoleto sin uso para liberar espacio en el laboratorio.", "Ongebruikt verouderd apparaat verkocht om laboratoriumruimte vrij te maken.", "Venduto strumento obsoleto inutilizzato per liberare spazio in laboratorio."],
  ["Expanding campus to Institute stage (4 laboratories, 7×7 floor).", "Campus wird zur Institutsstufe ausgebaut (4 Labore, 7×7 Fläche).", "Extension du campus au stade d'Institut (4 laboratoires, surface 7×7).", "Ampliando el campus a etapa de Instituto (4 laboratorios, planta 7×7).", "Campus wordt uitgebreid naar Instituutsniveau (4 laboratoria, vloer 7×7).", "Ampliamento del campus a livello di Istituto (4 laboratori, pianta 7×7)."],
  ["Started special research wing construction for owned facility.", "Bau eines Spezialforschungsflügels für vorhandene Großanlage gestartet.", "Construction d'une aile de recherche spécialisée lancée pour l'installation existante.", "Iniciada la construcción de un ala especializada para la instalación propia.", "Bouw van een speciale onderzoeksvleugel voor eigen faciliteit gestart.", "Avviata la costruzione di un'ala di ricerca speciale per l'impianto posseduto."],
  ["Formed two independent research groups for multi-laboratory capacity.", "Zwei unabhängige Forschungsgruppen für Mehr-Labor-Kapazität gebildet.", "Deux groupes de recherche indépendants formés pour la capacité multi-laboratoires.", "Se formaron dos grupos de investigación independientes para capacidad multilaboratorio.", "Twee onafhankelijke onderzoeksgroepen gevormd voor multilaboratoriumcapaciteit.", "Formati due gruppi di ricerca indipendenti per la capacità multi-laboratorio."],
];

export const institutionCareerPhrases: Partial<Record<Lang, Record<string, string>>> = Object.fromEntries(
  CODES.map((code, k) => [code, Object.fromEntries(ROWS.map((row) => [row[0], row[k + 1]]))]),
);

const IDENTITY_KINDS: Record<
  Exclude<Lang, "tr" | "en">,
  readonly [string, string, string, string]
> = {
  de: ["Labor", "Institut", "Forschungszentrum", "Internationales Institut"],
  fr: ["Laboratoire", "Institut", "Centre de recherche", "Institut international"],
  es: ["Laboratorio", "Instituto", "Centro de investigación", "Instituto internacional"],
  nl: ["Laboratorium", "Instituut", "Onderzoekscentrum", "Internationaal Instituut"],
  it: ["Laboratorio", "Istituto", "Centro di ricerca", "Istituto internazionale"],
};

const CONJUNCTION: Record<Exclude<Lang, "tr" | "en">, string> = {
  de: "und",
  fr: "et",
  es: "y",
  nl: "en",
  it: "e",
};

/**
 * Formats an institutional scientific identity title (`IdentityRecord.title`)
 * in the active UI language without altering saved `"TR|EN"` engine state.
 */
export function formatIdentityTitle(
  lang: Lang,
  pick: (s: string) => string,
  title: string,
  leadingFieldLabels?: string[],
  kind?: 0 | 1 | 2 | 3,
): string {
  if (lang === "tr" || lang === "en" || kind === undefined || !leadingFieldLabels?.length) {
    return pick(title);
  }
  const fields = leadingFieldLabels.slice(0, 2);
  const joined = fields.length === 2 ? `${fields[0]} ${CONJUNCTION[lang]} ${fields[1]}` : fields[0];
  const suffix = IDENTITY_KINDS[lang][kind];
  if (lang === "de") return `${suffix} für ${joined}`;
  if (lang === "nl") return `${suffix} voor ${joined}`;
  if (lang === "fr") return `${suffix} de ${joined}`;
  if (lang === "es") return `${suffix} de ${joined}`;
  return `${suffix} di ${joined}`;
}

/**
 * Localizes parameterized engine decision details (`InstitutionDecision.detail`)
 * when the UI language is one of `de`, `fr`, `es`, `nl`, `it`, falling back to
 * `pick(detail)` for static strings and `tr`/`en`.
 */
export function localizeDecisionDetail(
  lang: Lang,
  pick: (s: string) => string,
  detail: string,
): string {
  if (lang === "tr" || lang === "en") return pick(detail);
  const en = detail.split("|")[1] ?? detail;
  const direct = institutionCareerPhrases[lang]?.[en];
  if (direct) return direct;

  let m: RegExpMatchArray | null;
  if ((m = en.match(/^Opening (.+) via automatic scientific expansion\.$/))) {
    const f = m[1];
    const map: Record<Exclude<Lang, "tr" | "en">, string> = {
      de: `${f} wird durch automatische wissenschaftliche Erweiterung eröffnet.`,
      fr: `Ouverture de ${f} par extension scientifique automatique.`,
      es: `Abriendo ${f} mediante expansión científica automática.`,
      nl: `${f} wordt geopend via automatische wetenschappelijke uitbreiding.`,
      it: `Apertura di ${f} tramite espansione scientifica automatica.`,
    };
    return map[lang];
  }
  if ((m = en.match(/^Specialist recruited to fill vacant post \((.+)\)\.$/))) {
    const f = m[1];
    const map: Record<Exclude<Lang, "tr" | "en">, string> = {
      de: `Fachkraft für freie Stelle eingestellt (${f}).`,
      fr: `Spécialiste recruté pour le poste vacant (${f}).`,
      es: `Especialista contratado para cubrir el puesto vacante (${f}).`,
      nl: `Specialist aangenomen voor openstaande functie (${f}).`,
      it: `Specialista assunto per il posto vacante (${f}).`,
    };
    return map[lang];
  }
  if ((m = en.match(/^Specialist recruited for institutional capacity and research focus \((.+)\)\.$/))) {
    const f = m[1];
    const map: Record<Exclude<Lang, "tr" | "en">, string> = {
      de: `Fachkraft für Institutskapazität und Forschungsschwerpunkt eingestellt (${f}).`,
      fr: `Spécialiste recruté pour la capacité de l'institut et l'axe de recherche (${f}).`,
      es: `Especialista contratado para la capacidad institucional y el enfoque científico (${f}).`,
      nl: `Specialist aangenomen voor instituutscapaciteit en onderzoeksfocus (${f}).`,
      it: `Specialista assunto per la capacità dell'istituto e l'indirizzo scientifico (${f}).`,
    };
    return map[lang];
  }
  if ((m = en.match(/^Purchased new-generation equipment unlocking (\d+) waiting topics\.$/))) {
    const n = m[1];
    const map: Record<Exclude<Lang, "tr" | "en">, string> = {
      de: `Gerät neuer Generation gekauft; ${n} wartende Themen freigeschaltet.`,
      fr: `Équipement de nouvelle génération acheté, ouvrant ${n} sujets en attente.`,
      es: `Equipo de nueva generación adquirido; desbloquea ${n} temas en espera.`,
      nl: `Apparatuur van een nieuwe generatie gekocht; opent ${n} wachtende onderwerpen.`,
      it: `Strumento di nuova generazione acquistato; sblocca ${n} temi in attesa.`,
    };
    return map[lang];
  }
  if ((m = en.match(/^Started campus expansion to stage (\d+)\.$/))) {
    const n = m[1];
    const map: Record<Exclude<Lang, "tr" | "en">, string> = {
      de: `Campusausbau auf Stufe ${n} gestartet.`,
      fr: `Extension du campus vers le stade ${n} lancée.`,
      es: `Ampliación del campus a la etapa ${n} iniciada.`,
      nl: `Campusuitbreiding naar fase ${n} gestart.`,
      it: `Avviato l'ampliamento del campus alla fase ${n}.`,
    };
    return map[lang];
  }
  if ((m = en.match(/^Preparing laboratory room #(\d+) for (.+)\.$/))) {
    const [, id, f] = m;
    const map: Record<Exclude<Lang, "tr" | "en">, string> = {
      de: `Laborraum #${id} wird für ${f} vorbereitet.`,
      fr: `Préparation de la salle de laboratoire #${id} pour ${f}.`,
      es: `Preparando la sala de laboratorio #${id} para ${f}.`,
      nl: `Laboratoriumruimte #${id} wordt voorbereid voor ${f}.`,
      it: `Preparazione della sala di laboratorio #${id} per ${f}.`,
    };
    return map[lang];
  }
  if ((m = en.match(/^Group #G(\d+) opened an independent research project\.$/))) {
    const id = m[1];
    const map: Record<Exclude<Lang, "tr" | "en">, string> = {
      de: `Gruppe #G${id} hat ein unabhängiges Forschungsprojekt eröffnet.`,
      fr: `Le groupe #G${id} a ouvert un projet de recherche indépendant.`,
      es: `El grupo #G${id} abrió un proyecto de investigación independiente.`,
      nl: `Groep #G${id} heeft een onafhankelijk onderzoeksproject gestart.`,
      it: `Il gruppo #G${id} ha aperto un progetto di ricerca indipendente.`,
    };
    return map[lang];
  }
  return pick(detail);
}
