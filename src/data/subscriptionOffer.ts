// Cosa include l'abbonamento Stackup Room. Unica fonte per la pagina
// /abbonamento e per le schede prezzi della landing: se cambia l'offerta,
// si cambia qui.

/** L'offerta completa, con le parole del founder. */
export const SUBSCRIPTION_OFFER = [
  'Videochiamata di gruppo esclusiva',
  'Videochiamata 1 a 1 settimanale',
  'Impara a programmare come un vero professionista',
  'Ragiona come un vero sviluppatore e crea startup originali',
  'Supporto 1 a 1 per costruire la tua startup',
  'Comprendi cosa sono e come interagiscono frontend, backend e database, fondamentali per la programmazione',
  'Imparerai a utilizzare: HTML, CSS, JavaScript, TypeScript, React, Next.js, Angular, Flutter',
  'Apprendi l’abilità di programmare attraverso la costruzione di progetti funzionanti',
  'Applica la mentalità alla programmazione per aumentare la produttività e andare più veloce',
] as const;

/** Versione breve per le schede dei piani (uguale per tutti i piani a pagamento). */
export const PAID_FEATURES = [
  'Videochiamata 1 a 1 ogni settimana',
  'Videochiamata di gruppo riservata agli iscritti',
  'Supporto 1 a 1 per costruire la tua startup',
  'Tutti i corsi e i percorsi',
  'Community della Room: chat, stanze, rete ed eventi',
  'Classifiche di ricavi, streak e contributi',
] as const;

/** Piani nello stesso ordine della landing; il prezzo pagato è quello del checkout Stripe. */
export const SUBSCRIPTION_PLANS = [
  { id: 'annuale', label: 'Annuale', price: '€297', period: 'all’anno', monthly: '€24,75 al mese' },
  { id: '6mesi', label: '6 mesi', price: '€147', period: 'ogni 6 mesi', monthly: '€24,50 al mese' },
  { id: '3mesi', label: '3 mesi', price: '€74', period: 'ogni 3 mesi', monthly: '€24,67 al mese' },
] as const;
