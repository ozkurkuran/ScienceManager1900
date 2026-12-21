import type { Lang } from "../../i18n";

/**
 * Translated `pick("TR|EN")` phrases from the Grafik "Yeni araştırma" desk and
 * the Grafik tutorial panel. Keyed by the English side of the `TR|EN` string.
 */
export const grafikResearchPhrases: Partial<Record<Lang, Record<string, string>>> = {
  de: {
    "Proposal": "Vorschlag",
    "Discipline": "Disziplin",
    "All disciplines": "Alle Disziplinen",
    "there is no effect": "es gibt keinen Effekt",
    "speed": "Tempo",
    "measurement uncertainty": "Messunsicherheit",
    "Work rate": "Arbeitstempo",
    "scatter": "Streuung",
    "wk": "Wo.",
    "Cash runway": "Kassenreichweite",
    "Time estimate": "Zeitschätzung",
    "First measurement": "Erste Messung",
    "First analysis": "Erste Analyse",
    "Data target · {n} results": "Datenziel · {n} Ergebnisse",
    "You pay {cost} and start the weekly running cost. Cash runway goes from {from} to {to} weeks.":
      "Du zahlst {cost} und startest die wöchentlichen Laufkosten. Die Kassenreichweite sinkt von {from} auf {to} Wochen.",
    "Start the project": "Projekt starten",
    "Take the first reading": "Erste Messung aufnehmen",
    "Read the evidence level": "Evidenzstufe lesen",
    "Reach {n} readings": "{n} Messungen erreichen",
    "Reach {n} readings · {have}/{n}": "{n} Messungen erreichen · {have}/{n}",
    "Choose a journal and submit": "Zeitschrift wählen und einreichen",
    "Wait for the referees": "Auf die Gutachter warten",
    "Your first paper is published": "Dein erster Artikel ist erschienen",
    "My first paper · step {n}/{total}": "Mein erster Artikel · Schritt {n}/{total}",
    "Guide: My first paper": "Leitfaden: Mein erster Artikel",
    "guide": "Leitfaden",
    "Expand guide": "Leitfaden öffnen",
    "Minimise guide": "Leitfaden verkleinern",
    "Switch to free play": "Zum freien Spiel wechseln",
    "My goals": "Meine Ziele",
    "Finish tutorial": "Tutorial beenden",
    "Published": "Veröffentlicht",
    "Complete": "Abgeschlossen",
    "This week": "Diese Woche",
    "cash": "Kasse",
    "{n} new readings": "{n} neue Messungen",
    "{n} new analyses": "{n} neue Analysen",
    "Your team": "Dein Team",
    "Shared reading": "Gemeinsame Messung",
    "This step is unavailable. Switch to free play to continue.":
      "Dieser Schritt ist nicht verfügbar. Wechsle zum freien Spiel, um fortzufahren.",
    "{journal} published your study on {date}. You can now run your institute.":
      "{journal} hat deine Studie am {date} veröffentlicht. Jetzt kannst du dein Institut selbst führen.",
    "Back to your project": "Zurück zu deinem Projekt",
    "Open Research in the menu to manage your projects.":
      "Öffne Forschung im Menü, um deine Projekte zu verwalten.",
    "Research": "Forschung",
    "Open Research.": "Forschung öffnen.",
    "Open your ongoing project.": "Öffne dein laufendes Projekt.",
    "Open your project": "Projekt öffnen",
    "Select the suggested topic suited to your team.": "Wähle das vorgeschlagene Thema, das zu deinem Team passt.",
    "Suggested topic": "Vorgeschlagenes Thema",
    "Start with this topic.": "Beginne mit diesem Thema.",
    "Check the question, method and cost. The suggested choices are set. When ready, press the highlighted button.":
      "Prüfe Frage, Methode und Kosten. Die vorgeschlagenen Optionen sind gesetzt. Wenn du bereit bist, drücke die markierte Schaltfläche.",
    "Go back to Research.": "Zurück zur Forschung.",
    "Lab notebook": "Laborbuch",
    "Readings arrive here with error bars. The dashed lines show the two possibilities: H1 and H0.":
      "Messungen erscheinen hier mit Fehlerbalken. Die gestrichelten Linien zeigen die zwei Möglichkeiten: H1 und H0.",
    "The project has started. Readings reach the lab notebook as weeks pass. Running costs and salaries are paid every week.":
      "Das Projekt läuft. Messungen erscheinen im Laborbuch, während die Wochen vergehen. Laufkosten und Gehälter werden jede Woche bezahlt.",
    "Got it · next step": "Verstanden · nächster Schritt",
    "Evidence staircase": "Evidenztreppe",
    "The pawn is on {level}. It is not progress; new data can move it down.":
      "Die Figur steht auf {level}. Das ist kein Fortschritt; neue Daten können sie absenken.",
    "The first reading is in. The evidence level is not a progress bar; a new reading can raise it or lower it.":
      "Die erste Messung ist da. Die Evidenzstufe ist kein Fortschrittsbalken; eine neue Messung kann sie heben oder senken.",
    "Strengthen": "Stärken",
    "A shared reading from another institute takes the result beyond one source and counts as independent evidence.":
      "Eine gemeinsame Messung eines anderen Instituts löst das Ergebnis von einer einzigen Quelle und zählt als unabhängige Evidenz.",
    "Open Strengthen": "Stärken öffnen",
    "Strengthen the result": "Ergebnis stärken",
    "Your first result comes from one source. In Strengthen, request a shared reading from another team for {cost}; we will compare the two results.":
      "Dein erstes Ergebnis stammt aus einer Quelle. Fordere unter Stärken für {cost} eine gemeinsame Messung eines anderen Teams an; wir vergleichen beide Ergebnisse.",
    "The referees asked for a revision. You can send it with the existing data.":
      "Die Gutachter verlangen eine Überarbeitung. Du kannst sie mit den vorhandenen Daten einreichen.",
    "Open Publish": "Veröffentlichen öffnen",
    "Journals": "Zeitschriften",
    "Submit to the first journal with the lowest data target. Collection pauses during review.":
      "Reiche bei der ersten Zeitschrift mit dem niedrigsten Datenziel ein. Während der Begutachtung ruht die Datenerhebung.",
    "Your data is ready. Compare the journals and submit to the first one.":
      "Deine Daten sind bereit. Vergleiche die Zeitschriften und reiche bei der ersten ein.",
    "{journal} is reviewing your study. The decision is due {date}. Readings pause during review.":
      "{journal} begutachtet deine Studie. Die Entscheidung kommt am {date}. Während der Begutachtung ruhen die Messungen.",
    "Collect the next result. Expenses are paid each week as the team works. At the target you can submit to a journal.":
      "Hole das nächste Ergebnis. Während das Team arbeitet, werden jede Woche Kosten bezahlt. Am Ziel kannst du bei einer Zeitschrift einreichen.",
  },
  fr: {
    "Proposal": "Proposition",
    "Discipline": "Discipline",
    "All disciplines": "Toutes les disciplines",
    "there is no effect": "il n’y a pas d’effet",
    "speed": "vitesse",
    "measurement uncertainty": "incertitude de mesure",
    "Work rate": "Rythme de travail",
    "scatter": "dispersion",
    "wk": "sem.",
    "Cash runway": "Autonomie de trésorerie",
    "Time estimate": "Estimation de durée",
    "First measurement": "Première mesure",
    "First analysis": "Première analyse",
    "Data target · {n} results": "Objectif de données · {n} résultats",
    "You pay {cost} and start the weekly running cost. Cash runway goes from {from} to {to} weeks.":
      "Tu paies {cost} et lances la dépense hebdomadaire. L’autonomie de trésorerie passe de {from} à {to} semaines.",
    "Start the project": "Lancer le projet",
    "Take the first reading": "Obtenir la première mesure",
    "Read the evidence level": "Lire le niveau de preuve",
    "Reach {n} readings": "Atteindre {n} mesures",
    "Reach {n} readings · {have}/{n}": "Atteindre {n} mesures · {have}/{n}",
    "Choose a journal and submit": "Choisir une revue et soumettre",
    "Wait for the referees": "Attendre les rapporteurs",
    "Your first paper is published": "Ton premier article est publié",
    "My first paper · step {n}/{total}": "Mon premier article · étape {n}/{total}",
    "Guide: My first paper": "Guide : mon premier article",
    "guide": "guide",
    "Expand guide": "Ouvrir le guide",
    "Minimise guide": "Réduire le guide",
    "Switch to free play": "Passer au jeu libre",
    "My goals": "Mes objectifs",
    "Finish tutorial": "Terminer le tutoriel",
    "Published": "Publié",
    "Complete": "Terminé",
    "This week": "Cette semaine",
    "cash": "trésorerie",
    "{n} new readings": "{n} nouvelles mesures",
    "{n} new analyses": "{n} nouvelles analyses",
    "Your team": "Ton équipe",
    "Shared reading": "Mesure partagée",
    "This step is unavailable. Switch to free play to continue.":
      "Cette étape n’est pas disponible. Passe au jeu libre pour continuer.",
    "{journal} published your study on {date}. You can now run your institute.":
      "{journal} a publié ton étude le {date}. Tu peux maintenant diriger ton institut.",
    "Back to your project": "Retour à ton projet",
    "Open Research in the menu to manage your projects.": "Ouvre Recherche dans le menu pour gérer tes projets.",
    "Research": "Recherche",
    "Open Research.": "Ouvre Recherche.",
    "Open your ongoing project.": "Ouvre ton projet en cours.",
    "Open your project": "Ouvrir ton projet",
    "Select the suggested topic suited to your team.": "Choisis le sujet suggéré adapté à ton équipe.",
    "Suggested topic": "Sujet suggéré",
    "Start with this topic.": "Commence par ce sujet.",
    "Check the question, method and cost. The suggested choices are set. When ready, press the highlighted button.":
      "Vérifie la question, la méthode et la dépense. Les choix suggérés sont prêts. Quand tu es prêt, appuie sur le bouton mis en évidence.",
    "Go back to Research.": "Retourne à Recherche.",
    "Lab notebook": "Cahier de laboratoire",
    "Readings arrive here with error bars. The dashed lines show the two possibilities: H1 and H0.":
      "Les mesures arrivent ici avec leurs barres d’erreur. Les lignes pointillées montrent les deux possibilités : H1 et H0.",
    "The project has started. Readings reach the lab notebook as weeks pass. Running costs and salaries are paid every week.":
      "Le projet a commencé. Les mesures arrivent dans le cahier au fil des semaines. Les dépenses et les salaires sont payés chaque semaine.",
    "Got it · next step": "Compris · étape suivante",
    "Evidence staircase": "Escalier de preuve",
    "The pawn is on {level}. It is not progress; new data can move it down.":
      "Le pion est sur {level}. Ce n’est pas une progression ; de nouvelles données peuvent le faire descendre.",
    "The first reading is in. The evidence level is not a progress bar; a new reading can raise it or lower it.":
      "La première mesure est arrivée. Le niveau de preuve n’est pas une barre de progression ; une nouvelle mesure peut le monter ou le baisser.",
    "Strengthen": "Renforcer",
    "A shared reading from another institute takes the result beyond one source and counts as independent evidence.":
      "Une mesure partagée d’un autre institut sort le résultat d’une source unique et compte comme preuve indépendante.",
    "Open Strengthen": "Ouvrir Renforcer",
    "Strengthen the result": "Renforcer le résultat",
    "Your first result comes from one source. In Strengthen, request a shared reading from another team for {cost}; we will compare the two results.":
      "Ton premier résultat vient d’une seule source. Dans Renforcer, demande une mesure partagée à une autre équipe pour {cost} ; nous comparerons les deux résultats.",
    "The referees asked for a revision. You can send it with the existing data.":
      "Les rapporteurs demandent une révision. Tu peux l’envoyer avec les données existantes.",
    "Open Publish": "Ouvrir Publier",
    "Journals": "Revues",
    "Submit to the first journal with the lowest data target. Collection pauses during review.":
      "Soumets à la première revue, celle qui demande le moins de données. La collecte s’arrête pendant l’évaluation.",
    "Your data is ready. Compare the journals and submit to the first one.":
      "Tes données sont prêtes. Compare les revues et soumets à la première.",
    "{journal} is reviewing your study. The decision is due {date}. Readings pause during review.":
      "{journal} évalue ton étude. La décision est attendue le {date}. Les mesures s’arrêtent pendant l’évaluation.",
    "Collect the next result. Expenses are paid each week as the team works. At the target you can submit to a journal.":
      "Obtiens le résultat suivant. Les dépenses sont payées chaque semaine pendant que l’équipe travaille. À l’objectif, tu peux soumettre à une revue.",
  },
  es: {
    "Proposal": "Propuesta",
    "Discipline": "Disciplina",
    "All disciplines": "Todas las disciplinas",
    "there is no effect": "no hay efecto",
    "speed": "velocidad",
    "measurement uncertainty": "incertidumbre de medida",
    "Work rate": "Ritmo de trabajo",
    "scatter": "dispersión",
    "wk": "sem.",
    "Cash runway": "Autonomía de caja",
    "Time estimate": "Estimación de tiempo",
    "First measurement": "Primera medición",
    "First analysis": "Primer análisis",
    "Data target · {n} results": "Objetivo de datos · {n} resultados",
    "You pay {cost} and start the weekly running cost. Cash runway goes from {from} to {to} weeks.":
      "Pagas {cost} y empiezas el coste semanal. La autonomía de caja pasa de {from} a {to} semanas.",
    "Start the project": "Iniciar el proyecto",
    "Take the first reading": "Obtener la primera medición",
    "Read the evidence level": "Leer el nivel de evidencia",
    "Reach {n} readings": "Alcanzar {n} mediciones",
    "Reach {n} readings · {have}/{n}": "Alcanzar {n} mediciones · {have}/{n}",
    "Choose a journal and submit": "Elegir revista y enviar",
    "Wait for the referees": "Esperar a los revisores",
    "Your first paper is published": "Tu primer artículo está publicado",
    "My first paper · step {n}/{total}": "Mi primer artículo · paso {n}/{total}",
    "Guide: My first paper": "Guía: mi primer artículo",
    "guide": "guía",
    "Expand guide": "Abrir la guía",
    "Minimise guide": "Minimizar la guía",
    "Switch to free play": "Pasar al juego libre",
    "My goals": "Mis objetivos",
    "Finish tutorial": "Terminar el tutorial",
    "Published": "Publicado",
    "Complete": "Completado",
    "This week": "Esta semana",
    "cash": "caja",
    "{n} new readings": "{n} mediciones nuevas",
    "{n} new analyses": "{n} análisis nuevos",
    "Your team": "Tu equipo",
    "Shared reading": "Medición compartida",
    "This step is unavailable. Switch to free play to continue.":
      "Este paso no está disponible. Pasa al juego libre para continuar.",
    "{journal} published your study on {date}. You can now run your institute.":
      "{journal} publicó tu estudio el {date}. Ya puedes dirigir tu instituto.",
    "Back to your project": "Volver a tu proyecto",
    "Open Research in the menu to manage your projects.": "Abre Investigación en el menú para gestionar tus proyectos.",
    "Research": "Investigación",
    "Open Research.": "Abre Investigación.",
    "Open your ongoing project.": "Abre tu proyecto en curso.",
    "Open your project": "Abrir tu proyecto",
    "Select the suggested topic suited to your team.": "Elige el tema sugerido que encaja con tu equipo.",
    "Suggested topic": "Tema sugerido",
    "Start with this topic.": "Empieza con este tema.",
    "Check the question, method and cost. The suggested choices are set. When ready, press the highlighted button.":
      "Revisa la pregunta, el método y el coste. Las opciones sugeridas están listas. Cuando quieras, pulsa el botón resaltado.",
    "Go back to Research.": "Vuelve a Investigación.",
    "Lab notebook": "Cuaderno de laboratorio",
    "Readings arrive here with error bars. The dashed lines show the two possibilities: H1 and H0.":
      "Las mediciones llegan aquí con barras de error. Las líneas discontinuas muestran las dos posibilidades: H1 y H0.",
    "The project has started. Readings reach the lab notebook as weeks pass. Running costs and salaries are paid every week.":
      "El proyecto ha comenzado. Las mediciones llegan al cuaderno con el paso de las semanas. Los costes y salarios se pagan cada semana.",
    "Got it · next step": "Entendido · siguiente paso",
    "Evidence staircase": "Escalera de evidencia",
    "The pawn is on {level}. It is not progress; new data can move it down.":
      "La ficha está en {level}. No es progreso; nuevos datos pueden bajarla.",
    "The first reading is in. The evidence level is not a progress bar; a new reading can raise it or lower it.":
      "Llegó la primera medición. El nivel de evidencia no es una barra de progreso; una nueva medición puede subirlo o bajarlo.",
    "Strengthen": "Reforzar",
    "A shared reading from another institute takes the result beyond one source and counts as independent evidence.":
      "Una medición compartida de otro instituto saca el resultado de una única fuente y cuenta como evidencia independiente.",
    "Open Strengthen": "Abrir Reforzar",
    "Strengthen the result": "Reforzar el resultado",
    "Your first result comes from one source. In Strengthen, request a shared reading from another team for {cost}; we will compare the two results.":
      "Tu primer resultado viene de una sola fuente. En Reforzar, pide una medición compartida a otro equipo por {cost}; compararemos los dos resultados.",
    "The referees asked for a revision. You can send it with the existing data.":
      "Los revisores piden una revisión. Puedes enviarla con los datos existentes.",
    "Open Publish": "Abrir Publicar",
    "Journals": "Revistas",
    "Submit to the first journal with the lowest data target. Collection pauses during review.":
      "Envía a la primera revista, la de menor objetivo de datos. La recogida se detiene durante la revisión.",
    "Your data is ready. Compare the journals and submit to the first one.":
      "Tus datos están listos. Compara las revistas y envía a la primera.",
    "{journal} is reviewing your study. The decision is due {date}. Readings pause during review.":
      "{journal} está revisando tu estudio. La decisión llegará el {date}. Las mediciones se detienen durante la revisión.",
    "Collect the next result. Expenses are paid each week as the team works. At the target you can submit to a journal.":
      "Obtén el siguiente resultado. Los gastos se pagan cada semana mientras el equipo trabaja. Al llegar al objetivo puedes enviar a una revista.",
  },
  nl: {
    "Proposal": "Voorstel",
    "Discipline": "Discipline",
    "All disciplines": "Alle disciplines",
    "there is no effect": "er is geen effect",
    "speed": "tempo",
    "measurement uncertainty": "meetonzekerheid",
    "Work rate": "Werktempo",
    "scatter": "spreiding",
    "wk": "wk",
    "Cash runway": "Kasreikwijdte",
    "Time estimate": "Tijdsschatting",
    "First measurement": "Eerste meting",
    "First analysis": "Eerste analyse",
    "Data target · {n} results": "Datadoel · {n} resultaten",
    "You pay {cost} and start the weekly running cost. Cash runway goes from {from} to {to} weeks.":
      "Je betaalt {cost} en start de wekelijkse kosten. De kasreikwijdte gaat van {from} naar {to} weken.",
    "Start the project": "Project starten",
    "Take the first reading": "Eerste meting verkrijgen",
    "Read the evidence level": "Bewijsniveau lezen",
    "Reach {n} readings": "{n} metingen bereiken",
    "Reach {n} readings · {have}/{n}": "{n} metingen bereiken · {have}/{n}",
    "Choose a journal and submit": "Tijdschrift kiezen en indienen",
    "Wait for the referees": "Wachten op de beoordelaars",
    "Your first paper is published": "Je eerste artikel is gepubliceerd",
    "My first paper · step {n}/{total}": "Mijn eerste artikel · stap {n}/{total}",
    "Guide: My first paper": "Gids: mijn eerste artikel",
    "guide": "gids",
    "Expand guide": "Gids openen",
    "Minimise guide": "Gids verkleinen",
    "Switch to free play": "Naar vrij spel",
    "My goals": "Mijn doelen",
    "Finish tutorial": "Tutorial afronden",
    "Published": "Gepubliceerd",
    "Complete": "Voltooid",
    "This week": "Deze week",
    "cash": "kas",
    "{n} new readings": "{n} nieuwe metingen",
    "{n} new analyses": "{n} nieuwe analyses",
    "Your team": "Je team",
    "Shared reading": "Gedeelde meting",
    "This step is unavailable. Switch to free play to continue.":
      "Deze stap is niet beschikbaar. Ga naar vrij spel om verder te gaan.",
    "{journal} published your study on {date}. You can now run your institute.":
      "{journal} publiceerde je studie op {date}. Nu kun je je instituut zelf leiden.",
    "Back to your project": "Terug naar je project",
    "Open Research in the menu to manage your projects.": "Open Onderzoek in het menu om je projecten te beheren.",
    "Research": "Onderzoek",
    "Open Research.": "Open Onderzoek.",
    "Open your ongoing project.": "Open je lopende project.",
    "Open your project": "Je project openen",
    "Select the suggested topic suited to your team.": "Kies het voorgestelde onderwerp dat bij je team past.",
    "Suggested topic": "Voorgesteld onderwerp",
    "Start with this topic.": "Begin met dit onderwerp.",
    "Check the question, method and cost. The suggested choices are set. When ready, press the highlighted button.":
      "Controleer vraag, methode en kosten. De voorgestelde keuzes staan klaar. Druk als je klaar bent op de gemarkeerde knop.",
    "Go back to Research.": "Ga terug naar Onderzoek.",
    "Lab notebook": "Labjournaal",
    "Readings arrive here with error bars. The dashed lines show the two possibilities: H1 and H0.":
      "Metingen verschijnen hier met foutbalken. De stippellijnen tonen de twee mogelijkheden: H1 en H0.",
    "The project has started. Readings reach the lab notebook as weeks pass. Running costs and salaries are paid every week.":
      "Het project is gestart. Metingen komen in het labjournaal naarmate de weken verstrijken. Kosten en salarissen worden elke week betaald.",
    "Got it · next step": "Begrepen · volgende stap",
    "Evidence staircase": "Bewijstrap",
    "The pawn is on {level}. It is not progress; new data can move it down.":
      "De pion staat op {level}. Dat is geen voortgang; nieuwe gegevens kunnen hem laten zakken.",
    "The first reading is in. The evidence level is not a progress bar; a new reading can raise it or lower it.":
      "De eerste meting is binnen. Het bewijsniveau is geen voortgangsbalk; een nieuwe meting kan het verhogen of verlagen.",
    "Strengthen": "Versterken",
    "A shared reading from another institute takes the result beyond one source and counts as independent evidence.":
      "Een gedeelde meting van een ander instituut haalt het resultaat los van één bron en telt als onafhankelijk bewijs.",
    "Open Strengthen": "Versterken openen",
    "Strengthen the result": "Het resultaat versterken",
    "Your first result comes from one source. In Strengthen, request a shared reading from another team for {cost}; we will compare the two results.":
      "Je eerste resultaat komt uit één bron. Vraag onder Versterken voor {cost} een gedeelde meting aan bij een ander team; we vergelijken beide resultaten.",
    "The referees asked for a revision. You can send it with the existing data.":
      "De beoordelaars vragen een revisie. Je kunt die met de bestaande gegevens indienen.",
    "Open Publish": "Publiceren openen",
    "Journals": "Tijdschriften",
    "Submit to the first journal with the lowest data target. Collection pauses during review.":
      "Dien in bij het eerste tijdschrift met het laagste datadoel. Tijdens de beoordeling stopt het verzamelen.",
    "Your data is ready. Compare the journals and submit to the first one.":
      "Je gegevens zijn klaar. Vergelijk de tijdschriften en dien in bij het eerste.",
    "{journal} is reviewing your study. The decision is due {date}. Readings pause during review.":
      "{journal} beoordeelt je studie. Het besluit volgt op {date}. Tijdens de beoordeling stoppen de metingen.",
    "Collect the next result. Expenses are paid each week as the team works. At the target you can submit to a journal.":
      "Haal het volgende resultaat. Kosten worden elke week betaald terwijl het team werkt. Bij het doel kun je bij een tijdschrift indienen.",
  },
  it: {
    "Proposal": "Proposta",
    "Discipline": "Disciplina",
    "All disciplines": "Tutte le discipline",
    "there is no effect": "non c’è effetto",
    "speed": "velocità",
    "measurement uncertainty": "incertezza di misura",
    "Work rate": "Ritmo di lavoro",
    "scatter": "dispersione",
    "wk": "sett.",
    "Cash runway": "Autonomia di cassa",
    "Time estimate": "Stima dei tempi",
    "First measurement": "Prima misura",
    "First analysis": "Prima analisi",
    "Data target · {n} results": "Obiettivo dati · {n} risultati",
    "You pay {cost} and start the weekly running cost. Cash runway goes from {from} to {to} weeks.":
      "Paghi {cost} e avvii il costo settimanale. L’autonomia di cassa passa da {from} a {to} settimane.",
    "Start the project": "Avvia il progetto",
    "Take the first reading": "Ottieni la prima misura",
    "Read the evidence level": "Leggi il livello di evidenza",
    "Reach {n} readings": "Raggiungi {n} misure",
    "Reach {n} readings · {have}/{n}": "Raggiungi {n} misure · {have}/{n}",
    "Choose a journal and submit": "Scegli una rivista e invia",
    "Wait for the referees": "Attendi i revisori",
    "Your first paper is published": "Il tuo primo articolo è pubblicato",
    "My first paper · step {n}/{total}": "Il mio primo articolo · passo {n}/{total}",
    "Guide: My first paper": "Guida: il mio primo articolo",
    "guide": "guida",
    "Expand guide": "Apri la guida",
    "Minimise guide": "Riduci la guida",
    "Switch to free play": "Passa al gioco libero",
    "My goals": "I miei obiettivi",
    "Finish tutorial": "Termina il tutorial",
    "Published": "Pubblicato",
    "Complete": "Completato",
    "This week": "Questa settimana",
    "cash": "cassa",
    "{n} new readings": "{n} nuove misure",
    "{n} new analyses": "{n} nuove analisi",
    "Your team": "Il tuo team",
    "Shared reading": "Misura condivisa",
    "This step is unavailable. Switch to free play to continue.":
      "Questo passo non è disponibile. Passa al gioco libero per continuare.",
    "{journal} published your study on {date}. You can now run your institute.":
      "{journal} ha pubblicato il tuo studio il {date}. Ora puoi guidare il tuo istituto.",
    "Back to your project": "Torna al tuo progetto",
    "Open Research in the menu to manage your projects.": "Apri Ricerca nel menu per gestire i tuoi progetti.",
    "Research": "Ricerca",
    "Open Research.": "Apri Ricerca.",
    "Open your ongoing project.": "Apri il tuo progetto in corso.",
    "Open your project": "Apri il tuo progetto",
    "Select the suggested topic suited to your team.": "Scegli l’argomento suggerito adatto al tuo team.",
    "Suggested topic": "Argomento suggerito",
    "Start with this topic.": "Inizia con questo argomento.",
    "Check the question, method and cost. The suggested choices are set. When ready, press the highlighted button.":
      "Controlla domanda, metodo e costo. Le scelte suggerite sono pronte. Quando sei pronto, premi il pulsante evidenziato.",
    "Go back to Research.": "Torna a Ricerca.",
    "Lab notebook": "Quaderno di laboratorio",
    "Readings arrive here with error bars. The dashed lines show the two possibilities: H1 and H0.":
      "Le misure arrivano qui con le barre d’errore. Le linee tratteggiate mostrano le due possibilità: H1 e H0.",
    "The project has started. Readings reach the lab notebook as weeks pass. Running costs and salaries are paid every week.":
      "Il progetto è partito. Le misure arrivano nel quaderno con il passare delle settimane. Costi e stipendi si pagano ogni settimana.",
    "Got it · next step": "Capito · passo successivo",
    "Evidence staircase": "Scala dell’evidenza",
    "The pawn is on {level}. It is not progress; new data can move it down.":
      "La pedina è su {level}. Non è un progresso; nuovi dati possono farla scendere.",
    "The first reading is in. The evidence level is not a progress bar; a new reading can raise it or lower it.":
      "È arrivata la prima misura. Il livello di evidenza non è una barra di avanzamento; una nuova misura può alzarlo o abbassarlo.",
    "Strengthen": "Rafforza",
    "A shared reading from another institute takes the result beyond one source and counts as independent evidence.":
      "Una misura condivisa di un altro istituto porta il risultato oltre una sola fonte e conta come evidenza indipendente.",
    "Open Strengthen": "Apri Rafforza",
    "Strengthen the result": "Rafforza il risultato",
    "Your first result comes from one source. In Strengthen, request a shared reading from another team for {cost}; we will compare the two results.":
      "Il tuo primo risultato viene da una sola fonte. In Rafforza chiedi una misura condivisa a un altro team per {cost}; confronteremo i due risultati.",
    "The referees asked for a revision. You can send it with the existing data.":
      "I revisori chiedono una revisione. Puoi inviarla con i dati esistenti.",
    "Open Publish": "Apri Pubblica",
    "Journals": "Riviste",
    "Submit to the first journal with the lowest data target. Collection pauses during review.":
      "Invia alla prima rivista, quella con l’obiettivo di dati più basso. La raccolta si ferma durante la revisione.",
    "Your data is ready. Compare the journals and submit to the first one.":
      "I tuoi dati sono pronti. Confronta le riviste e invia alla prima.",
    "{journal} is reviewing your study. The decision is due {date}. Readings pause during review.":
      "{journal} sta esaminando il tuo studio. La decisione arriverà il {date}. Le misure si fermano durante la revisione.",
    "Collect the next result. Expenses are paid each week as the team works. At the target you can submit to a journal.":
      "Ottieni il risultato successivo. Le spese si pagano ogni settimana mentre il team lavora. All’obiettivo puoi inviare a una rivista.",
  },
};
