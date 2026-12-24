import type { ExtraLang, PhraseTable } from "../types";

/** Names of this feature's news and ledger kinds, as "Türkçe|English". */
export const storiesLabels: Record<string, string> = {
  story: "Kararını bekleyen bir haber geldi|News has come that needs your decision",
  storyEcho: "Eski bir kararının sonucu geldi|An old decision of yours has caught up with you",
  storyLapsed: "Yanıt süresi doldu, konu sensiz kapandı|Time ran out and the matter was settled without you",
  storyCash: "Hikâyelerden gelir ve gider|Income and costs from stories",
};

/** English half, then German, French, Spanish, Dutch, Italian. The stories themselves are in text/. */
const ROWS: [string, string, string, string, string, string][] = [
  ["News has come that needs your decision", "Eine Nachricht wartet auf Ihre Entscheidung", "Une nouvelle attend votre décision", "Ha llegado una noticia que espera tu decisión", "Er is nieuws dat op je beslissing wacht", "È arrivata una notizia che aspetta la tua decisione"],
  ["An old decision of yours has caught up with you", "Eine alte Entscheidung holt Sie ein", "Une ancienne décision vous rattrape", "Una vieja decisión tuya ha tenido consecuencias", "Een oude beslissing van je krijgt een vervolg", "Una tua vecchia decisione ha avuto un seguito"],
  ["Time ran out and the matter was settled without you", "Die Frist ist abgelaufen, die Sache wurde ohne Sie entschieden", "Le délai est passé, l’affaire s’est réglée sans vous", "Se acabó el plazo y el asunto se resolvió sin ti", "De termijn is verstreken, de zaak is zonder jou geregeld", "Il termine è scaduto e la questione si è chiusa senza di te"],
  ["Income and costs from stories", "Einnahmen und Ausgaben aus Geschichten", "Recettes et dépenses liées aux histoires", "Ingresos y gastos de las historias", "Inkomsten en uitgaven uit verhalen", "Entrate e spese legate alle storie"],
  ["A message · Respond", "Eine Nachricht · Antworten", "Un message · Répondre", "Un mensaje · Responder", "Een bericht · Antwoorden", "Un messaggio · Rispondi"],
  ["Letter", "Brief", "Lettre", "Carta", "Brief", "Lettera"],
  ["Telegram", "Telegramm", "Télégramme", "Telegrama", "Telegram", "Telegramma"],
  ["From the newspaper", "Aus der Zeitung", "Dans le journal", "Del periódico", "Uit de krant", "Dal giornale"],
  ["Internal note", "Interne Notiz", "Note interne", "Nota interna", "Interne notitie", "Nota interna"],
  ["E-mail", "E-Mail", "E-mail", "Correo electrónico", "E-mail", "E-mail"],
  ["Stories", "Geschichten", "Histoires", "Historias", "Verhalen", "Storie"],
  ["All stories", "Alle Geschichten", "Toutes les histoires", "Todas las historias", "Alle verhalen", "Tutte le storie"],
  ["ongoing", "läuft noch", "en cours", "en curso", "loopt nog", "in corso"],
  ["Waiting for your decision", "Wartet auf Ihre Entscheidung", "En attente de votre décision", "Espera tu decisión", "Wacht op je beslissing", "In attesa della tua decisione"],
  ["Read and decide", "Lesen und entscheiden", "Lire et décider", "Leer y decidir", "Lezen en beslissen", "Leggi e decidi"],
  ["Your decision", "Ihre Entscheidung", "Votre décision", "Tu decisión", "Je beslissing", "La tua decisione"],
  ["You did not answer, so this stood", "Sie haben nicht geantwortet, es galt", "Sans réponse de votre part, il est resté", "No respondiste, así que valió", "Je antwoordde niet, dus dit gold", "Non hai risposto, è valso"],
  ["Deadline", "Frist", "Dernier jour", "Último día", "Laatste dag", "Ultimo giorno"],
  ["If you do not answer, this will stand", "Ohne Ihre Antwort gilt", "Sans réponse de votre part, ce sera", "Si no respondes, valdrá", "Als je niet antwoordt, geldt", "Se non rispondi, varrà"],
  ["No cost today", "Heute ohne Kosten", "Rien à payer aujourd’hui", "Hoy no cuesta nada", "Vandaag geen kosten", "Oggi non costa nulla"],
  ["May matter later", "Kann später eine Rolle spielen", "Peut compter plus tard", "Puede influir más adelante", "Kan later meespelen", "Potrà contare in futuro"],
  ["a new decision", "eine neue Entscheidung", "une nouvelle décision", "una nueva decisión", "een nieuwe beslissing", "una nuova decisione"],
  ["money", "Geld", "l’argent", "dinero", "geld", "denaro"],
  ["reputation", "Ruf", "la réputation", "reputación", "reputatie", "reputazione"],
  ["the team", "das Team", "l’équipe", "el equipo", "het team", "la squadra"],
  ["this person", "diese Person", "cette personne", "esta persona", "deze persoon", "questa persona"],
  ["Not enough money.", "Das Geld reicht nicht.", "Il n’y a pas assez d’argent.", "No hay dinero suficiente.", "Er is niet genoeg geld.", "Il denaro non basta."],
  ["Reputation", "Ruf", "Réputation", "Reputación", "Reputatie", "Reputazione"],
  ["Team motivation", "Motivation des Teams", "Motivation de l’équipe", "Motivación del equipo", "Motivatie van het team", "Motivazione della squadra"],
  ["Team fatigue", "Erschöpfung des Teams", "Fatigue de l’équipe", "Cansancio del equipo", "Vermoeidheid van het team", "Stanchezza della squadra"],
  ["Motivation", "Motivation", "Motivation", "Motivación", "Motivatie", "Motivazione"],
  ["Fatigue", "Erschöpfung", "Fatigue", "Cansancio", "Vermoeidheid", "Stanchezza"],
  ["Loyalty", "Loyalität", "Loyauté", "Lealtad", "Loyaliteit", "Lealtà"],
  ["Fame", "Ansehen", "Renommée", "Fama", "Faam", "Fama"],
  ["Skill", "Können", "Compétence", "Habilidad", "Vaardigheid", "Abilità"],
  ["This story is not over yet.", "Diese Geschichte ist noch nicht zu Ende.", "Cette histoire n’est pas terminée.", "Esta historia no termina aquí.", "Dit verhaal is nog niet afgelopen.", "Questa storia non finisce qui."],
  ["Back to work", "Zurück an die Arbeit", "Au travail", "Volver al trabajo", "Weer aan het werk", "Torna al lavoro"],
  ["News of an old decision", "Neues von einer alten Entscheidung", "Des nouvelles d’une ancienne décision", "Noticias de una vieja decisión", "Nieuws over een oude beslissing", "Notizie di una vecchia decisione"],
  ["Time to answer ran out", "Die Antwortfrist ist abgelaufen", "Le délai de réponse est passé", "Se acabó el plazo para responder", "De antwoordtermijn is verstreken", "Il termine per rispondere è scaduto"],
  ["File it away", "Ablegen", "Classer", "Archivar", "Opbergen", "Archivia"],
  ["Close", "Schließen", "Fermer", "Cerrar", "Sluiten", "Chiudi"],
  ["{who} left the team before a decision was made, and the matter was closed.", "{who} hat das Team verlassen, bevor entschieden wurde. Die Sache war damit erledigt.", "{who} a quitté l’équipe avant toute décision, et l’affaire a été close.", "{who} dejó el equipo antes de que se decidiera, y el asunto se cerró.", "{who} verliet het team voor er een beslissing viel, en de zaak werd gesloten.", "{who} ha lasciato la squadra prima della decisione, e la questione si è chiusa."],
];

const LANGS: ExtraLang[] = ["de", "fr", "es", "nl", "it"];
/** German, French, Spanish, Dutch and Italian texts, keyed by the English half. */
export const storiesPhrases = Object.fromEntries(
  LANGS.map((lang, i) => [lang, Object.fromEntries(ROWS.map(([en, ...rest]) => [en, rest[i]]))]),
) as PhraseTable;
