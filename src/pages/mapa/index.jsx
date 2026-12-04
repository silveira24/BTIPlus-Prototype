// Placeholder criado pelo E1 — a página de verdade é do E6.
import { Construction } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'

export default function MapaPage() {
  return (
    <>
      <PageHeader titulo="Mapa de pré-requisitos" descricao="Veja o que cada disciplina exige e o que ela libera." />
      <EmptyState icone={Construction} titulo="Em construção" descricao="Esta tela será implementada no E6." />
    </>
  )
}
