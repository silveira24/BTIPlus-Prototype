import { Link } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export const DIAS_DESATUALIZADO = 90
const DIA_MS = 24 * 60 * 60 * 1000

/** Dias desde a última sincronização (null se nunca sincronizou). */
export function diasDesdeSincronizacao(ultimaSincronizacao, agora = Date.now()) {
  if (!ultimaSincronizacao) return null
  const t = Date.parse(ultimaSincronizacao)
  return Number.isNaN(t) ? null : Math.floor((agora - t) / DIA_MS)
}

/** O aviso aparece com histórico presente e sincronização nula ou com mais de 90 dias. */
export function historicoDesatualizado(aluno) {
  if (!aluno?.historico?.length) return false
  const dias = diasDesdeSincronizacao(aluno.ultimaSincronizacao)
  return dias == null || dias > DIAS_DESATUALIZADO
}

/** Alert `warning` (DESIGN.md §2 Feedback) com link para /historico. */
export default function AvisoHistorico({ aluno }) {
  if (!historicoDesatualizado(aluno)) return null
  const dias = diasDesdeSincronizacao(aluno.ultimaSincronizacao)
  const data = aluno.ultimaSincronizacao
    ? new Date(aluno.ultimaSincronizacao).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
    : null

  return (
    <Alert
      data-testid="aviso-historico"
      className="flex flex-col gap-3 border-warning/30 bg-warning-bg px-5 py-4 text-warning sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="flex flex-col gap-0.5">
          <AlertTitle className="line-clamp-none text-[15px] leading-6 font-semibold">Seu histórico pode estar desatualizado</AlertTitle>
          <AlertDescription className="text-[13px] leading-5 text-warning">
            {data
              ? `A última sincronização foi em ${data}, há ${dias} dias. Envie o histórico mais recente do SIGAA para ver o progresso real.`
              : 'Não há registro de sincronização do seu histórico. Envie o histórico mais recente do SIGAA para ver o progresso real.'}
          </AlertDescription>
        </div>
      </div>
      <Button asChild variant="outline" className="h-10 shrink-0 border-warning/40 bg-card text-warning hover:bg-card hover:text-warning hover:border-warning">
        <Link to="/historico">Atualizar histórico</Link>
      </Button>
    </Alert>
  )
}
