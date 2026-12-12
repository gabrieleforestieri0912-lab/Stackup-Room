// Contenuti estesi delle risorse: pratici e diretti. I numeri sono regole
// pratiche o soglie d'esempio da fissare prima, non statistiche.

export interface ResourceSection {
  title: string;
  body: string;
  points: string[];
}

export interface ResourceContent {
  slug: string;
  intro: string[];
  sections: ResourceSection[];
  checklist: string[];
}

export const RESOURCES_CONTENT: Record<string, ResourceContent> = {
  'template-landing': {
    slug: 'template-landing',
    intro: [
      'Una landing page ha un compito: far capire a chi arriva cosa offri e convincerlo a lasciare l’email. Una struttura che funziona, dall’alto in basso: titolo con una promessa concreta, sottotitolo che dice per chi è, CTA con campo email, 3 benefici con screenshot, prova sociale (anche “usato da 12 beta tester”), prezzo o “gratis in beta”, FAQ che rispondono alle obiezioni, footer con contatti veri.',
      'Qualche regola: una sola azione per pagina, niente menu che porta altrove, caricamento veloce, leggibile da telefono (nel complesso più della metà del traffico web arriva da mobile). Se il titolo non si capisce in 5 secondi, riscrivilo.',
    ],
    sections: [
      {
        title: 'Un titolo chiaro',
        body: 'Schema: [risultato] per [utente specifico] senza [problema]. Da evitare: “La piattaforma innovativa per il futuro”. Meglio: “Chiudi la prima nota in 2 ore, se sei un commercialista con meno di 10 dipendenti”.',
        points: ['Una promessa, un numero, un utente', 'Sottotitolo: per chi è e cosa non è', 'CTA visibile senza scorrere: email e bottone, nient’altro'],
      },
      {
        title: 'Le 3 sezioni da non saltare',
        body: 'Benefici, non funzioni: per ognuno un titolo, una riga e uno screenshot. Prova sociale: numeri veri, anche piccoli (“37 iscritti alla beta”). FAQ: le obiezioni che senti nelle call, con risposte di 2 righe.',
        points: ['Tre blocchi: beneficio, screenshot, didascalia', 'Numeri veri, mai “migliaia di utenti soddisfatti” inventati', 'FAQ scritte con le parole dei clienti, non con le tue'],
      },
      {
        title: 'Online in un pomeriggio',
        body: 'Next.js e Tailwind, push su GitHub, import su Vercel, collega il dominio. Per il form email usa il provider che hai già (Resend, Loops o simili). Il double opt-in aggiunge un passaggio ma ti aiuta a dimostrare il consenso, che serve per le email di marketing: valuta tu, se serve con un consulente privacy.',
        points: ['Vercel: importa il repo, fai il deploy, collega il dominio', 'Analytics minimi: iscrizioni al giorno e provenienza', 'Informativa privacy collegata al form', 'Prova su un telefono vero prima di condividere il link'],
      },
    ],
    checklist: ['Titolo comprensibile in 5 secondi', 'Una sola CTA per pagina', 'Niente menu che distrae', '3 benefici con screenshot', 'Prova sociale con numeri veri', 'FAQ con le obiezioni principali', 'Caricamento veloce anche da rete mobile (prova con PageSpeed Insights)', 'Leggibile da telefono'],
  },
  'checklist-pre-lancio': {
    slug: 'checklist-pre-lancio',
    intro: [
      'Molti lanci si inceppano su cose banali: email nello spam, pagamenti che non sbloccano l’accesso, link rotti. Questa checklist richiede un paio d’ore. Seguila nell’ordine.',
    ],
    sections: [
      {
        title: 'Prodotto e pagamenti',
        body: 'Il giro dei soldi deve funzionare dall’inizio alla fine sia in modalità test sia in live: paga, controlla che l’accesso si sblocchi, rimborsa. Poi i limiti: rate limit sulle API, tetto di spesa per l’AI, backup verificato.',
        points: ['Checkout provato in test e in live, poi rimborso', 'Webhook con verifica della firma e controllo dei duplicati', 'Piani e prezzi letti dal database, mai dal client', 'Tetto di spesa AI e interruttore per spegnerla'],
      },
      {
        title: 'Email e domini',
        body: 'Dominio configurato con SPF, DKIM e DMARC; email di prova a Gmail e Outlook arrivate fuori dallo spam; link di reset e codici OTP provati da telefono. Redirect OAuth e callback puntano al dominio di produzione, non a localhost.',
        points: ['SPF, DKIM e DMARC configurati', 'OTP, reset e ricevute provati', 'Redirect dell’auth sul dominio reale', 'Pagina 404 e pagina d’errore curate'],
      },
      {
        title: 'Aspetti legali e misure',
        body: 'Privacy policy e termini pubblicati e collegati nel footer. Il banner cookie serve se usi cookie non tecnici, per esempio analytics di terze parti non anonimizzati o pixel pubblicitari. Se incassi, la tua posizione fiscale deve essere in regola: parlane con un commercialista prima di attivare i pagamenti live. Poi gli analytics con i 4 numeri del percorso (visite, iscrizioni, attivazioni, pagamenti) ed errori su Sentry con avvisi che leggi davvero.',
        points: ['Privacy e termini online', 'Posizione fiscale verificata con il commercialista', 'I 4 numeri del percorso in una tabella', 'Sentry attivo e avviso provato', 'Controllo di uptime esterno'],
      },
      {
        title: 'Il giorno del lancio',
        body: 'Blocca il codice la sera prima: niente deploy il giorno del lancio, salvo correzioni urgenti. Prepara il post di lancio, le risposte alle obiezioni più comuni e una lista di 30 persone da avvisare. Quel giorno stai nei commenti, non nell’editor.',
        points: ['Codice bloccato la sera prima', 'Post e video demo breve pronti', '30 persone avvisate', 'Risposta a ogni commento entro un’ora'],
      },
    ],
    checklist: ['Giro dei soldi provato in test e live, con rimborso', 'Webhook firmati e senza duplicati', 'Email fuori dallo spam', 'Redirect dell’auth sul dominio reale', 'Privacy e termini pubblicati', 'Posizione fiscale verificata', 'I 4 numeri del percorso misurati', 'Sentry e controllo di uptime', 'Codice bloccato e piano per il giorno del lancio'],
  },
  'domini-hosting': {
    slug: 'domini-hosting',
    intro: [
      'Il dominio si sceglie in un pomeriggio e si tiene per anni: .com o l’estensione del tuo paese, corto, facile da dire al telefono, senza trattini né numeri. Se il .com è usato da un sito attivo, conviene cambiare nome invece di inseguirlo.',
    ],
    sections: [
      {
        title: 'Registrazione e DNS',
        body: 'Registrar: Cloudflare (vende a prezzo di costo, ma non tutte le estensioni), Porkbun o Namecheap. Confronta il prezzo di rinnovo, non solo quello del primo anno. Il DNS di Cloudflare ha un piano gratuito ed è veloce. Record minimi: A/AAAA o CNAME verso l’hosting, MX solo se usi caselle email sul dominio, TXT per SPF, DKIM e DMARC quando mandi email.',
        points: ['Rinnovo automatico attivo e blocco del trasferimento', 'DNS su Cloudflare o sul tuo hosting', 'TTL basso (per esempio 300 secondi) solo durante le migrazioni'],
      },
      {
        title: 'Hosting senza pensieri',
        body: 'Per Next.js, Vercel: configurazione minima e un’anteprima per ogni PR. Cron, email e storage restano sui servizi gestiti che usi già. Un VPS solo se hai un motivo preciso e sai amministrarlo: aggiornamenti, firewall e backup diventano lavoro tuo.',
        points: ['Produzione e anteprime separate', 'Variabili d’ambiente diverse per ogni ambiente', 'HTTPS attivo e redirect coerente tra www e dominio senza www'],
      },
      {
        title: 'Errori costosi da evitare',
        body: 'Email inviate dal dominio senza SPF e DKIM, che finiscono nello spam. DNS modificati senza annotare i valori precedenti. Dominio registrato con un’email personale che un giorno non controllerai più. Dominio senza rinnovo automatico che scade. Sono errori banali che costano caro.',
        points: ['SPF e DKIM prima della prima email', 'Screenshot dei record DNS prima di toccarli', 'Email amministrativa su una casella che controlli', 'Scadenza del dominio in calendario e rinnovo automatico'],
      },
    ],
    checklist: ['Nome corto e facile da dire, .com o estensione nazionale', 'Registrar affidabile, rinnovo automatico, blocco del trasferimento', 'DNS configurato, HTTPS attivo', 'SPF, DKIM e DMARC se mandi email', 'Redirect www coerenti', 'Ambienti separati per produzione e anteprime'],
  },
  'wireframe-kit': {
    slug: 'wireframe-kit',
    intro: [
      'Il wireframe serve a scartare le idee sbagliate in qualche ora invece che dopo settimane di codice. Regola: tutto in grigio, niente colori né loghi, solo gerarchia e flusso. Se sui wireframe state discutendo di colori, siete nella fase sbagliata.',
    ],
    sections: [
      {
        title: 'Le 5 schermate da disegnare',
        body: 'Landing (titolo, CTA, prova sociale); registrazione e login con meno campi possibile; schermata principale vuota, cioè quello che vede un nuovo utente, quindi va curata; il flusso principale, in 3 clic; impostazioni e pagamento. Il resto è un extra.',
        points: ['Disegna prima la versione mobile: se funziona su uno schermo piccolo, il desktop è più facile', 'Stato vuoto disegnato, mai una pagina bianca', 'Al massimo 3 clic per il compito principale'],
      },
      {
        title: 'Componenti da riusare',
        body: 'Header con una sola azione; card con titolo, 2 righe e un’azione; form con etichetta sopra ed errore sotto il campo; tabella con poche colonne su desktop e card su mobile; finestra modale solo per confermare azioni che cancellano dati. Disegna questi 5 blocchi una volta e componi il resto con quelli.',
        points: ['5 blocchi di base, niente eccezioni', 'Per ogni blocco gli stati di caricamento, vuoto ed errore', 'Focus visibile e contrasto dei testi almeno al livello AA delle WCAG'],
      },
      {
        title: 'Un test di un’ora con poche persone',
        body: 'Mostra i wireframe a 3-5 potenziali utenti e dai loro un compito (“iscriviti e fai X”). Non spiegare niente: dove esitano, l’interfaccia va rivista. Pochi test trovano già i problemi più grossi; Nielsen Norman Group suggerisce cicli da circa 5 utenti. Correggi e ripeti.',
        points: ['Un compito concreto, nessuna spiegazione', 'Annota le esitazioni, non le opinioni', 'Correggi i 3 problemi più gravi e rifai il test'],
      },
    ],
    checklist: ['5 schermate principali disegnate', 'Prima la versione mobile', 'Stati vuoto, caricamento ed errore per ogni blocco', 'Compito principale in 3 clic al massimo', 'Test con 3-5 utenti fatto', 'Niente colori prima che la struttura sia a posto'],
  },
  'roadmap-2026': {
    slug: 'roadmap-2026',
    intro: [
      'Cosa studiare nel 2026 se vuoi diventare un founder tecnico, o farti assumere mentre costruisci il tuo progetto. È un ordine di priorità: finisci un livello prima di aprire il successivo. I mesi sono indicativi.',
    ],
    sections: [
      {
        title: 'Livello 1: arrivare online (mesi 1-3)',
        body: 'HTML, CSS e JavaScript moderni, React e Next.js (routing, form, caricamento dati), Git e GitHub (branch, PR), Tailwind, deploy su Vercel. Obiettivo: un’app CRUD online con login. Senza questa base il resto resta teoria.',
        points: ['Un’app CRUD completa online', 'Git usato ogni giorno', 'Leggere la documentazione ufficiale, non solo i tutorial'],
      },
      {
        title: 'Livello 2: un backend fatto bene (mesi 3-6)',
        body: 'Postgres e SQL (join, indici, transazioni), progettazione di API (REST, validazione, gestione degli errori), auth e RLS, Stripe di base, email transazionali. Obiettivo: un SaaS con pagamenti che funzionano.',
        points: ['SaaS con checkout funzionante', 'RLS su ogni tabella con dati degli utenti', 'Webhook provati, con nuovi tentativi'],
      },
      {
        title: 'Livello 3: AI in produzione (mesi 6-9)',
        body: 'Chiamate a LLM con streaming, prompt scritti bene, gestione di costi e limiti, RAG solo se serve, valutazione su un insieme di esempi. Obiettivo: una funzione AI che utenti veri usano e pagano.',
        points: ['Funzione AI con streaming e limiti', 'Insieme di valutazione da 50 esempi', 'Costo per richiesta misurato'],
      },
      {
        title: 'Livello 4: gestire il prodotto (sempre)',
        body: 'CI/CD, Sentry, analytics, SEO di base, copywriting, assistenza agli utenti. È qui che un progetto diventa un’attività.',
        points: ['Pipeline che passa su ogni PR', 'Numeri del percorso guardati ogni settimana', 'Risposta agli utenti entro 24 ore'],
      },
    ],
    checklist: ['Un’app CRUD online', 'Un SaaS con pagamenti', 'Una funzione AI usata da utenti veri', 'SQL e RLS padroneggiati', 'Pipeline e monitoraggio attivi'],
  },
  'piano-30-giorni': {
    slug: 'piano-30-giorni',
    intro: [
      'Trenta giorni per passare dall’idea a un primo segnale di pagamento. Ogni settimana ha un risultato da verificare: se non lo raggiungi, non passare alla successiva. Stampalo e spunta.',
    ],
    sections: [
      {
        title: 'Settimana 1: problema e disponibilità a pagare',
        body: 'Giorni 1-2: frase del problema e mappa di 10 posti dove si trova l’utente. Giorni 3-5: 5 call da 20 minuti con la domanda finale (“lo compreresti a X€?”). Giorni 6-7: decisione con la soglia che hai fissato (per esempio 3 “sì” con carta su 5), oppure cambi idea.',
        points: ['Risultato: 5 call fatte e verdetto scritto', 'Se sei sotto soglia, cambia direzione invece di costruire'],
      },
      {
        title: 'Settimana 2: offerta e landing',
        body: 'Giorni 8-9: offerta in una frase e 3 piani. Giorni 10-12: landing con titolo, 3 benefici, prova sociale, FAQ e form email. Giorni 13-14: mostra la landing alle 5 persone delle call e scrivi a 20 nuovi contatti.',
        points: ['Risultato: landing online e almeno 50 visite', 'Metrica: quota di visitatori che lascia l’email, con una soglia decisa prima'],
      },
      {
        title: 'Settimana 3: un MVP imperfetto',
        body: 'Solo le 2 funzioni che risolvono il problema. Niente testi perfetti, dark mode o 10 integrazioni. Pubblica venerdì anche se è brutto: deve funzionare per 5 beta tester veri, non essere bello.',
        points: ['Risultato: 5 beta tester dentro', 'Regola: se non ti imbarazza un po’, hai aspettato troppo'],
      },
      {
        title: 'Settimana 4: prezzo e chiusura',
        body: 'Giorni 22-24: guarda le persone usare il prodotto (in call, con lo schermo condiviso) e annota dove si bloccano. Giorni 25-27: chiedi la carta per una prova gratuita. Giorni 28-30: conta. Un cliente pagante è un segnale vero. Se sono zero, torni alla settimana 1 con dati veri: non è un fallimento.',
        points: ['Risultato: primo pagamento o verdetto scritto', 'Tabella finale: call, visite, iscrizioni, attivazioni, pagamenti'],
      },
    ],
    checklist: ['Problema in una frase', '5 call e verdetto', 'Landing online e 50 visite', 'MVP con 5 beta tester', 'Carta chiesta a tutti i tester', 'Tabella finale compilata'],
  },
  'kit-validazione-idee': {
    slug: 'kit-validazione-idee',
    intro: [
      'Un quaderno per validare prima di costruire. Come usarlo: una copia per ogni idea, 5 giorni di tempo, verdetto scritto alla fine. Se un’idea non passa, archiviarla è un buon risultato: ti ha fatto risparmiare mesi.',
    ],
    sections: [
      {
        title: 'Scheda dell’idea (10 minuti)',
        body: 'Compila: utente specifico, problema in una frase, costo attuale del problema (in euro o in ore), la tua soluzione in una riga, perché proprio tu (un vantaggio concreto: accesso, competenza, distribuzione). Se “perché tu” resta vuoto, l’idea è debole per te anche se è buona in assoluto.',
        points: ['Utente, problema e costo scritti', 'Soluzione in una riga', 'Vantaggio personale dichiarato'],
      },
      {
        title: 'Traccia per le 5 call (20 minuti ciascuna)',
        body: 'Parti dal loro lavoro, non dalla tua idea: “come fai X oggi? quanto tempo ti porta via? cosa hai provato? cosa non ha funzionato?”. Presenta la soluzione solo negli ultimi 5 minuti. Chiudi sempre con la domanda sul pagamento. Da evitare: “ti piace?”, “lo useresti?”, presentazioni da 10 minuti.',
        points: ['15 minuti sul problema, 5 sulla soluzione', 'Domanda sul pagamento ogni volta', 'Costi citati annotati parola per parola'],
      },
      {
        title: 'Griglia di valutazione',
        body: 'Per ogni call dai un voto da 1 a 5 a: intensità del problema, budget disponibile, facilità di raggiungere altre persone come lui, tua capacità di costruire la soluzione. Soglie d’esempio, da adattare ma da fissare prima: sotto 12 scarti, da 12 a 15 fai altre 5 call, sopra 15 con 3 segnali di pagamento costruisci.',
        points: ['Punteggio per ogni call, non a sensazione', 'Soglia decisa prima delle call', 'Verdetto scritto e datato'],
      },
    ],
    checklist: ['Scheda dell’idea completa', '5 call con la traccia', 'Costi annotati', 'Punteggi nella griglia', 'Verdetto: costruisci, approfondisci o scarta'],
  },
  'kit-test-landing': {
    slug: 'kit-test-landing',
    intro: [
      'La landing è un test, non un monumento. Obiettivo: in 7 giorni e con circa 100 visite capire se l’offerta interessa. Se pochi lasciano l’email, di solito il problema è l’offerta o il pubblico, non i colori.',
    ],
    sections: [
      {
        title: 'Lo schema dell’offerta',
        body: '“[Risultato misurabile] per [utente] in [tempo], senza [problema], a partire da [prezzo]”. Esempio: “Prima nota chiusa in 2 ore per commercialisti, senza straordinari, da 29€ al mese”. Se togliendo il prezzo l’offerta non cambia, il prezzo non sta facendo il suo lavoro: rimettilo in evidenza.',
        points: ['Risultato, utente, tempo e prezzo', 'Un modo per provare (prova gratuita, demo, beta)', 'Niente gergo (“soluzione innovativa”)'],
      },
      {
        title: 'Traffico di prova in 7 giorni',
        body: 'Circa 50 visite dalle community dove si parla del problema e 50 dai contatti diretti. Non comprare traffico per questo test: ti serve gente che ha il problema, non clic. Traccia la provenienza di ogni iscritto con un campo nascosto o link diversi.',
        points: ['Visite mirate, non generiche', 'Provenienza tracciata per ogni iscritto', '7 giorni, poi verdetto'],
      },
      {
        title: 'Leggere i numeri',
        body: 'Decidi le soglie prima di guardare i dati, per esempio: sopra il 15% di email sulle visite costruisci, tra il 5 e il 15% cambi titolo e riprovi per una settimana, sotto il 5% torni alle call. Con 100 visite le percentuali oscillano parecchio, quindi scrivi a ogni iscritto entro 24 ore chiedendo cosa l’ha convinto: le risposte contano quanto la percentuale.',
        points: ['Soglie scritte prima del test', 'Email a ogni iscritto entro 24 ore', 'Verdetto scritto con i numeri'],
      },
    ],
    checklist: ['Offerta scritta con lo schema completo', 'Landing con una sola CTA', 'Circa 100 visite mirate e tracciate', 'Conversione calcolata', 'Iscritti contattati entro 24 ore', 'Verdetto scritto'],
  },
  'prima-app-weekend': {
    slug: 'prima-app-weekend',
    intro: [
      'Un weekend per mettere online un’app vera con qualche utente vero, anche solo 3. Il trucco è tagliare molto: sabato costruisci, domenica la fai usare, lunedì decidi guardando cosa è successo.',
    ],
    sections: [
      {
        title: 'Venerdì sera: taglia (1 ora)',
        body: 'Una funzione, un tipo di utente, un solo flusso senza casi limite. Scrivi su carta cosa non farai: login social, dark mode, pannello admin, email curate. Se la lista dei “no” è corta, non hai tagliato abbastanza.',
        points: ['Una funzione, un utente, un flusso', 'Lista dei “no” più lunga di quella dei “sì”', 'Criterio di successo: 3 persone la usano domenica'],
      },
      {
        title: 'Sabato: costruisci (8 ore)',
        body: 'Mattina: setup, database e auth con un provider esterno. Pomeriggio: il flusso principale, brutto ma funzionante. Sera: deploy e link da condividere. Tieni un timer visibile: quando suona, quello che c’è va online. I bug si tollerano, un flusso rotto no.',
        points: ['Uno stack che conosci già, niente esperimenti', 'Deploy entro le 20', 'Link che funziona da telefono'],
      },
      {
        title: 'Domenica: falla usare (4 ore)',
        body: 'Manda il link a 10 persone con un compito preciso (“iscriviti e crea X”). Guarda almeno 3 di loro usarla, in call o con una registrazione, senza spiegare niente. Annota dove si bloccano: è quella la tua lista di priorità, non le tue idee.',
        points: ['10 inviti con un compito preciso', '3 osservazioni senza aiutare', 'I punti di blocco diventano la lista di priorità'],
      },
      {
        title: 'Lunedì: decidi (30 minuti)',
        body: 'Hanno completato il compito? Tornerebbero? Pagherebbero? Con 2 sì su 3 vai avanti. Altrimenti scrivi in una riga cosa hai imparato, poi cambi direzione o archivi. Il weekend non è sprecato se il verdetto è scritto.',
        points: ['3 domande, verdetto scritto', 'Prossimo passo in una riga', 'Codice su GitHub comunque vada'],
      },
    ],
    checklist: ['Una sola funzione', 'Deploy sabato sera', '10 inviti domenica', '3 osservazioni', 'Verdetto lunedì'],
  },
  'playbook-distribuzione': {
    slug: 'playbook-distribuzione',
    intro: [
      'I primi 100 utenti senza budget si trovano uno alla volta, nei posti dove si parla già del problema. Il piano copre 90 giorni: 30 di semina, 30 di lancio, 30 di contenuti.',
    ],
    sections: [
      {
        title: 'Giorni 1-30: semina',
        body: '10 minuti al giorno in 3 community: rispondi alle domande sul problema senza linkare il prodotto e annota le parole che usano le persone. Intanto costruisci una lista d’attesa con una landing e un form. Obiettivo: 100 email prima che il prodotto sia finito.',
        points: ['3 community, prima aiuti poi linki', 'Linguaggio dei clienti annotato', '100 email in lista'],
      },
      {
        title: 'Giorni 31-60: lancio e contatti diretti',
        body: 'Lancio su una directory, post nelle community dove è permesso e 10 messaggi al giorno a persone specifiche. Il giorno del lancio rispondi a tutto entro un’ora. Obiettivo: 100 utenti o 10 clienti paganti, quello che arriva prima.',
        points: ['Un lancio preparato invece di 5 improvvisati', '10 messaggi al giorno, con le risposte segnate', 'Risposta entro un’ora il giorno del lancio'],
      },
      {
        title: 'Giorni 61-90: contenuti che restano',
        body: '2 articoli completi sul problema, un caso studio con i numeri di un utente vero (con il suo permesso) e un template o una checklist da scaricare in cambio dell’email. Un post sparisce in pochi giorni; una pagina che si posiziona sui motori di ricerca può portare visite a lungo.',
        points: ['2 guide complete sul problema', 'Un caso studio con numeri veri', 'Un contenuto scaricabile con form e consenso chiaro'],
      },
      {
        title: 'Traccia per i messaggi diretti',
        body: 'Quattro righe: chi sei in poche parole, una cosa precisa che hai notato del loro lavoro, cosa offri gratis (risolvere un piccolo problema o l’accesso alla beta), una domanda a cui è facile rispondere. Niente allegati e niente richiesta di una call da 30 minuti nel primo messaggio.',
        points: ['Meno di 100 parole', 'Un dettaglio specifico su di loro', 'Una domanda facile in chiusura'],
      },
    ],
    checklist: ['3 community scelte', '100 email in lista', 'Data del lancio e 30 persone avvisate', '10 messaggi diretti al giorno', '2 articoli completi', 'Numeri del percorso guardati ogni settimana'],
  },
  'foglio-pricing': {
    slug: 'foglio-pricing',
    intro: [
      'I conti per capire se il tuo prezzo regge. Quattro calcoli, una ventina di minuti: costo per utente, margine per piano, punto di pareggio, caso dell’utente che usa il prodotto più di tutti. Se un numero non torna qui, non tornerà nemmeno in produzione.',
    ],
    sections: [
      {
        title: 'Costo per utente',
        body: 'Somma i costi variabili mensili e dividili per gli utenti: hosting e database, email inviate, storage e soprattutto API AI, separando l’utente medio da quello pesante (come stima puoi prendere il tuo uso più intenso e raddoppiarlo). Se non hai dati, stima per eccesso.',
        points: ['Utente medio e pesante separati', 'Per l’AI conta l’utente pesante', 'Stime per eccesso se mancano i dati'],
      },
      {
        title: 'Margine per piano',
        body: 'Per ogni piano: (prezzo − costo dell’utente pesante) / prezzo. Per i SaaS si cita spesso un margine lordo intorno al 70% come riferimento. Se sei molto sotto: alza il prezzo, taglia i costi (cache, modelli più economici, limiti) o togli qualcosa dal piano. Al piano Free dai un budget mensile complessivo (per esempio il 5% dei costi): se lo superi, stringi i limiti.',
        points: ['Margine calcolato sull’utente pesante', 'Budget complessivo per il Free', 'Revisione ogni trimestre'],
      },
      {
        title: 'Punto di pareggio',
        body: 'Costi fissi mensili divisi per il margine medio per cliente: è il numero di clienti che ti serve per stare in piedi. Se ne servono 500 e dopo 6 mesi ne hai 3, il problema è la distribuzione o il prezzo, e lo scopri con mesi di anticipo invece che a cassa vuota. Ricorda che tasse e contributi non sono in questo conto: per quelli serve il commercialista.',
        points: ['Pareggio espresso in numero di clienti', 'Confronto mensile tra reale e obiettivo', 'Un piano B se sei a metà strada'],
      },
      {
        title: 'Cosa fare quando i conti non tornano',
        body: 'Dalla leva meno dolorosa alla più dolorosa: limiti d’uso più stretti, cache e modelli più economici, prezzo più alto per i nuovi clienti, funzioni costose spostate nel piano superiore, annuale proposto con più forza per avere cassa. Da evitare: sperare che “con i volumi costerà meno” senza un piano scritto.',
        points: ['Prima le leve tecniche (cache, limiti), poi il prezzo', 'Aumenti prima per i nuovi clienti, poi per gli altri con preavviso', 'Annuale per avere cassa subito'],
      },
    ],
    checklist: ['Costo medio e pesante calcolati', 'Margine per piano calcolato', 'Budget del Free definito', 'Pareggio in numero di clienti', 'Revisione trimestrale in calendario'],
  },
};
