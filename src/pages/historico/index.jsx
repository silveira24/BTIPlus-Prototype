// Placeholder criado pelo E1 — a página de verdade é do E4.
import { Construction } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'

export default function HistoricoPage() {
  return (
    <>
      <PageHeader titulo="Histórico acadêmico" descricao="Envie seu histórico do SIGAA para atualizar seu progresso." />
      <EmptyState icone={Construction} titulo="Em construção" descricao="Esta tela será implementada no E4." />
    </>
  )
}
