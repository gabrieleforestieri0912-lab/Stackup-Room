// Contenuti estesi delle guide: pratici e diretti, per giovani founder.
// Stile: cosa fare, come farlo, cosa evitare. I numeri sono regole pratiche
// o esempi, non statistiche: se un dato non è verificabile, non lo scriviamo.

export interface GuideStep {
  title: string;
  detail: string;
  action: string;
}

export interface GuideContent {
  slug: string;
  title: string;
  desc: string;
  intro: string[];
  steps: GuideStep[];
  mistakes: string[];
  checklist: string[];
}

export const GUIDES_CONTENT: Record<string, GuideContent> = {
  'validare-idea': {
    slug: 'validare-idea',
    title: "Validare un'idea",
    desc: 'Non serve l’idea del secolo. Serve un problema reale che puoi risolvere.',
    intro: [
      'Validare vuol dire rispondere a una domanda: c’è qualcuno con un problema abbastanza fastidioso da pagare per toglierselo? Logo, stack e nome vengono dopo.',
      'Regola di partenza: niente codice finché non hai parlato con almeno 5 potenziali utenti e non hai visto almeno un segnale di pagamento (pre-ordine, lettera d’intenti, carta lasciata per una prova).',
    ],
    steps: [
      {
        title: 'Scrivi il problema in una frase misurabile',
        detail: 'Usa questo schema: “Aiuto [utente specifico] a [risultato] in [tempo], invece di [alternativa attuale]”. Se non riesci a riempire le parentesi, il problema è ancora troppo vago. Un esempio: “Aiuto i commercialisti con meno di 10 dipendenti a chiudere la prima nota in 2 ore invece di 2 giorni”.',
        action: 'Scrivi 3 versioni della frase. Tieni quella che un utente ripeterebbe a un collega.',
      },
      {
        title: 'Trova 5 persone con quel problema in 48 ore',
        detail: 'Cercale nelle community di settore, su Reddit, nei gruppi Telegram o Discord, su LinkedIn con un messaggio breve. Non chiedere “ti piace la mia idea?”: chiedi “come fai X oggi? quanto ti costa in tempo o in soldi?”. Sulle idee le persone tendono a essere gentili, sui propri costi molto meno.',
        action: 'Fissa 5 call da 20 minuti. Se registri, chiedi il permesso. Annota i costi che ti citano.',
      },
      {
        title: 'Cerca il segnale di pagamento, non i complimenti',
        detail: 'I segnali vanno dal più debole al più forte. “Bella idea” non vale niente. “Lo proverei” vale poco. “Ti pagherei 20€ al mese se esistesse” è già qualcosa. Una carta lasciata per la prova o un pre-ordine è il segnale che conta davvero. Se nessuno è disposto a pagare, il problema non è abbastanza sentito.',
        action: 'Chiudi ogni call con: “se esistesse domani a X€ al mese, lo compreresti? posso segnarti per la prova?”.',
      },
      {
        title: 'Stima il mercato con i conti della serva',
        detail: 'Le slide con TAM, SAM e SOM a questo punto non servono. Fai un conto: clienti che riesci davvero a raggiungere × prezzo mensile × 12. Con 100 clienti a 30€ al mese sono 36.000€ l’anno, prima di costi e tasse. Chiediti se ti basta per andare avanti: non devi conquistare il mondo.',
        action: 'Fai il conto su un foglio. Se lo scenario realistico non ti convince, cambia idea adesso, quando non ti costa niente.',
      },
      {
        title: 'Riduci tutto a qualcosa che rilasci in 2-4 settimane',
        detail: 'Togli tutto tranne la cosa che elimina il problema. Le funzioni “carine” arrivano dopo, sulla base di quello che chiede chi paga. Un MVP può essere brutto, basta che risolva un problema vero.',
        action: 'Elenca 10 funzioni e tienine 2. Le altre 8 vanno in una lista “dopo i primi 10 clienti paganti”.',
      },
      {
        title: 'Decidi con una soglia fissata prima',
        detail: 'Prima di iniziare scrivi la regola, per esempio: “vado avanti solo se 3 persone su 5 danno un segnale di pagamento”. Senza soglia finirai per giustificare qualsiasi risultato. La validazione serve a scartare in fretta le idee deboli, non a confermare quella a cui sei affezionato.',
        action: 'Scrivi la soglia prima della prima call e rispettala.',
      },
    ],
    mistakes: [
      'Chiedere un parere ad amici e parenti: diranno quasi sempre che è bella.',
      'Costruire per 3 mesi prima di parlare con un utente.',
      'Confondere “lo userei gratis” con “lo pagherei”.',
      'Validare la soluzione invece del problema (“ti piace questo bottone?”).',
      'Allargare il target (“serve a tutti”) invece di restringerlo.',
    ],
    checklist: [
      'Problema scritto in una frase misurabile',
      '5 conversazioni fatte',
      'Costi attuali degli utenti annotati (in euro o in ore)',
      'Segnali di pagamento contati rispetto alla soglia',
      'Conto realistico: clienti × prezzo × 12',
      'MVP ridotto a 2 funzioni, da rilasciare in 2-4 settimane',
    ],
  },
  'scegliere-stack': {
    slug: 'scegliere-stack',
    title: 'Scegliere lo stack',
    desc: 'Non serve un’architettura enterprise. Scegli strumenti che ti fanno arrivare online in fretta.',
    intro: [
      'Per chi costruisce da solo lo stack giusto è quello che conosci già e che ti permette di pubblicare oggi. Ogni tecnologia nuova costa settimane. Meglio uno strumento noioso e collaudato di uno nuovo e interessante.',
      'Uno stack di partenza ragionevole: Next.js (frontend e API), Supabase (database, auth, storage), Vercel (deploy), Stripe (pagamenti), Resend (email). Copre bene la maggior parte dei SaaS semplici. Piani gratuiti, limiti e prezzi di questi servizi cambiano spesso: controllali sui loro siti prima di scegliere.',
    ],
    steps: [
      {
        title: 'Frontend e backend nello stesso progetto',
        detail: 'Next.js con App Router e route API: un repository, un deploy, niente CORS da configurare, niente due codebase da tenere allineate. Un backend separato (FastAPI, Express) ha senso quando hai carichi particolari: job pesanti, websocket, modelli ML tuoi.',
        action: 'Parti con un unico progetto Next.js. Separa un servizio solo quando un limite concreto ti obbliga.',
      },
      {
        title: 'Database: un Postgres gestito',
        detail: 'Supabase ti dà Postgres, auth, storage e realtime in pochi minuti. Neon è un’altra opzione valida se ti serve solo il database. Evita Mongo scelto “perché è facile”: in un SaaS a pagamento prima o poi servono relazioni e transazioni. Controlla cosa include il tuo piano sui backup: nei piani gratuiti spesso sono limitati o assenti.',
        action: 'Crea il progetto, verifica come funzionano i backup nel tuo piano e usa migrazioni SQL versionate fin dal primo giorno.',
      },
      {
        title: 'Auth: non scriverla da solo',
        detail: 'Hash delle password, reset, sessioni, OAuth, rate limiting: ogni pezzo è un possibile buco di sicurezza. Supabase Auth o Clerk coprono questi casi. Integrarli richiede un pomeriggio, rifarli da zero molto di più.',
        action: 'Integra il provider, prova registrazione, login, logout e recupero password, attiva la RLS sulle tabelle con dati degli utenti.',
      },
      {
        title: 'AI: un provider, un modello, un budget',
        detail: 'Scegli un provider (diretto o tramite aggregatore) e un modello di default. Imposta da subito un limite di spesa, un max_tokens adatto al tuo caso, un timeout e un messaggio d’errore onesto. I costi delle API crescono senza che te ne accorga: registra i token di ogni richiesta dal primo giorno.',
        action: 'Imposta un avviso di spesa e un interruttore (feature flag) che spegne le funzioni AI senza fare un deploy.',
      },
      {
        title: 'Pagamenti: Stripe Checkout e webhook',
        detail: 'Non costruire un sistema di billing tuo: Stripe Checkout gestisce carte, 3D Secure e autenticazione forte richiesta in Europa. Tu gestisci il webhook checkout.session.completed per sbloccare l’accesso, ignorando gli eventi già ricevuti (Stripe ritenta l’invio se non risponde). Prezzi e piani si leggono dal tuo database, mai dal client. Le ricevute di Stripe non sostituiscono la fattura elettronica italiana: chiedi al tuo commercialista come gestirla.',
        action: 'In modalità test prova tutto il giro: pagamento, webhook, accesso sbloccato, rimborso.',
      },
      {
        title: 'Deploy e dominio: la strada più corta',
        detail: 'Frontend su Vercel collegato a GitHub (ogni push fa un deploy), DNS su Vercel o Cloudflare, HTTPS automatico. Per il monitoraggio basta all’inizio Sentry per gli errori e un controllo di uptime esterno. Niente Kubernetes e niente VPS da amministrare: il tempo ti serve per il prodotto.',
        action: 'Pubblica oggi una pagina “in arrivo”: così dominio, DNS e pipeline sono già sistemati.',
      },
    ],
    mistakes: [
      'Scegliere tecnologie per il CV invece che per arrivare online (“imparo Rust facendo il SaaS”).',
      'Microservizi quando sei da solo.',
      'Un database diverso per ogni piccola esigenza fin dal primo giorno.',
      'Auth fatta in casa “perché tanto è semplice”.',
      'Nessun limite di spesa sulle API AI.',
    ],
    checklist: [
      'Un solo progetto Next.js con route API',
      'Postgres gestito, backup verificati, migrazioni versionate',
      'Auth esterna con RLS attiva',
      'Un provider AI, limite di spesa e interruttore',
      'Stripe Checkout con webhook che ignora i duplicati',
      'Deploy automatico da Git, dominio, HTTPS',
      'Sentry (o equivalente) attivo in produzione',
    ],
  },
  'pricing-gtm': {
    slug: 'pricing-gtm',
    title: 'Pricing & go-to-market',
    desc: 'Non regalare il tuo prodotto. Il prezzo giusto è quello che il mercato sostiene.',
    intro: [
      'Il prezzo dice a chi ti rivolgi. Un prezzo troppo basso attira clienti che non ti permettono di andare avanti; un prezzo giusto filtra e paga lo sviluppo. Di solito conviene partire più alti: abbassare è facile, alzare a chi è già cliente è più delicato.',
      'Un punto di partenza per un SaaS fatto da soli: un piano Pro mensile, una prova gratuita breve (7-14 giorni sono scelte frequenti) e uno sconto sull’annuale. Poi aggiusti guardando i dati.',
    ],
    steps: [
      {
        title: 'Prezzo legato al valore, non ai costi',
        detail: 'Chiediti quanto vale al mese, per quel cliente, il problema che gli togli. Se fai risparmiare 10 ore al mese a un freelance che fattura 50€ l’ora, 29€ al mese sono pochi e lo sa anche lui. Il costo delle tue API riguarda i margini, non il prezzo. Il valore percepito deve essere molto più alto di quello che chiedi.',
        action: 'Nelle call di validazione chiedi “quanto pagheresti per non avere più questo problema?” e annota le risposte.',
      },
      {
        title: 'Tre piani, uno ovvio',
        detail: 'Una struttura comune: un Free limitato per farti conoscere, un Pro che è la scelta ovvia per la maggior parte delle persone, un piano più caro che fa da riferimento e rende il Pro conveniente. Il Free deve far provare il valore principale senza dare tutto: limita l’uso, non il tempo.',
        action: 'Disegna i 3 piani su carta. Per ognuno scrivi una frase su “per chi è” e il limite che spinge a passare a quello sopra.',
      },
      {
        title: 'Prova gratuita: con o senza carta',
        detail: 'Senza carta si iscrivono più persone, ma una parte minore diventa cliente. Con la carta succede il contrario. All’inizio, quando ti servono utenti e feedback, la prova senza carta è spesso la scelta più semplice. Aggiungi alcune email automatiche durante la prova, ognuna con una sola cosa da fare nel prodotto. Misura quanti completano il setup, non solo quanti si iscrivono.',
        action: 'Scrivi le email della prova prima di aprire le iscrizioni.',
      },
      {
        title: 'Annuale scontato per avere cassa',
        detail: 'Con uno sconto del 20% sull’annuale incassi subito l’equivalente di circa 9-10 mesi e chi paga per un anno tende a restare. Proponilo dopo che l’utente ha visto il valore, non al primo clic. Con i primi clienti, annuale più una call di onboarding è un buon modo per tenerli.',
        action: 'Aggiungi la scelta mensile/annuale nel checkout e un’email che propone l’annuale verso la fine della prova.',
      },
      {
        title: 'Alza i prezzi guardando i dati',
        detail: 'Quando i clienti restano e in tanti ti dicono che costa poco, è il momento di alzare. Prima per i nuovi clienti, poi per quelli esistenti con un preavviso chiaro, magari lasciando il vecchio prezzo per un periodo (grandfathering). Controlla cosa prevedono i tuoi termini di servizio sulle modifiche di prezzo.',
        action: 'Ogni trimestre rivedi abbandoni e commenti sul prezzo, poi decidi se aggiustarlo.',
      },
      {
        title: 'Margini AI sotto controllo',
        detail: 'Se il prodotto usa API AI, il prezzo deve reggere anche l’utente che le usa di più. Calcola il suo costo mensile e fissa un prezzo che lo copra con margine. Poi metti dei limiti: tetti d’uso per piano, cache delle risposte ripetute, modelli più economici per i compiti semplici. Un cliente non deve costarti più di quanto paga.',
        action: 'Su un foglio, per ogni piano: costo mensile stimato dell’utente medio e di quello pesante. Per i SaaS si cita spesso un margine lordo intorno al 70% come riferimento.',
      },
    ],
    mistakes: [
      'Prezzo “da amico” per i primi utenti, poi impossibile da alzare.',
      'Un Free così generoso che nessuno passa al Pro.',
      'Troppi piani: le persone non sanno scegliere.',
      'Sconti a vita a chiunque li chieda.',
      'Ignorare i costi variabili (API AI) quando fissi il prezzo.',
    ],
    checklist: [
      'Prezzo legato al valore, non ai costi',
      '3 piani con un Pro ovvio',
      'Prova gratuita con email di accompagnamento',
      'Annuale scontato proposto dopo che l’utente ha visto il valore',
      'Margini calcolati anche sull’utente pesante',
      'Revisione dei prezzi ogni trimestre',
    ],
  },
  'go-to-market': {
    slug: 'go-to-market',
    title: 'Go-to-market per solitari',
    desc: 'Non hai un team di marketing. Usa strategie che puoi portare avanti da solo.',
    intro: [
      'Da solo non puoi fare tutto: scegli un canale, lavoralo per 30 giorni, misura, poi decidi se insistere o cambiare. Il canale giusto è dove i tuoi utenti parlano già del problema.',
      'Un ordine sensato per i primi 100 utenti: prima le community di nicchia e il build in public, che costano solo tempo; poi un lancio preparato (Product Hunt o directory); poi contenuti che si posizionano sui motori di ricerca, lenti ma duraturi. La pubblicità a pagamento solo quando il percorso converte già senza.',
    ],
    steps: [
      {
        title: 'Mappa dove si trovano i tuoi utenti',
        detail: 'Elenca 10 posti (subreddit, gruppi, newsletter, canali YouTube, podcast) dove il tuo utente parla già del problema. Per ognuno annota dimensione, regole sulla promozione e 3 post recenti che hanno funzionato. Nei posti con regole anti-spam rigide conviene aiutare per un paio di settimane prima di nominare il prodotto.',
        action: 'Fai una tabella con 10 righe. Parti dai 3 posti con più discussioni sul problema e regole meno rigide.',
      },
      {
        title: 'Build in public con numeri veri',
        detail: 'Pubblica qualche volta a settimana: cosa hai rilasciato, un numero (utenti, incassi, conversione), un errore e cosa hai imparato. Un annuncio secco si dimentica in fretta; numeri e lezioni concrete danno alle persone un motivo per seguirti. Un formato semplice: prima e dopo, con uno screenshot.',
        action: 'Prepara 10 post a partire dagli ultimi 30 giorni di lavoro e programma i primi 4.',
      },
      {
        title: 'Un lancio preparato',
        detail: 'Product Hunt, BetaList o una directory di nicchia hanno senso se arrivi con un video demo breve, una lista di persone da avvisare e il tempo per rispondere a ogni commento. Avvisa chi ti conosce, ma non chiedere voti: queste piattaforme di solito lo vietano, controlla le regole prima. Il giorno del lancio non lavori al prodotto, stai nei commenti.',
        action: 'Scegli una data tra 3 settimane. Prepara video, lista di 30 persone da avvisare, risposte alle obiezioni che senti più spesso.',
      },
      {
        title: 'Contenuti che risolvono il problema',
        detail: 'Scrivi una guida completa sul problema, non sul prodotto: “Come fare X”. In fondo basta una riga: “io l’ho automatizzato con [prodotto]”. Punta su ricerche con un’intenzione chiara (“come”, “migliore”, “alternativa a”) e su esempi veri. La lunghezza giusta è quella che serve a rispondere bene.',
        action: 'Scrivi un articolo pilastro questo mese e condividilo nelle community della tua mappa, dove è permesso.',
      },
      {
        title: 'Contatto diretto con i primi 50',
        detail: 'Scrivi messaggi personalizzati a qualche persona al giorno: un riferimento preciso al loro lavoro e l’offerta di risolvere gratis un loro problema in cambio di feedback. Se dopo 20-30 invii non risponde quasi nessuno, di solito il problema è il messaggio: troppo lungo, troppo centrato su di te, poco specifico.',
        action: 'Usa un modello da 4 righe al massimo. Segna le risposte in un foglio e cambia il testo ogni 20 invii.',
      },
      {
        title: 'Misura il percorso, non i like',
        detail: 'All’inizio contano quattro numeri: visite, iscrizioni, attivazioni (chi ha completato il setup) e pagamenti. Se molti si iscrivono ma pochi completano il setup, il problema è prodotto o onboarding, non il traffico. Portare più visite a un percorso che perde utenti non serve.',
        action: 'Tieni questi 4 numeri in una tabella aggiornata ogni lunedì e lavora ogni settimana sul passaggio più debole.',
      },
    ],
    mistakes: [
      'Stare su 5 social invece che su un canale solo.',
      'Lanciare senza pubblico e senza lista d’attesa.',
      'Parlare del prodotto invece che del problema.',
      'Pagare pubblicità prima che il percorso converta senza.',
      'Sparire dopo il lancio invece di rispondere a tutti.',
    ],
    checklist: [
      'Mappa di 10 community o canali con le loro regole',
      'Calendario di post per il build in public',
      'Data del lancio, lista di 30 persone, video demo',
      'Un articolo pilastro con esempi veri',
      'Messaggi diretti ogni giorno con le risposte segnate',
      'I 4 numeri del percorso rivisti ogni lunedì',
    ],
  },
  'ai-first-strategy': {
    slug: 'ai-first-strategy',
    title: 'Strategia di prodotto AI-first',
    desc: 'Come progettare un prodotto in cui il valore lo genera il modello: scelta del compito, errori, costi.',
    intro: [
      'AI-first vuol dire che il valore principale lo produce il modello, non un’app CRUD con un chatbot aggiunto. Se togli l’AI e il prodotto funziona uguale, l’AI è solo un costo in più.',
      'Le decisioni che contano sono tre: quale compito automatizzi (deve valere dei soldi), come gestisci gli errori del modello (una parte delle risposte sarà sbagliata) e come copri i costi (margini per piano).',
    ],
    steps: [
      {
        title: 'Scegli un compito con un valore economico chiaro',
        detail: 'Buoni candidati: compiti ripetitivi, che costano ore di lavoro, con un risultato che si può verificare (riassunti, classificazioni, bozze, estrazione di dati). Cattivi candidati: decisioni rischiose senza una persona che controlla, compiti in cui l’utente non può verificare il risultato. Se un errore costa più di quanto fai risparmiare, serve una revisione umana nel flusso.',
        action: 'Per il tuo compito scrivi chi lo fa oggi, quanto costa e come si accorge di un errore. Se non sai rispondere, cambia compito.',
      },
      {
        title: 'Un modello di default e regole per instradare',
        detail: 'Non servono 5 modelli dal primo giorno. Parti con un modello capace per tutto; quando i volumi crescono, sposta su modelli più economici i compiti semplici e ripetitivi (classificazione, estrazione). Valuta su un insieme di 50-100 esempi reali: accuratezza, latenza, costo ogni 1000 richieste. Rivaluta ogni tanto, non ogni settimana.',
        action: 'Costruisci l’insieme di valutazione con i casi dei primi utenti. Senza, ogni cambio di modello è un salto nel buio.',
      },
      {
        title: 'Un’interfaccia che tiene conto degli errori',
        detail: 'Mostra cosa ha capito l’AI, le fonti quando ci sono e un modo semplice per correggere. Funzionano bene: una bozza modificabile invece di un’azione diretta, un “applica” esplicito per le azioni che cancellano o modificano dati, una cronologia per tornare indietro. Le decisioni restano all’utente.',
        action: 'Per ogni funzione AI decidi cosa succede quando sbaglia. Se la risposta è “niente”, ripensala.',
      },
      {
        title: 'Usa il feedback per migliorare',
        detail: 'Ogni interazione ti dà dati: voti positivi o negativi, correzioni, rigenerazioni. Usali in quest’ordine: correzioni ai prompt, esempi presi dai casi riusciti, RAG su una base di conoscenza quando serve contesto, fine-tuning solo se volumi e metriche lo giustificano. Spesso i miglioramenti più grandi arrivano da prompt e contesto, non dal training.',
        action: 'Registra input anonimizzati, output e feedback. Ogni settimana guarda i 20 casi peggiori e correggi lo schema che li accomuna.',
      },
      {
        title: 'Qualità misurata',
        detail: 'Tieni d’occhio quattro numeri: accuratezza sul tuo insieme di valutazione, latenza (se è alta, usa lo streaming), errori segnalati dagli utenti, costo per richiesta in ogni piano. Fissa una soglia di costo per piano: se l’AI si mangia una parte troppo grande del prezzo, il problema è di business, non tecnico.',
        action: 'Metti questi 4 numeri in una tabella e un avviso automatico se il costo per richiesta supera la soglia.',
      },
      {
        title: 'RAG solo quando serve',
        detail: 'Il RAG serve quando la risposta dipende dai dati dell’utente o da informazioni che cambiano. Altrimenti è complessità inutile. Se serve: blocchi di testo di qualche centinaio di token con un po’ di sovrapposizione come punto di partenza, metadati (fonte, data), riordino dei risultati migliori e citazione delle fonti nella risposta. Valutalo con domande vere.',
        action: 'Prova prima il modello senza documenti. Se risponde bene, niente RAG. Se sbaglia, costruiscilo insieme alla valutazione.',
      },
    ],
    mistakes: [
      'Chatbot generico senza un compito preciso (“parla con i tuoi dati” e basta).',
      'Azioni che cancellano o modificano dati senza conferma dell’utente.',
      'Nessun insieme di valutazione: si cambia modello alla cieca.',
      'RAG su dati statici che starebbero nel prompt.',
      'Costi per richiesta ignorati fino alla fattura.',
    ],
    checklist: [
      'Compito con valore economico e risultato verificabile',
      'Modello di default e insieme di valutazione da 50-100 esempi',
      'Correzione facile e conferma per le azioni che modificano dati',
      'Log di input, output e feedback con revisione settimanale',
      '4 metriche di qualità in una tabella',
      'Costo per richiesta sotto la soglia fissata per ogni piano',
    ],
  },
  'tooling-automation': {
    slug: 'tooling-automation',
    title: 'Tooling & automazione',
    desc: 'Se lo fai più di due volte, automatizzalo.',
    intro: [
      'Da solo, ogni ora passata su operazioni manuali è un’ora tolta al prodotto. Ma non esagerare nell’altro senso: automatizzare presto processi che cambiano ogni settimana è tempo perso. Automatizza quello che è stabile e ripetitivo, per il resto usa una checklist.',
      'Il minimo che serve: CI/CD a ogni push, errori su Sentry, un controllo di uptime, backup automatici, email transazionali, un’anteprima del deploy per ogni PR. Si monta in un pomeriggio e ti evita parecchi problemi dopo.',
    ],
    steps: [
      {
        title: 'CI/CD: ogni merge su main va in produzione',
        detail: 'Con GitHub Actions lanci lint, typecheck e test su ogni PR; Vercel fa il deploy al merge. Proteggi il branch main (niente push diretti) e usa le anteprime di deploy per provare ogni PR senza toccare la produzione. Se fare un deploy richiede più di un comando, la pipeline va sistemata.',
        action: 'Oggi: proteggi main, rendi obbligatori i controlli sulle PR e verifica che il deploy passi.',
      },
      {
        title: 'Errori e uptime sotto controllo',
        detail: 'Sentry per gli errori, con stack trace e contesto; un servizio esterno che controlla il sito a intervalli regolari (Better Stack, UptimeRobot e simili: verifica cosa include il piano gratuito); log strutturati che puoi consultare. Notifiche solo per quello che richiede di intervenire subito: picchi di errori 500, sito giù, webhook di Stripe che falliscono. Il resto lo guardi una volta a settimana.',
        action: 'Simula un errore 500 in staging e controlla che l’avviso arrivi dove lo leggi davvero.',
      },
      {
        title: 'Email transazionali dal primo giorno',
        detail: 'Codici OTP, ricevute, reset password, notifiche: usa un provider come Resend o Postmark. Il mittente deve avere un dominio configurato con SPF, DKIM e DMARC, altrimenti finisci nello spam. Tieni ogni template in un file separato, con versione HTML e versione testo.',
        action: 'Prima del lancio manda un’email di prova a un indirizzo Gmail e a uno Outlook e controlla che non finisca nello spam.',
      },
      {
        title: 'Billing solido con i webhook',
        detail: 'Con Stripe: verifica la firma di ogni webhook, ignora gli eventi già ricevuti (Stripe ritenta l’invio), prevedi un nuovo tentativo per i tuoi errori interni, registra ogni evento. Prova i casi brutti: pagamento riuscito con il tuo server giù, doppio invio, rimborso. Sono questi a creare utenti arrabbiati, non il bottone “paga”.',
        action: 'Con la Stripe CLI in locale lancia checkout.session.completed e un rimborso, poi controlla gli stati nel database.',
      },
      {
        title: 'Backup che hai già provato a ripristinare',
        detail: 'Backup automatico del database ogni giorno e una prova di ripristino ogni mese: un backup mai ripristinato non sai se funziona. Aggiungi un export settimanale dei dati importanti in uno storage separato. Scrivi la procedura di ripristino in 10 righe: sotto stress non ragionerai con calma.',
        action: 'Questo mese ripristina un backup su un progetto di prova e cronometra quanto ci metti.',
      },
      {
        title: 'Job programmati senza un server da gestire',
        detail: 'Promemoria, pulizie, report: Vercel Cron, Trigger.dev o GitHub Actions programmate. I job devono poter girare due volte senza danni e avere un log consultabile. Niente setTimeout in memoria o cron sul tuo portatile: si fermano insieme al processo.',
        action: 'Elenca i compiti ricorrenti e spostali uno alla volta su uno scheduler gestito.',
      },
    ],
    mistakes: [
      'Push diretti su main senza controlli.',
      'Notifiche per tutto, che finisci per ignorare.',
      'Email da un dominio non configurato, che finiscono nello spam.',
      'Webhook senza verifica della firma e senza controllo dei duplicati.',
      'Backup mai provati.',
    ],
    checklist: [
      'Main protetto, controlli sulle PR, deploy automatico',
      'Sentry, controllo di uptime e avvisi provati',
      'Email transazionali da un dominio configurato',
      'Webhook con firma, controllo dei duplicati e nuovi tentativi',
      'Backup giornalieri e ripristino provato',
      'Job su uno scheduler gestito, ripetibili senza danni',
    ],
  },
  'debugging-mentale': {
    slug: 'debugging-mentale',
    title: 'Debugging mentale',
    desc: 'Chi costruisce da solo non combatte solo i bug. Combatte anche con la propria testa.',
    intro: [
      'Lavorare da soli vuol dire niente feedback quotidiano, decisioni prese senza confronto e una motivazione che sale e scende con gli ultimi numeri. Non è un difetto di carattere, è la situazione normale. Si gestisce con abitudini e sistemi più che con la forza di volontà.',
      'Tre cose aiutano: un ritmo visibile (standup, streak), un confronto regolare con qualcuno e una definizione chiara di “abbastanza” per non inseguire la perfezione.',
    ],
    steps: [
      {
        title: 'Rendi visibili i progressi ogni giorno',
        detail: 'Uno standup scritto di 3 righe (cosa ho fatto, cosa farò, cosa mi blocca) e il conto dei giorni in cui hai rilasciato qualcosa. Da soli è facile non accorgersi dei passi avanti. Basta poco: un commit, un task chiuso, un messaggio a un utente. Qualcosa di concreto ogni giorno, anche piccolo.',
        action: 'Stasera scrivi lo standup di oggi e un solo task per domani mattina.',
      },
      {
        title: 'Spezza i task finché il primo passo è ovvio',
        detail: '“Lancio il prodotto” blocca; “scrivo il titolo della landing” si fa. Se un task richiede più di 2 ore o non sai da dove partire, è troppo grande: dividilo finché il primo passo è quasi banale. Spesso si rimanda perché il task è definito male, non per pigrizia.',
        action: 'Prendi il task che eviti da 3 giorni, dividilo in pezzi da 30 minuti e fai solo il primo.',
      },
      {
        title: 'Tempo limitato contro il perfezionismo',
        detail: 'Da soli nessuno ti dice quando è abbastanza. Usa un timer (50/10, oppure 25/5 con il metodo Pomodoro) e rilascia quello che hai alla scadenza. Se passi ore su rifiniture che nessun utente ha chiesto, stai rimandando in un modo che sembra lavoro.',
        action: 'Per il prossimo task scrivi prima il tempo massimo. Quando scade, rilascia o taglia.',
      },
      {
        title: 'Un confronto esterno ogni settimana',
        detail: 'Un altro founder, un amico, una community: ogni settimana 15 minuti in cui dici cosa hai fatto e cosa farai. Doverlo dire a qualcuno aiuta molto a non rimandare. Le community di founder, come la Room, servono anche a questo: standup, streak e classifica rendono il ritmo visibile agli altri.',
        action: 'Trova una persona e fissa questa settimana la prima call da 15 minuti, poi rendila ricorrente.',
      },
      {
        title: 'Tieni separati te stesso e le metriche',
        detail: 'Una settimana piatta non dice niente di te come persona. Leggi i numeri come farebbe un meccanico: “l’attivazione è al 12%; ipotesi: onboarding confuso; prova: semplifico il secondo passaggio”. Chi prende i numeri sul personale smette di guardarli, e senza numeri si va alla cieca.',
        action: 'Al prossimo numero brutto scrivi 3 ipotesi tecniche e una prova per ciascuna, prima di qualsiasi giudizio.',
      },
      {
        title: 'Pause programmate',
        detail: 'Da soli nessuno ti manda a casa: tieni un giorno a settimana senza codice né metriche, dormi con regolarità, muoviti. Senza colleghi è più difficile accorgersi di essere stanchi. Se per settimane la voglia è a zero, guarda il sistema (riposo, obiettivo, confronto) prima di dare la colpa a te; e se il malessere continua, parlane con qualcuno, anche con un professionista.',
        action: 'Segna in calendario il giorno libero settimanale come se fosse una call con un cliente.',
      },
    ],
    mistakes: [
      'Aspettare la motivazione invece di costruire un ritmo.',
      'Task vaghi da “8 ore” che non partono mai.',
      'Perfezionare in privato invece di rilasciare e misurare.',
      'Restare isolati per mesi.',
      'Leggere i numeri come un giudizio su di sé.',
    ],
    checklist: [
      'Standup quotidiano di 3 righe',
      'Conto visibile dei giorni in cui hai rilasciato qualcosa',
      'Nessun task sopra le 2 ore senza suddivisione',
      'Confronto settimanale in calendario',
      'Giorno libero settimanale in calendario',
      'Per ogni numero brutto: 3 ipotesi e una prova',
    ],
  },
};
