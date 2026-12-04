// Placeholder criado pelo E1 — a página de verdade é do E8.
import { Construction } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'

export default function PlanejamentoPage() {
  return (
    <>
      <PageHeader titulo="Planejamento de semestres" descricao="Monte os próximos semestres respeitando pré-requisitos e o limite de carga horária." />
      <EmptyState icone={Construction} titulo="Em construção" descricao="Esta tela será implementada no E8." />
    </>
  )
}
