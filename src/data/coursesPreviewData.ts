import { Code2, Paintbrush, Terminal, Database, Globe, Cpu, Smartphone, Feather, FileJson, Globe2, Palette } from 'lucide-react';

interface Instructor {
  name: string;
  role: string;
  avatar: string;
}

interface Module {
  title: string;
  lessons: string[];
  duration: number;
}

interface CoursePreview {
  title: string;
  tag: string;
  level: string;
  duration: number;
  price: number;
  lastUpdated: string;
  imageUrl: string;
  instructor: Instructor;
  shortDesc: string;
  longDescription: string;
  objectives: string[];
  modules: Module[];
  requirements: string[];
  includes: string[];
  skills: string[];
}

// Tutti i corsi sono scritti e curati dal founder.
const INSTRUCTOR: Instructor = { name: 'Gabriele Forestieri', role: 'Founder di Stackup Room', avatar: '' };

// Ogni corso ha la stessa struttura: 5 sezioni, 4 esercizi per sezione,
// l'ultimo dei quali è un checkpoint.
const INCLUDES: string[] = [
  '5 sezioni di teoria con esempi',
  '20 esercizi con correzione automatica',
  'Un checkpoint alla fine di ogni sezione',
  'Certificato di completamento',
];

// Minuti stimati per sezione (teoria + 4 esercizi).
const MIN_BASE = 36;
const MIN_INTERMEDIO = 48;

const mod = (title: string, lessons: string[], duration: number): Module => ({ title, lessons, duration });

