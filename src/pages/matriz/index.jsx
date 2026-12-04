// Placeholder criado pelo E1 — a página de verdade é do E9.
import { Construction } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'

export default function MatrizPage() {
  return (
    <>
      <PageHeader titulo="Administração da matriz" descricao="Edite disciplinas, pré-requisitos e o limite de carga horária por período." />
      <EmptyState icone={Construction} titulo="Em construção" descricao="Esta tela será implementada no E9." />
    </>
  )
}
