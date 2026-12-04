// Placeholder criado pelo E1 — a página de verdade é do E7.
import { Construction } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'

export default function CaminhoPage() {
  return (
    <>
      <PageHeader titulo="Caminho de foco" descricao="Escolha sua ênfase e os certificados do PES que quer cursar." />
      <EmptyState icone={Construction} titulo="Em construção" descricao="Esta tela será implementada no E7." />
    </>
  )
}