const COURSES_DATA: Record<string, CoursePreview> = {
  'python-mastery': {
    title: 'Python Mastery',
    tag: 'Backend',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Marzo 2026',
    imageUrl: '/corsi/python.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Python da zero: tipi, funzioni, liste e dizionari, file, eccezioni e classi.',
    longDescription: `Il corso parte da zero e non dà nulla per scontato. Si comincia con variabili, tipi e operatori, poi si passa a condizioni, cicli e funzioni.

Nella seconda metà lavori con liste, tuple e dizionari, leggi file, gestisci le eccezioni e scrivi le prime classi. Ogni sezione si chiude con un checkpoint che mette insieme quello che hai visto.`,
    objectives: [
      'Usare variabili, tipi e operatori',
      'Scrivere condizioni, cicli for e funzioni',
      'Lavorare con liste, tuple e dizionari',
      'Aprire file con with e gestire le eccezioni',
      'Importare moduli e scrivere una classe con i suoi metodi',
    ],
    modules: [
      mod('Variabili, tipi e operatori', ['Dichiarare variabili', 'Operatori aritmetici', 'Tipi con type()', 'Checkpoint: conversione e confronto'], MIN_BASE),
      mod('Controllo di flusso e funzioni', ['Condizionale if', 'Ciclo for con range', 'Definire una funzione', 'Checkpoint: funzione con condizionali'], MIN_BASE),
      mod('Liste, tuple e dizionari', ['Aggiungere elementi a una lista', 'Indici di una lista', 'Dizionari', 'Checkpoint: sommare gli elementi'], MIN_BASE),
      mod('File ed eccezioni', ['Aprire un file', 'with per chiudere il file', 'Gestire le eccezioni', 'Checkpoint: leggere un file e gestire gli errori'], MIN_BASE),
      mod('Moduli e classi', ['Importare un modulo', 'Definire una classe', 'Metodi di istanza', 'Checkpoint: una classe completa'], MIN_BASE),
    ],
    requirements: ['Nessuna esperienza di programmazione'],
    includes: INCLUDES,
    skills: ['Python 3', 'Funzioni', 'Liste e dizionari', 'Eccezioni', 'Classi'],
  },

  'node-express-api': {
    title: 'Node.js & Express API',
    tag: 'Backend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Giugno 2026',
    imageUrl: '/corsi/node.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Un server Express da zero: route, middleware, risposte JSON, JWT e gestione degli errori.',
    longDescription: `Costruisci un piccolo backend con Node.js ed Express, un passo alla volta. Prima avvii il server, poi aggiungi route, parametri e middleware.

Dopo lavori con i dati in JSON e con la validazione delle richieste, crei e verifichi token JWT, salvi le password come hash con bcrypt. L'ultima sezione riguarda gli errori: risposte 404, un gestore centrale e i primi test.`,
    objectives: [
      'Avviare un server Express e definire le route',
      'Scrivere middleware e usare next()',
      'Leggere parametri e corpo delle richieste',
      'Validare una richiesta POST',
      'Creare e verificare un token JWT',
      'Gestire gli errori in un solo punto',
    ],
    modules: [
      mod('Configurare il server Express', ['Importare Express', "Creare l'app", 'Ascoltare su una porta', 'Checkpoint: avviare il server'], MIN_INTERMEDIO),
      mod('Routing e middleware', ['Rotta GET di base', 'Parametri di route', 'Middleware e next()', 'Checkpoint: leggere il corpo della richiesta'], MIN_INTERMEDIO),
      mod('Dati in JSON e validazione', ['Rispondere in JSON', 'Leggere un parametro', 'Trovare un elemento', 'Checkpoint: validare una richiesta POST'], MIN_INTERMEDIO),
      mod('JWT e password', ['Creare un token', 'Verificare un token', 'Hash della password', "Checkpoint: leggere il token dall'header"], MIN_INTERMEDIO),
      mod('Errori, test e produzione', ['Risposta 404', 'Assert di base', 'Gestore centrale degli errori', 'Checkpoint: risposta di errore'], MIN_INTERMEDIO),
    ],
    requirements: ['Basi di JavaScript: variabili, funzioni, oggetti'],
    includes: INCLUDES,
    skills: ['Node.js', 'Express', 'Middleware', 'JWT', 'bcrypt'],
  },

  'java-enterprise': {
    title: 'Java Enterprise',
    tag: 'Backend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Febbraio 2026',
    imageUrl: '/corsi/java.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Le basi di Java e della programmazione a oggetti: classi, collection, eccezioni, input e incapsulamento.',
    longDescription: `Il corso copre le fondamenta di Java: sintassi, tipi, il metodo main, classi e oggetti. Poi passa alle collection (ArrayList e HashMap), alle eccezioni e alla lettura dell'input con Scanner.

L'ultima sezione riguarda incapsulamento, getter ed ereditarietà. Spring e gli altri framework non ci sono: il corso serve a darti basi solide prima di arrivarci.`,
    objectives: [
      'Scrivere e avviare un programma con il metodo main',
      'Definire classi con costruttore e metodi',
      'Usare ArrayList e HashMap',
      'Gestire le eccezioni con try/catch',
      'Leggere input con Scanner',
      'Applicare incapsulamento ed ereditarietà',
    ],
    modules: [
      mod('Sintassi, tipi e variabili', ['Stampare in console', 'Dichiarare variabili', 'Il metodo main', 'Checkpoint: variabili e output'], MIN_INTERMEDIO),
      mod('Classi, oggetti e metodi', ['Definire una classe', 'Costruttore con this', 'Creare un oggetto', 'Checkpoint: classe con metodo'], MIN_INTERMEDIO),
      mod('Collection e generics', ['Importare java.util', 'Creare una ArrayList', 'Aggiungere un elemento', 'Checkpoint: HashMap chiave-valore'], MIN_INTERMEDIO),
      mod('Eccezioni e input', ['Blocco try/catch', 'Importare Scanner', 'Leggere una riga', 'Checkpoint: lettura con gestione degli errori'], MIN_INTERMEDIO),
      mod('Principi OOP di base', ['Campi privati', 'Metodi getter', 'Ereditarietà', 'Checkpoint: classe incapsulata'], MIN_INTERMEDIO),
    ],
    requirements: ['Basi di programmazione in un linguaggio qualsiasi'],
    includes: INCLUDES,
    skills: ['Java', 'OOP', 'Collection', 'Eccezioni'],
  },

  'javascript-pro': {
    title: 'JavaScript Pro',
    tag: 'Fullstack',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Marzo 2026',
    imageUrl: '/corsi/javascript.png',
    instructor: INSTRUCTOR,
    shortDesc: 'JavaScript da zero: variabili, funzioni, array e oggetti, DOM, eventi e codice asincrono.',
    longDescription: `Il corso parte dalle basi del linguaggio: let e const, tipi primitivi, operatori. Poi funzioni, parametri di default, arrow function, array e oggetti con map, filter e reduce.

Nella seconda parte lavori sulla pagina: selezioni elementi del DOM, ascolti eventi, cambi il contenuto. Chiudi con promise, async/await e gestione degli errori.`,
    objectives: [
      'Dichiarare variabili con let e const e riconoscere i tipi',
      'Scrivere funzioni, anche arrow function',
      'Usare map, filter e reduce sugli array',
      'Selezionare elementi del DOM e reagire agli eventi',
      'Scrivere codice asincrono con promise e async/await',
    ],
    modules: [
      mod('Variabili e tipi', ['let e const', 'Tipi primitivi e typeof', 'Espressioni e operatori', 'Checkpoint: catena di calcoli'], MIN_BASE),
      mod('Funzioni e scope', ['Funzioni con parametri', 'Parametri di default e rest', 'Arrow function', 'Checkpoint: calcolatrice modulare'], MIN_BASE),
      mod('Array e oggetti', ['push, splice e slice', 'map, filter e reduce', 'Proprietà e metodi degli oggetti', 'Checkpoint: gestione dati utenti'], MIN_BASE),
      mod('DOM ed eventi', ['Selezionare elementi', 'Ascoltare eventi', 'Cambiare il contenuto', 'Checkpoint: una pagina che reagisce'], MIN_BASE),
      mod('Promise e async/await', ['Creare una Promise', 'async/await', 'Errori con try/catch', 'Checkpoint: esercizio asincrono'], MIN_BASE),
    ],
    requirements: ['Nessuna esperienza di programmazione', 'Un minimo di HTML aiuta per la parte sul DOM'],
    includes: INCLUDES,
    skills: ['JavaScript', 'ES6+', 'DOM', 'Eventi', 'Async/await'],
  },

  'html-strutturale': {
    title: 'HTML Strutturale',
    tag: 'Frontend',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Gennaio 2026',
    imageUrl: '/corsi/html.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Come si scrive una pagina HTML: struttura, testi, link, media, tabelle, form e tag semantici.',
    longDescription: `Si parte dallo scheletro del documento: doctype, head, metadati, favicon. Poi titoli, paragrafi, liste e link, immagini con figure e didascalia, video.

Nelle ultime due sezioni costruisci tabelle e form con label, select e textarea, e sistemi la pagina con i tag semantici e qualche attributo ARIA.`,
    objectives: [
      'Impostare un documento HTML con i metadati giusti',
      'Usare titoli, paragrafi, liste e link',
      'Inserire immagini e video con un testo alternativo',
      'Costruire tabelle e form con le label',
      'Usare i tag semantici e gli attributi ARIA di base',
    ],
    modules: [
      mod('Struttura del documento', ['Il primo documento HTML', 'Head e metadati', 'Link e favicon', 'Checkpoint: struttura completa'], MIN_BASE),
      mod('Testi, liste e link', ['Gerarchia dei titoli', 'Paragrafi ed enfasi', 'Liste ordinate e non ordinate', 'Checkpoint: pagina con link e liste'], MIN_BASE),
      mod('Immagini e media', ["Inserire un'immagine", 'Figure e didascalia', 'Video con controlli', 'Checkpoint: galleria accessibile'], MIN_BASE),
      mod('Tabelle e form', ['Tabella di dati', 'Input e label', 'Select, textarea e button', 'Checkpoint: form di registrazione'], MIN_BASE),
      mod('Semantica, SEO e accessibilità', ['Tag semantici', 'section e aside', 'Attributi ARIA', 'Checkpoint: pagina semantica completa'], MIN_BASE),
    ],
    requirements: ['Nessuna esperienza', 'Un editor di testo e un browser'],
    includes: INCLUDES,
    skills: ['HTML', 'HTML semantico', 'Form', 'Accessibilità'],
  },

  'css-moderno': {
    title: 'CSS Moderno',
    tag: 'Frontend',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Febbraio 2026',
    imageUrl: '/corsi/css.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Selettori, box model, Flexbox, Grid, transizioni e media query.',
    longDescription: `Il corso spiega come il browser decide quale regola applicare, come funziona il box model e quali unità usare. Poi impagini con Flexbox e con Grid.

L'ultima sezione aggiunge transizioni, animazioni con keyframes e media query, per far funzionare la pagina anche su schermi piccoli.`,
    objectives: [
      'Scrivere selettori e risolvere i conflitti di specificità',
      'Usare box-sizing, margini e unità relative',
      'Costruire layout con Flexbox',
      'Costruire layout con Grid e template areas',
      'Aggiungere transizioni, animazioni e media query',
    ],
    modules: [
      mod('Selettori e specificità', ['Selettori di elemento, classe e id', 'Pseudo-classi', 'Pseudo-elementi', 'Checkpoint: specificità in conflitto'], MIN_BASE),
      mod('Box model e unità', ['box-sizing e padding', 'Margini e centratura', 'Unità relative: rem, %, vw', 'Checkpoint: una card completa'], MIN_BASE),
      mod('Flexbox', ['Container flex e allineamento', 'flex-grow, flex-shrink e flex-basis', 'flex-wrap e direzione', 'Checkpoint: navbar e griglia di card'], MIN_BASE),
      mod('Grid', ['Griglia di base con fr', 'repeat e auto-fit', 'Grid template areas', 'Checkpoint: layout completo con Grid'], MIN_BASE),
      mod('Transizioni, animazioni e media query', ['Transizioni su hover', 'Animazioni con keyframes', 'Media query', 'Checkpoint: pagina responsive'], MIN_BASE),
    ],
    requirements: ['Basi di HTML'],
    includes: INCLUDES,
    skills: ['CSS', 'Flexbox', 'Grid', 'Animazioni', 'Responsive'],
  },

  'typescript-mastery': {
    title: 'TypeScript Mastery',
    tag: 'Fullstack',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Marzo 2026',
    imageUrl: '/corsi/typescript.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Tipi, interfacce, union, generics e utility types per scrivere JavaScript con meno errori.',
    longDescription: `TypeScript aggiunge i tipi a JavaScript e segnala molti errori prima che il codice giri. Il corso parte dalle annotazioni e dall'inferenza, poi passa a interfacce, type alias, union e literal types.

Dopo i generics e le funzioni tipizzate, l'ultima sezione guarda al lavoro di tutti i giorni: tsconfig.json, utility types e narrowing.`,
    objectives: [
      'Annotare variabili e funzioni ed evitare any',
      'Descrivere i dati con interface e type',
      'Usare union, literal types e generics',
      'Tipizzare callback e parametri opzionali',
      'Configurare tsconfig.json e usare le utility types',
    ],
    modules: [
      mod('Tipi e annotazioni', ['Annotazioni di base', 'Inferenza dei tipi', 'Evitare any', 'Checkpoint: mappa dei tipi'], MIN_INTERMEDIO),
      mod('Interface e type alias', ["Definire un'interfaccia", 'Proprietà opzionali', 'Type alias e union', 'Checkpoint: modello di dati'], MIN_INTERMEDIO),
      mod('Union e generics', ['Union', 'Literal types', 'Generics di base', 'Checkpoint: un risultato generico'], MIN_INTERMEDIO),
      mod('Funzioni tipizzate', ['Parametri e valore di ritorno', 'Callback tipizzate', 'Parametri di default e opzionali', 'Checkpoint: pipeline di trasformazioni'], MIN_INTERMEDIO),
      mod('TypeScript nel lavoro reale', ['tsconfig.json', 'Utility types', 'Narrowing', 'Checkpoint: cheat sheet'], MIN_INTERMEDIO),
    ],
    requirements: ['Basi di JavaScript: funzioni, array, oggetti'],
    includes: INCLUDES,
    skills: ['TypeScript', 'Interface', 'Generics', 'Utility types'],
  },

  'react-modern-frontend': {
    title: 'React & Modern Frontend',
    tag: 'Frontend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Aprile 2026',
    imageUrl: '/corsi/react.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Componenti, props, state, eventi, liste, useEffect e composizione.',
    longDescription: `Il corso spiega come si ragiona in React: componenti come funzioni, props in sola lettura, state che cambia e fa ridisegnare l'interfaccia. Poi render condizionale, liste con map e la prop key.

Nelle ultime sezioni vedi useEffect con il cleanup e alcuni modi per comporre i componenti: children, container e presentational, higher-order component. Gli esercizi sono in JavaScript e riproducono la logica di state ed effetti, così vedi cosa succede dietro gli hook.`,
    objectives: [
      'Scrivere componenti con props e valori di default',
      'Gestire state ed eventi',
      'Mostrare elementi in modo condizionale e generare liste',
      'Usare useEffect e la funzione di cleanup',
      'Comporre componenti con children e HOC',
    ],
    modules: [
      mod('Componenti e props', ['Componente funzione', 'Props con valori di default', 'Comporre componenti', 'Checkpoint: card di prodotto'], MIN_INTERMEDIO),
      mod('State ed eventi', ['Come funziona useState', 'Contatore con eventi', 'Più stati nello stesso componente', 'Checkpoint: todo list'], MIN_INTERMEDIO),
      mod('Render condizionale e liste', ['Render condizionale con il ternario', 'Liste con map', 'Filtrare e mostrare', 'Checkpoint: lista filtrata con contatori'], MIN_INTERMEDIO),
      mod('useEffect e stato', ['Effetto con cleanup', 'Contatore con useEffect', 'Caricare dati con useEffect', 'Checkpoint: cronometro'], MIN_INTERMEDIO),
      mod('Composizione dei componenti', ['Componenti con children', 'Container e presentational', 'Higher-order component', 'Checkpoint: sistema di layout'], MIN_INTERMEDIO),
    ],
    requirements: ['JavaScript: array, oggetti, arrow function', 'Basi di HTML'],
    includes: INCLUDES,
    skills: ['React', 'JSX', 'Hooks', 'Componenti'],
  },

  'nextjs-fullstack-pro': {
    title: 'Next.js Fullstack Pro',
    tag: 'Frontend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Giugno 2026',
    imageUrl: '/corsi/next.png',
    instructor: INSTRUCTOR,
    shortDesc: 'App Router, rendering statico e dinamico, API route, Server Actions, cache e deploy.',
    longDescription: `Il corso usa l'App Router di Next.js. Parti da pagine e layout, poi vedi quando una pagina è statica, quando è dinamica e quando si rigenera con revalidate.

Dopo scrivi API route e Server Actions, gestisci la cache con i tag e la revalidazione on demand. L'ultima sezione riguarda variabili d'ambiente, next/image, next/link e i controlli da fare prima del deploy.`,
    objectives: [
      'Organizzare le route con page e layout',
      'Scegliere tra rendering statico, dinamico e ISR',
      'Scrivere API route GET e POST',
      'Usare le Server Actions',
      'Gestire cache e revalidazione',
      'Preparare il progetto per il deploy',
    ],
    modules: [
      mod('App Router, page e layout', ['Struttura di una page', 'Layout con children', 'Esportare i metadata', 'Checkpoint: gerarchia di route'], MIN_INTERMEDIO),
      mod('Rendering: statico, dinamico, ISR', ['Fetch con cache', 'ISR con revalidate', 'Rendering dinamico', 'Checkpoint: scegliere la strategia'], MIN_INTERMEDIO),
      mod('API route e Server Actions', ['API route GET', 'API route POST con body', 'Server Action con "use server"', 'Checkpoint: CRUD completo'], MIN_INTERMEDIO),
      mod('Data fetching e cache', ['Fetch con tag', 'Revalidazione on demand', 'Cache delle funzioni server', 'Checkpoint: strategia di cache'], MIN_INTERMEDIO),
      mod('Deploy e variabili d\'ambiente', ["Variabili d'ambiente", 'next/image', 'next/link', 'Checkpoint: checklist di deploy'], MIN_INTERMEDIO),
    ],
    requirements: ['React: componenti, props, state', 'JavaScript moderno'],
    includes: INCLUDES,
    skills: ['Next.js', 'App Router', 'Server Actions', 'Caching'],
  },

  'angular-enterprise': {
    title: 'Angular Enterprise',
    tag: 'Frontend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Maggio 2026',
    imageUrl: '/corsi/angular.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Componenti, data binding, servizi, dependency injection, routing, HttpClient e test.',
    longDescription: `Il corso copre i pezzi di base di un'app Angular: componenti, template, data binding e direttive. Poi servizi e dependency injection, routing con lazy loading.

L'ultima sezione riguarda le chiamate HTTP con HttpClient, gli operatori RxJS più usati e i primi test con Jasmine e TestBed.`,
    objectives: [
      'Creare componenti e collegarli ai template',
      'Usare property binding, event binding e direttive',
      'Scrivere servizi e iniettarli nei componenti',
      'Configurare il routing e il lazy loading',
      'Fare chiamate HTTP e trasformare i dati con RxJS',
      'Scrivere un test con TestBed',
    ],
    modules: [
      mod('Architettura e componenti', ['Creare un componente', 'Template inline o in un file separato', 'Registrare il componente', 'Checkpoint: componente completo'], MIN_INTERMEDIO),
      mod('Data binding e direttive', ['Interpolazione e property binding', 'Event binding', 'Direttive per condizioni e liste', 'Checkpoint: direttive e binding'], MIN_INTERMEDIO),
      mod('Servizi e dependency injection', ['Creare un servizio', 'Iniettare un servizio', 'Servizio con HttpClient', 'Checkpoint: servizi e DI'], MIN_INTERMEDIO),
      mod('Routing e lazy loading', ['Definire le route', 'Registrare il router', 'Lazy loading', 'Checkpoint: routing completo'], MIN_INTERMEDIO),
      mod('HTTP, observable e test', ['HttpClient: GET e POST', 'Operatori RxJS: pipe e map', 'Test con Jasmine e TestBed', 'Checkpoint: HTTP e test'], MIN_INTERMEDIO),
    ],
    requirements: ['Basi di TypeScript', 'HTML e CSS'],
    includes: INCLUDES,
    skills: ['Angular', 'TypeScript', 'RxJS', 'Dependency injection'],
  },

  'tailwind-css': {
    title: 'Tailwind CSS',
    tag: 'Frontend',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Giugno 2026',
    imageUrl: '/corsi/tailwind.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Tailwind CSS dalla configurazione ai componenti: layout, tipografia, colori, responsive e dark mode.',
    longDescription: `Tailwind è un framework CSS basato su classi di utilità: lo stile si scrive nell'HTML, con classi piccole che si combinano. Il corso parte dalla configurazione e dalle prime classi per spaziature e testo.

Poi costruisci layout con flex e grid, lavori su colori e tipografia, aggiungi breakpoint, stati hover e focus e dark mode. Alla fine estrai componenti riusabili con @apply.`,
    objectives: [
      'Configurare Tailwind in un progetto',
      'Costruire layout con le classi flex e grid',
      'Gestire colori, tipografia e stati',
      'Rendere una pagina responsive e aggiungere la dark mode',
      'Creare componenti riusabili con @apply',
    ],
    modules: [
      mod('Configurazione e prime classi', ['Configurazione di base', 'Importare Tailwind nel CSS', 'Spaziature e testo', 'Checkpoint: setup completo'], MIN_BASE),
      mod('Layout e spaziature', ['Flexbox con le classi', 'Grid con le classi', 'Container centrato', 'Checkpoint: layout completo'], MIN_BASE),
      mod('Tipografia e colori', ['Colori di sfondo e testo', 'Tipografia', 'Colori per gli stati', 'Checkpoint: card con tipografia e colori'], MIN_BASE),
      mod('Responsive e varianti', ['Breakpoint', 'Hover e focus', 'Dark mode', 'Checkpoint: layout responsive'], MIN_BASE),
      mod('Componenti e ottimizzazione', ['Bottone con @apply', 'Card con @apply', 'Ridurre il CSS generato', 'Checkpoint: piccola libreria di componenti'], MIN_BASE),
    ],
    requirements: ['Basi di HTML e CSS'],
    includes: INCLUDES,
    skills: ['Tailwind CSS', 'Responsive', 'Dark mode', 'Componenti'],
  },

  'chrome-extensions': {
    title: 'Chrome Extensions',
    tag: 'Frontend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Giugno 2026',
    imageUrl: '/corsi/chrome.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Estensioni Chrome con Manifest V3: content script, popup, service worker, messaggi e storage.',
    longDescription: `Il corso spiega come è fatta un'estensione Chrome con Manifest V3: il file manifest.json, i permessi, il popup. Poi scrivi content script che modificano le pagine e un service worker che lavora in background.

Dopo fai parlare tra loro le parti dell'estensione con i messaggi e salvi dati con chrome.storage. L'ultima sezione prepara l'estensione per la pubblicazione: icone, permessi minimi, manifest completo.`,
    objectives: [
      'Scrivere un manifest.json con i permessi giusti',
      'Modificare le pagine con un content script',
      'Gestire popup e service worker',
      'Scambiare messaggi tra le parti dell\'estensione',
      'Salvare dati con chrome.storage',
      'Preparare l\'estensione per il Chrome Web Store',
    ],
    modules: [
      mod('manifest.json e componenti', ['Struttura del manifest.json', 'Permessi', 'Definire un popup', 'Checkpoint: manifest completo'], MIN_INTERMEDIO),
      mod('Content script e DOM', ['Dichiarare un content script', 'Modificare il DOM', 'Match pattern', 'Checkpoint: content script completo'], MIN_INTERMEDIO),
      mod('Popup e service worker', ['Struttura del popup', 'Ciclo di vita del service worker', 'Popup e service worker che comunicano', 'Checkpoint: popup e service worker'], MIN_INTERMEDIO),
      mod('Messaggi e storage', ['Salvare dati con chrome.storage', 'Inviare e ricevere messaggi', 'storage.sync tra dispositivi', 'Checkpoint: messaggi e storage'], MIN_INTERMEDIO),
      mod('Pubblicazione', ['Icone', 'Permessi minimi', 'Manifest per la pubblicazione', 'Checkpoint: estensione pronta da pubblicare'], MIN_INTERMEDIO),
    ],
    requirements: ['JavaScript: funzioni, eventi, DOM', 'Google Chrome'],
    includes: INCLUDES,
    skills: ['Manifest V3', 'Chrome API', 'Service worker', 'chrome.storage'],
  },

  'landing-page-design': {
    title: 'Landing Page Design',
    tag: 'Frontend',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Giugno 2026',
    imageUrl: '/corsi/landing.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Una landing page con HTML, CSS e JavaScript: struttura, layout, colori, tipografia, interazioni e responsive.',
    longDescription: `Costruisci una landing page completa senza framework. Parti dalla struttura: hero, sezione con i vantaggi, testimonianze. Poi la impagini con Flexbox e Grid e lavori su palette, scala tipografica e spaziature.

Aggiungi un po' di JavaScript (menu mobile, scroll, navbar fissa, validazione del form) e chiudi con media query mobile-first, contrasto e attributi ARIA.`,
    objectives: [
      'Strutturare una landing con HTML semantico',
      'Impaginarla con Flexbox e Grid',
      'Scegliere colori, tipografia e spaziature con le variabili CSS',
      'Aggiungere menu mobile, navbar fissa e validazione del form',
      'Renderla responsive e accessibile',
    ],
    modules: [
      mod('Struttura HTML', ['Hero semantica', 'Sezione dei vantaggi', 'Testimonianze', 'Checkpoint: struttura completa'], MIN_BASE),
      mod('Layout con Flexbox e Grid', ['Container e tipografia', 'Stile del bottone principale', 'Griglia dei vantaggi', 'Checkpoint: layout completo'], MIN_BASE),
      mod('Colori, tipografia e spaziature', ['Palette con variabili CSS', 'Scala tipografica', 'Spaziature coerenti', 'Checkpoint: design della landing'], MIN_BASE),
      mod('Interazioni con JavaScript', ['Menu hamburger', 'Scroll fluido', 'Navbar fissa allo scroll', 'Checkpoint: form validato'], MIN_BASE),
      mod('Responsive e accessibilità', ['Media query mobile-first', 'Griglia responsive', 'ARIA e contrasto', 'Checkpoint: landing responsive e accessibile'], MIN_BASE),
    ],
    requirements: ['Basi di HTML e CSS'],
    includes: INCLUDES,
    skills: ['HTML', 'CSS', 'JavaScript', 'Responsive', 'Accessibilità'],
  },

  'nextjs-saas': {
    title: 'Next.js SaaS Starter',
    tag: 'Frontend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Luglio 2026',
    imageUrl: '/corsi/next-saas.png',
    instructor: INSTRUCTOR,
    shortDesc: "Le parti di una SaaS con Next.js: route della dashboard, login, Stripe, Supabase e variabili d'ambiente.",
    longDescription: `Il corso prende i pezzi che servono a una SaaS e li vede uno per uno. Prima la struttura delle route con l'App Router, poi sessione e login con email.

Dopo integri Stripe (sessione di checkout e verifica della firma del webhook), leggi e aggiorni i dati su Supabase e configuri le variabili d'ambiente per la produzione.`,
    objectives: [
      'Organizzare le route di una dashboard con l\'App Router',
      'Distinguere Server e Client Components',
      'Leggere la sessione e proteggere le pagine',
      'Creare un checkout Stripe e verificare i webhook',
      'Leggere e aggiornare dati su Supabase',
      "Configurare le variabili d'ambiente",
    ],
    modules: [
      mod('Route di una SaaS', ['Struttura delle route', 'Route dinamiche', 'Server e Client Components', 'Checkpoint: struttura della dashboard'], MIN_INTERMEDIO),
      mod('Autenticazione e sessioni', ['Recuperare la sessione', 'Login con email', "Leggere l'utente", 'Checkpoint: proteggere la dashboard'], MIN_INTERMEDIO),
      mod('Pagamenti con Stripe', ['Sessione di checkout', 'Modalità di pagamento', 'Verificare la firma del webhook', "Checkpoint: gestire l'evento di pagamento"], MIN_INTERMEDIO),
      mod('Dati su Supabase', ['Query di selezione', 'Filtrare con eq', 'Aggiornare i dati', 'Checkpoint: dati dei progetti'], MIN_INTERMEDIO),
      mod('Configurazione per la produzione', ['Variabili lato server', 'Variabili pubbliche', 'File .env locale', 'Checkpoint: configurare le variabili'], MIN_INTERMEDIO),
    ],
    requirements: ['React e basi di Next.js', 'JavaScript moderno'],
    includes: INCLUDES,
    skills: ['Next.js', 'Stripe', 'Supabase', 'Auth'],
  },

  'go-backend': {
    title: 'Go Backend',
    tag: 'Backend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Luglio 2026',
    imageUrl: '/corsi/go.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Go per il backend: tipi, struct e metodi, goroutine e channel, un server HTTP e i primi test.',
    longDescription: `Il corso parte dalla sintassi di Go: var e :=, costanti, tipi di base. Poi funzioni, struct e metodi.

Dopo vedi la concorrenza con goroutine e channel, scrivi un piccolo server HTTP con net/http e il router chi, e chiudi con go test e go build.`,
    objectives: [
      'Dichiarare variabili e costanti',
      'Scrivere funzioni, struct e metodi',
      'Usare goroutine e channel',
      'Scrivere un server HTTP con i suoi handler',
      'Scrivere un test e compilare il programma',
    ],
    modules: [
      mod('Sintassi, variabili e tipi', ['var e :=', 'Costanti', 'Tipi di base e fmt.Println', 'Checkpoint: dichiara e stampa'], MIN_INTERMEDIO),
      mod('Funzioni, struct e metodi', ['Funzione con parametri e ritorno', 'Definire una struct', 'Metodi su una struct', 'Checkpoint: struct con metodo'], MIN_INTERMEDIO),
      mod('Goroutine e channel', ['Avviare una goroutine', 'Creare un channel', 'Ricevere da un channel', 'Checkpoint: goroutine con channel'], MIN_INTERMEDIO),
      mod('API REST', ['Creare un server con net/http', 'Scrivere un handler', 'Registrare le route', 'Checkpoint: API REST completa'], MIN_INTERMEDIO),
      mod('Test e build', ['Scrivere un test', 'go test e go build', 'Compilare ed eseguire', 'Checkpoint: test e build'], MIN_INTERMEDIO),
    ],
    requirements: ['Basi di programmazione in un linguaggio qualsiasi'],
    includes: INCLUDES,
    skills: ['Go', 'Goroutine', 'net/http', 'Test'],
  },

  'docker-devops': {
    title: 'Docker & DevOps',
    tag: 'Backend',
    level: 'Intermedio',
    duration: 4,
    price: 0,
    lastUpdated: 'Maggio 2026',
    imageUrl: '/corsi/docker.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Immagini e container, Dockerfile, volumi, reti, docker compose e una pipeline CI con GitHub Actions.',
    longDescription: `Il corso parte dai comandi di base: avviare un container, vedere quelli attivi, mappare le porte. Poi scrivi un Dockerfile e costruisci un'immagine.

Dopo volumi, reti e docker compose per avviare più servizi insieme, una pipeline CI con GitHub Actions e, alla fine, tag e pubblicazione di un'immagine leggera su Docker Hub.`,
    objectives: [
      'Avviare e ispezionare container',
      'Scrivere un Dockerfile e costruire un\'immagine',
      'Usare volumi, reti e docker compose',
      'Scrivere un workflow CI con GitHub Actions',
      'Taggare e pubblicare un\'immagine',
    ],
    modules: [
      mod('Immagini e container', ['Avviare un container', 'Elencare i container attivi', 'Mappare le porte', 'Checkpoint: avvia e ispeziona'], MIN_INTERMEDIO),
      mod('Dockerfile e build', ['Un Dockerfile minimo', 'COPY e RUN', "Costruire l'immagine", 'Checkpoint: Dockerfile e build'], MIN_INTERMEDIO),
      mod('Volumi, reti e docker compose', ['Montare un volume', 'Creare una rete', 'Un servizio in compose', 'Checkpoint: avviare lo stack'], MIN_INTERMEDIO),
      mod('CI con GitHub Actions', ['Definire un workflow', 'Scegliere il runner', 'Aggiungere gli step', 'Checkpoint: pipeline CI completa'], MIN_INTERMEDIO),
      mod('Pubblicare le immagini', ["Taggare un'immagine", "Pubblicare un'immagine", "Usare un'immagine leggera", "Checkpoint: distribuire l'immagine"], MIN_INTERMEDIO),
    ],
    requirements: ['Uso di base del terminale'],
    includes: INCLUDES,
    skills: ['Docker', 'Docker Compose', 'GitHub Actions', 'CI'],
  },

  'sql-database': {
    title: 'SQL & Database Design',
    tag: 'Backend',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Luglio 2026',
    imageUrl: '/corsi/sql.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Modellare le tabelle, scrivere query con JOIN e GROUP BY, usare gli indici.',
    longDescription: `Il corso parte dalla modellazione: chiavi primarie, chiavi esterne, normalizzazione. Poi crei e modifichi tabelle, inserisci, aggiorni e cancelli righe.

Nella seconda parte scrivi query con WHERE, JOIN e GROUP BY, crei indici e leggi il piano di esecuzione per capire dove una query rallenta. Gli esempi usano PostgreSQL.`,
    objectives: [
      'Modellare tabelle con chiavi primarie ed esterne',
      'Creare e modificare tabelle con i tipi giusti',
      'Inserire, aggiornare e cancellare righe',
      'Scrivere query con WHERE, JOIN e GROUP BY',
      'Creare indici e leggere un piano di esecuzione',
    ],
    modules: [
      mod('Modellazione e normalizzazione', ['Chiave primaria', 'Chiave esterna', 'Normalizzare i dati', 'Checkpoint: modellare una relazione'], MIN_BASE),
      mod('CREATE e ALTER TABLE', ['Creare una tabella', 'Aggiungere una colonna', 'Tipi di dato comuni', 'Checkpoint: tabelle con tipi e vincoli'], MIN_BASE),
      mod('INSERT, UPDATE e DELETE', ['Inserire una riga', 'Aggiornare una riga', 'Eliminare una riga', 'Checkpoint: CRUD su una riga'], MIN_BASE),
      mod('Query: WHERE, JOIN, GROUP BY', ['Filtrare con WHERE', 'Unire tabelle con JOIN', 'Raggruppare con GROUP BY', 'Checkpoint: report con join e aggregazione'], MIN_BASE),
      mod('Indici e performance', ['Creare un indice', 'Leggere il piano di esecuzione', 'Selezionare solo le colonne che servono', 'Checkpoint: indicizzare una query'], MIN_BASE),
    ],
    requirements: ['Nessuna esperienza con i database'],
    includes: INCLUDES,
    skills: ['SQL', 'PostgreSQL', 'Modellazione dati', 'Indici'],
  },

  'git-github': {
    title: 'Git & GitHub',
    tag: 'Fullstack',
    level: 'Principiante',
    duration: 3,
    price: 0,
    lastUpdated: 'Maggio 2026',
    imageUrl: '/corsi/git.png',
    instructor: INSTRUCTOR,
    shortDesc: 'Git e GitHub per lavorare da soli e in gruppo: commit, branch, merge, remote, pull request e release.',
    longDescription: `Il corso parte dalla configurazione: nome utente, primo repository, clone. Poi staging, commit e cronologia, branch e merge.

Nella seconda parte lavori con un remote: push, pull e pull request. Chiudi con revert, tag per le release e un primo workflow di GitHub Actions.`,
    objectives: [
      'Configurare Git e creare o clonare un repository',
      'Fare commit e leggere la cronologia',
      'Lavorare con branch e merge',
      'Usare push, pull e pull request',
      'Annullare un commit e pubblicare una release',
    ],
    modules: [
      mod('Configurazione', ['Nome utente', 'Inizializzare un repository', 'Clonare un repository', 'Checkpoint: prepara il workflow'], MIN_BASE),
      mod('Commit e cronologia', ['Aggiungere file allo staging', 'Creare un commit', 'Leggere la cronologia', 'Checkpoint: registra le modifiche'], MIN_BASE),
      mod('Branch e merge', ['Creare un branch', 'Cambiare branch', 'Unire con merge', 'Checkpoint: sviluppa su un branch'], MIN_BASE),
      mod('Lavorare con un remote', ['Aggiungere un remote', 'Inviare le modifiche', 'Scaricare le modifiche', 'Checkpoint: apri una pull request'], MIN_BASE),
      mod('Release e GitHub Actions', ['Annullare un commit', 'Release con un tag', 'Automatizzare con GitHub Actions', 'Checkpoint: release e automazione'], MIN_BASE),
    ],
    requirements: ['Nessuna esperienza con Git', 'Un account GitHub gratuito'],
    includes: INCLUDES,
    skills: ['Git', 'GitHub', 'Branch', 'Pull request', 'GitHub Actions'],
  },
};

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Code2, Paintbrush, Terminal, Database, Globe, Cpu, Smartphone, Feather, FileJson, Globe2, Palette
};

export default COURSES_DATA;
export { iconMap };
export type { CoursePreview, Instructor, Module };
