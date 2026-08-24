import { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, ChevronDown, Search } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card } from '@/components/ui/Card'
import { articles } from '@/data/knowledge-base'

export function KnowledgeBasePage() {
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(query.toLowerCase()) ||
      article.category.toLowerCase().includes(query.toLowerCase()),
  )

  function toggle(id: string) {
    setExpandedId((current) => (current === id ? null : id))
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-nex-text">Base de Conhecimento</h1>
            <p className="text-gray-500 mt-1">Artigos e guias para resolução rápida</p>
          </div>
          <div className="relative w-full sm:w-auto">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              aria-label="Buscar artigos"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar artigos..."
              className="w-full sm:w-72 pl-9 pr-3 py-2 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {filtered.map((article, index) => {
            const expanded = expandedId === article.id
            return (
              <Card key={article.id} delay={index * 0.05} className="p-5 flex flex-col">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-nex-yellow/20 flex items-center justify-center">
                    <BookOpen size={18} className="text-nex-yellow" />
                  </div>
                  <span className="text-xs text-gray-400">{article.views} visualizações</span>
                </div>
                <h3 className="font-semibold text-nex-text mt-3">{article.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{article.summary}</p>
                {expanded && (
                  <p className="text-sm text-gray-400 mt-3 leading-relaxed">{article.content}</p>
                )}
                <p className="text-xs text-nex-yellow font-medium mt-3">{article.category}</p>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => toggle(article.id)}
                  className="mt-4 inline-flex items-center justify-center gap-1 rounded-lg border border-[var(--color-nex-card-border)] px-3 py-2 text-sm font-medium text-nex-muted transition-colors hover:border-nex-yellow hover:text-nex-text"
                >
                  {expanded ? 'Recolher' : 'Ler artigo'}
                  <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
              </Card>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <Card className="mt-6">
            <p className="text-gray-500 text-center py-8">Nenhum artigo encontrado para "{query}".</p>
          </Card>
        )}
      </motion.div>
    </DashboardLayout>
  )
}