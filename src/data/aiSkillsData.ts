import { Terminal, Search, Sparkles } from 'lucide-react'

export interface AISkill {
  id: string
  icon: React.ElementType
  category: string
  title: string
  desc: string
  tags: string[]
  href: string
  memberNote: string
}

// Per ora sono schede descrittive: non c'è un file da scaricare o installare.
// Se in futuro arriva il download, aggiorna memberNote e la pagina /ai-skills/[slug].
export const AI_SKILLS: AISkill[] = [
  {
    id: 'saas-agent-interfaces',
    icon: Terminal,
    category: 'Bundle di skill per agenti',
    title: 'Rendere il tuo SaaS usabile dagli agenti AI',
    desc: 'Come esporre il tuo SaaS ad agenti AI con una CLI, un server MCP o un’API.',
    tags: ['CLI', 'MCP', 'API'],
    href: '/ai-skills/saas-agent-interfaces',
    memberNote: 'Per ora solo descrizione, niente da scaricare',
  },
  {
    id: 'reddit-research',
    icon: Search,
    category: 'Ricerca clienti',
    title: 'Skill per la ricerca su Reddit',
    desc: 'Trova thread Reddit pertinenti e prepara bozze di risposta che rivedi tu prima di pubblicare.',
    tags: ['Agent skill', 'Ricerca thread', 'Bozze di risposta'],
    href: '/ai-skills/reddit-research',
    memberNote: 'Per ora solo descrizione, niente da scaricare',
  },
  {
    id: 'ugc-generator',
    icon: Sparkles,
    category: 'Marketing creativo',
    title: 'Skill per prompt UGC con Higgsfield',
    desc: 'Prepara bozze di prompt per video in stile UGC (demo, clip, contenuti organici) da usare con Higgsfield.',
    tags: ['Agent skill', 'Generatore di prompt', 'Formati UGC'],
    href: '/ai-skills/ugc-generator',
    memberNote: 'Per ora solo descrizione, niente da scaricare',
  },
]
