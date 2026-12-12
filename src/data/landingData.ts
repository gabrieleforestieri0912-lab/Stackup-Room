import { Code2, Globe, Target, Rocket, Database, Layout, Palette, Brain, TrendingUp, Zap, Map, Calendar, Lightbulb, Megaphone, Wrench, DollarSign } from 'lucide-react'

export interface CourseItem {
  id: string
  title: string
  tag: string
  level: string
  duration: number
  price: number
  imageUrl: string
  color: string
  description?: string
  skills?: string[]
}

export interface PathItem {
  id: string;
  title: string;
  tag: string;
  duration: string;
  courses: number;
  price: number;
  color: string;
  description: string;
  highlights: string[];
  href: string;
  freeLessons: number;
}

export const PATHS: PathItem[] = [
  {
    id: 'frontend',
    title: 'Frontend Developer',
    tag: 'Interfacce per il web',
    duration: '12 settimane',
    courses: 5,
    price: 299,
    color: 'orange',
    description: 'Da HTML e CSS fino a React e Next.js, passando per JavaScript e TypeScript.',
    highlights: ['HTML e CSS semantico', 'JavaScript moderno', 'React e Next.js', 'Tailwind e TypeScript'],
    href: '/path/frontend',
    freeLessons: 3,
  },
  {
    id: 'backend',
    title: 'Backend Developer',
    tag: 'Server, API e database',
    duration: '14 settimane',
    courses: 5,
    price: 349,
    color: 'blue',
    description: "API REST, database, autenticazione e deploy: la parte di un'app che l'utente non vede.",
    highlights: ['Node.js ed Express', 'Python e FastAPI', 'SQL e PostgreSQL', 'Autenticazione e API'],
    href: '/path/backend',
    freeLessons: 3,
  },
  {
    id: 'fullstack',
    title: 'Fullstack Mastery',
    tag: 'Frontend e backend insieme',
    duration: '24 settimane',
    courses: 11,
    price: 699,
    color: 'purple',
    description: "Frontend e backend nello stesso percorso: dal database all'interfaccia, fino al deploy.",
    highlights: ['Frontend e backend', 'DevOps e CI/CD', 'System design', 'Deploy e monitoraggio'],
    href: '/path/fullstack',
    freeLessons: 5,
  },
  {
    id: 'mobile',
    title: 'Mobile Developer',
    tag: 'App per iOS e Android',
    duration: '10 settimane',
    courses: 2,
    price: 249,
    color: 'emerald',
    description: 'App per iOS e Android con React Native, dalla prima schermata alla pubblicazione sugli store.',
    highlights: ['React Native', 'Navigazione e API', 'Pubblicazione sugli store'],
    href: '/path/mobile',
    freeLessons: 2,
  },
  {
    id: 'devops',
    title: 'DevOps Engineer',
    tag: 'Container, CI/CD e cloud',
    duration: '10 settimane',
    courses: 4,
    price: 279,
    color: 'orange',
    description: 'Container, pipeline CI/CD, cloud e monitoraggio: come si porta il codice in produzione e lo si tiene in piedi.',
    highlights: ['Docker e Kubernetes', 'Pipeline CI/CD', 'Cloud (AWS, GCP, Azure)', 'Monitoraggio e log'],
    href: '/path/devops',
    freeLessons: 2,
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    tag: 'Modelli e agenti AI',
    duration: '16 settimane',
    courses: 6,
    price: 449,
    color: 'pink',
    description: 'Python per il machine learning, LLM, RAG e agenti, fino al deploy di un modello.',
    highlights: ['Python per il ML', 'LLM e agenti AI', 'RAG e database vettoriali', 'Deploy di modelli'],
    href: '/path/ai-ml',
    freeLessons: 4,
  },
  {
    id: 'data-science',
    title: 'Data Scientist',
    tag: 'Analisi dei dati',
    duration: '12 settimane',
    courses: 4,
    price: 329,
    color: 'yellow',
    description: 'SQL, Python, grafici e statistica per leggere i dati e usarli nelle decisioni.',
    highlights: ["SQL e Python per l'analisi", 'Pandas e NumPy', 'Dashboard (Tableau, Looker)', 'Modelli statistici'],
    href: '/path/data-science',
    freeLessons: 3,
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity Analyst',
    tag: 'Sicurezza di sistemi e reti',
    duration: '12 settimane',
    courses: 4,
    price: 379,
    color: 'red',
    description: 'Sicurezza delle reti, ethical hacking e risposta agli incidenti.',
    highlights: ['Sicurezza delle reti', 'Ethical hacking', 'Risposta agli incidenti', 'Compliance e audit'],
    href: '/path/cybersecurity',
    freeLessons: 2,
  },
]

