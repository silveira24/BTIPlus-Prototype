// Placeholder criado pelo E1 — o E3 refaz esta página (verificação de vínculo encenada).
import { useNavigate } from 'react-router-dom'
import { Construction } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/common'
import { useAlunoAtivo, useStore } from '@/store'

export default function VinculoPage() {
  const aluno = useAlunoAtivo()
  const atualizarAluno = useStore((s) => s.atualizarAluno)
  const navigate = useNavigate()

  function confirmar() {
    atualizarAluno(aluno.id, { vinculoVerificado: true })
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <div className="w-full max-w-lg">
        <EmptyState
          icone={Construction}
          titulo="Verificação de vínculo em construção"
          descricao="Esta tela será implementada no E3. Por enquanto, confirme o vínculo para continuar."
          acao={<Button onClick={confirmar}>Confirmar vínculo</Button>}
        />
      </div>
    </div>
  )
}