// duration = ore stimate. Ogni corso ha 5 sezioni e 20 esercizi brevi
// (vedi src/data/course-content): 3 ore per i corsi base, 4 per gli intermedi.
export const COURSES_DATA: CourseItem[] = [
  { id: 'python-mastery', title: 'Python Mastery', tag: 'Backend', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/python.png', color: '#3776AB', description: 'Python da zero: tipi, funzioni, liste e dizionari, file, eccezioni e classi.', skills: ['Python', 'Funzioni', 'Classi'] },
  { id: 'java-enterprise', title: 'Java Enterprise', tag: 'Backend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/java.png', color: '#ED8B00', description: 'Le basi di Java e della programmazione a oggetti: classi, collection, eccezioni, incapsulamento.', skills: ['Java', 'OOP', 'Collection'] },
  { id: 'javascript-pro', title: 'JavaScript Pro', tag: 'Fullstack', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/javascript.png', color: '#F7DF1E', description: 'JavaScript da zero: funzioni, array e oggetti, DOM, eventi e async/await.', skills: ['ES6+', 'DOM', 'Async/await'] },
  { id: 'html-strutturale', title: 'HTML Strutturale', tag: 'Frontend', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/html.png', color: '#E34F26', description: 'Come si scrive una pagina HTML pulita: struttura, form, tag semantici e accessibilità di base.', skills: ['HTML', 'HTML semantico', 'Accessibilità'] },
  { id: 'css-moderno', title: 'CSS Moderno', tag: 'Frontend', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/css.png', color: '#1572B6', description: 'Selettori, box model, Flexbox, Grid, animazioni e media query.', skills: ['Flexbox', 'Grid', 'Animazioni'] },
  { id: 'typescript-mastery', title: 'TypeScript Mastery', tag: 'Fullstack', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/typescript.png', color: '#3178C6', description: 'Tipi, interfacce, union e generics per scrivere JavaScript con meno errori.', skills: ['TypeScript', 'Generics', 'Utility types'] },
  { id: 'node-express-api', title: 'Node.js & Express API', tag: 'Backend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/node.png', color: '#339933', description: 'Un server Express da zero: route, middleware, JSON, JWT e gestione degli errori.', skills: ['Node.js', 'Express', 'JWT'] },
  { id: 'react-modern-frontend', title: 'React & Modern Frontend', tag: 'Frontend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/react.png', color: '#61DAFB', description: 'Componenti, props, state, liste, useEffect e composizione.', skills: ['React', 'Hooks', 'JSX'] },
  { id: 'nextjs-fullstack-pro', title: 'Next.js Fullstack Pro', tag: 'Frontend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/next.png', color: '#000000' },
  { id: 'angular-enterprise', title: 'Angular Enterprise', tag: 'Frontend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/angular.png', color: '#DD0031' },
  { id: 'tailwind-css', title: 'Tailwind CSS', tag: 'Frontend', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/tailwind.png', color: '#06B6D4', description: 'Lo stile con le classi di utilità: layout, colori, responsive, dark mode e componenti.', skills: ['Tailwind', 'Responsive', 'Dark mode'] },
  { id: 'chrome-extensions', title: 'Chrome Extensions', tag: 'Frontend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/chrome.png', color: '#4285F4', description: 'Estensioni Chrome con Manifest V3: content script, popup, service worker e storage.', skills: ['Manifest V3', 'Chrome API', 'Service worker'] },
  { id: 'landing-page-design', title: 'Landing Page Design', tag: 'Frontend', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/landing.png', color: '#FF6B6B', description: "Una landing page completa con HTML, CSS e un po' di JavaScript, dal layout al responsive.", skills: ['HTML', 'CSS', 'Design', 'Responsive'] },
  { id: 'nextjs-saas', title: 'Next.js SaaS Starter', tag: 'Frontend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/next-saas.png', color: '#000000', description: 'Le parti di una SaaS con Next.js: login, pagamenti con Stripe, dati su Supabase, configurazione.', skills: ['Next.js', 'Stripe', 'Supabase', 'Auth'] },
  { id: 'go-backend', title: 'Go Backend', tag: 'Backend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/go.png', color: '#00ADD8', description: 'Backend con Go: struct, goroutine e channel, un server HTTP con net/http e i primi test.', skills: ['Go', 'net/http', 'Goroutine', 'Test'] },
  { id: 'docker-devops', title: 'Docker & DevOps', tag: 'Backend', level: 'Intermedio', duration: 4, price: 0, imageUrl: '/corsi/docker.png', color: '#2496ED', description: 'Container, Dockerfile, docker compose e una pipeline CI con GitHub Actions.', skills: ['Docker', 'Docker Compose', 'GitHub Actions', 'CI'] },
  { id: 'sql-database', title: 'SQL & Database Design', tag: 'Backend', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/sql.png', color: '#336791', description: 'Database relazionali: modellazione, tabelle, query con JOIN e GROUP BY, indici.', skills: ['SQL', 'PostgreSQL', 'Modellazione dati', 'Indici'] },
  { id: 'git-github', title: 'Git & GitHub', tag: 'Fullstack', level: 'Principiante', duration: 3, price: 0, imageUrl: '/corsi/git.png', color: '#F05032', description: 'Commit, branch, merge, remote e pull request: quello che serve per usare Git ogni giorno.', skills: ['Git', 'GitHub', 'Branch', 'Pull request'] },
]

export const COURSES_PREVIEW = COURSES_DATA.slice(0, 6)

export const FAQ = [
  {
    q: "Quali corsi offre Stackup?",
    a: `Il catalogo ha ${COURSES_DATA.length} corsi pratici tra frontend, backend e strumenti di lavoro: HTML, CSS, JavaScript, TypeScript, React, Next.js, Angular, Tailwind CSS, Python, Java, Go, Node.js, SQL, Docker, Git e altri. Ogni corso ha cinque sezioni di teoria e venti esercizi con correzione automatica.`
  },
  {
    q: "I corsi sono adatti a principianti?",
    a: "Sì. I corsi di livello Principiante partono dalle basi e non chiedono esperienza. Quelli di livello Intermedio danno per scontati i fondamenti: ogni scheda corso dice cosa serve sapere prima."
  },
  {
    q: "Come funzionano le call 1:1?",
    a: "Con l'abbonamento a Stackup Room hai una videocall 1:1 a settimana con Gabriele Forestieri, il founder, e il suo supporto per costruire la tua startup. C'è anche una videocall di gruppo riservata agli abbonati. L'offerta completa è nella pagina Abbonamento."
  },
  {
    q: "Ricevo una certificazione?",
    a: "Sì. Quando completi tutti gli esercizi di un corso ricevi un certificato di completamento Stackup, che puoi citare nel curriculum o su LinkedIn."
  },
  {
    q: "Posso accedere ai corsi da mobile?",
    a: "Sì, il sito funziona da computer, tablet e telefono."
  },
  {
    q: "Che supporto ho dopo l'iscrizione?",
    a: "I corsi gratuiti li segui in autonomia. Con l'abbonamento entri nella community privata della Room (chat, classifiche, eventi), usi il coach AI e gli standup giornalieri e hai le call con il founder: una 1:1 a settimana e una di gruppo. Piani e prezzi sono nella pagina Abbonamento."
  }
]

export interface GuideCard {
  id: string;
  title: string;
  desc: string;
  tag: string;
  color: string;
  icon: React.ElementType;
  href: string;
}

export const GUIDE_CARDS: GuideCard[] = [
  {
    id: 'validazione',
    title: "Validare un'idea",
    desc: 'Come identificare un problema reale e verificare che qualcuno sia disposto a pagare per la soluzione.',
    tag: 'Ideazione',
    color: 'orange',
    icon: Lightbulb,
    href: '/guide/validare-idea',
  },
  {
    id: 'stack',
    title: 'Scegliere lo stack',
    desc: 'Next.js, Supabase, Vercel: pochi strumenti per andare online presto senza complicarsi la vita.',
    tag: 'Tecnologia',
    color: 'blue',
    icon: Code2,
    href: '/guide/scegliere-stack',
  },
  {
    id: 'pricing',
    title: 'Pricing & monetizzazione',
    desc: 'Freemium, pagamento a consumo o piani a livelli: come scegliere il prezzo senza perdere utenti.',
    tag: 'Business',
    color: 'emerald',
    icon: DollarSign,
    href: '/guide/pricing-gtm',
  },
  {
    id: 'gotomarket',
    title: 'Go-to-market solitario',
    desc: 'Product Hunt, Reddit, X: come lanciare con poco budget quando lavori da solo.',
    tag: 'Marketing',
    color: 'purple',
    icon: TrendingUp,
    href: '/guide/go-to-market',
  },
  {
    id: 'ai-first-strategy',
    title: 'Strategia di prodotto AI-first',
    desc: 'Progettare il prodotto partendo da quello che fa l\'AI, non dall\'interfaccia.',
    tag: 'Prodotto',
    color: 'red',
    icon: Target,
    href: '/guide/ai-first-strategy',
  },
  {
    id: 'tooling-automation',
    title: 'Tooling & automazione',
    desc: 'Automatizzare quello che non è il cuore del prodotto: CI/CD, monitoraggio, fatturazione, email e assistenza.',
    tag: 'Tooling',
    color: 'orange',
    icon: Wrench,
    href: '/guide/tooling-automation',
  },
  {
    id: 'debugging-mentale',
    title: 'Debugging mentale',
    desc: 'Ansia, procrastinazione e blocchi quando costruisci un prodotto da solo.',
    tag: 'Mindset',
    color: 'yellow',
    icon: Brain,
    href: '/guide/debugging-mentale',
  },
]
export interface ResourceHub {
  id: string;
  title: string;
  desc: string;
  icon: React.ElementType;
  guides: string[];
}

export const RESOURCE_HUBS: ResourceHub[] = [
  {
    id: 'ideazione',
    title: 'Ideazione & Validazione',
    desc: 'Trovare un problema reale, verificare che qualcuno lo voglia risolto e definire la proposta di valore prima di scrivere codice.',
    icon: Lightbulb,
    guides: [
      'Come trovare un problema reale',
      'Tecniche di customer discovery',
      'Validare la domanda prima del codice',
      'Analisi competitor rapida',
      'Definire la proposta di valore',
      'Dal problema all\'MVP in 2 settimane',
    ],
  },
  {
    id: 'stack',
    title: 'Stack & Tecnologia',
    desc: 'Gli strumenti per andare online presto senza complicarsi la vita.',
    icon: Code2,
    guides: [
      'Scegliere il framework giusto',
      'Next.js per MVP veloci',
      'Database e storage per startup',
      'Autenticazione',
      'Integrare l\'AI',
      'Deploy e hosting',
    ],
  },
  {
    id: 'design',
    title: 'Design & Prodotto',
    desc: 'UX, landing page e come cambiare il prodotto in base ai feedback.',
    icon: Palette,
    guides: [
      'UX per founder solitari',
      'Una landing page che converte',
      'Wireframing rapido',
      'Design system minimale',
      'User testing senza budget',
      'Cambiare in base ai feedback',
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing & Lancio',
    desc: 'Come lanciare senza budget quando sei uno sviluppatore che lavora da solo.',
    icon: Megaphone,
    guides: [
      'Lanciare su Product Hunt',
      'Content marketing per dev',
      'Build in public',
      'Reddit & community',
      'Email marketing per startup',
      'PR senza agenzia',
    ],
  },
  {
    id: 'monetizzazione',
    title: 'Monetizzazione & Growth',
    desc: 'Prezzi, retention e crescita: come un progetto diventa un business.',
    icon: TrendingUp,
    guides: [
      'Scegliere il prezzo',
      'Freemium vs paid',
      'Retention e churn',
      'Referral e viral loop',
      'Analytics e metriche',
      'Crescere senza budget',
    ],
  },
]

export interface ResourceLink {
  title: string;
  category: string;
  desc: string;
  href: string;
  memberNote: string;
  icon: React.ElementType;
  free?: boolean;
  tags: string[];
  minutes: number;
}

export const FREE_RESOURCES: ResourceLink[] = [
  {
    category: 'Template',
    title: 'Template landing page',
    desc: 'La struttura di una landing page, sezione per sezione: titolo, CTA, benefici, prova sociale, FAQ.',
    href: '/resources/template-landing',
    memberNote: '',
    icon: Rocket,
    free: true,
    tags: ['template', 'next.js', 'tailwind'],
    minutes: 15,
  },
  {
    category: 'Checklist',
    title: 'Checklist pre-lancio',
    desc: 'Cosa controllare prima di andare online: pagamenti, email, aspetti legali, il giorno del lancio.',
    href: '/resources/checklist-pre-lancio',
    memberNote: '',
    icon: Zap,
    free: true,
    tags: ['checklist', 'lancio', 'deploy'],
    minutes: 5,
  },
  {
    category: 'Guida',
    title: 'Domini e hosting',
    desc: 'Come scegliere dominio, DNS e hosting, e gli errori banali che costano caro.',
    href: '/resources/domini-hosting',
    memberNote: '',
    icon: Globe,
    free: true,
    tags: ['domini', 'hosting', 'dns'],
    minutes: 10,
  },
  {
    category: 'KIT',
    title: 'Wireframe kit per MVP',
    desc: 'Le schermate da disegnare prima di scrivere codice, tutte in grigio, per scartare presto le idee sbagliate.',
    href: '/resources/wireframe-kit',
    memberNote: '',
    icon: Layout,
    free: true,
    tags: ['figma', 'wireframe', 'mvp'],
    minutes: 20,
  },
  {
    category: 'Risorsa',
    title: 'Roadmap sviluppatore 2026',
    desc: 'Cosa studiare nel 2026, in ordine di priorità, per diventare un founder tecnico o farti assumere.',
    href: '/resources/roadmap-2026',
    memberNote: '',
    icon: Map,
    free: true,
    tags: ['roadmap', 'carriera', 'competenze'],
    minutes: 8,
  },
]

export const SHIP_RESOURCES: ResourceLink[] = [
  {
    category: 'Inizia da qui',
    title: 'Piano di 30 giorni per il primo dollaro',
    desc: "Quattro settimane per passare dall'idea al primo segnale di pagamento.",
    href: '/resources/piano-30-giorni',
    memberNote: 'Un obiettivo da verificare per ogni settimana',
    icon: Calendar,
    free: false,
    tags: ['piano', '30-giorni', 'primo-dollaro'],
    minutes: 25,
  },
  {
    category: 'Validare',
    title: 'Kit di validazione delle idee',
    desc: 'Prima di costruire, verifica che il problema esista e che sia abbastanza specifico.',
    href: '/resources/kit-validazione-idee',
    memberNote: 'Scheda, traccia per le call e griglia di valutazione',
    icon: Lightbulb,
    free: false,
    tags: ['validazione', 'idee', 'customer-discovery'],
    minutes: 15,
  },
  {
    category: 'Testare la domanda',
    title: 'Offerta + Kit di test per landing page',
    desc: "Scrivi un'offerta chiara e verifica in una settimana se interessa a qualcuno.",
    href: '/resources/kit-test-landing',
    memberNote: "Schema dell'offerta e come leggere i numeri",
    icon: Megaphone,
    free: false,
    tags: ['test', 'landing', 'offerta'],
    minutes: 20,
  },
  {
    category: 'Costruire',
    title: 'La tua prima app del fine settimana',
    desc: 'Una prima versione piccola, messa online in un weekend e fatta provare ad almeno tre persone.',
    href: '/resources/prima-app-weekend',
    memberNote: 'Il piano da venerdì sera a lunedì',
    icon: Wrench,
    free: false,
    tags: ['app', 'weekend', 'mvp'],
    minutes: 30,
  },
  {
    category: 'Crescita',
    title: 'Playbook di distribuzione organica',
    desc: 'Come cercare i primi 100 utenti senza pubblicità, uno alla volta.',
    href: '/resources/playbook-distribuzione',
    memberNote: 'Piano di 90 giorni e traccia per i messaggi diretti',
    icon: TrendingUp,
    free: false,
    tags: ['crescita', 'distribuzione', 'organico'],
    minutes: 18,
  },
  {
    category: 'Monetizzare',
    title: 'Foglio di calcolo pricing & margini',
    desc: 'Costo per utente, margine per piano e punto di pareggio: i conti per capire se il prezzo regge.',
    href: '/resources/foglio-pricing',
    memberNote: 'Quattro calcoli da fare in venti minuti',
    icon: DollarSign,
    free: false,
    tags: ['pricing', 'margini', 'costi'],
    minutes: 12,
  },
]

export const ALL_RESOURCES: ResourceLink[] = [...FREE_RESOURCES, ...SHIP_RESOURCES]
