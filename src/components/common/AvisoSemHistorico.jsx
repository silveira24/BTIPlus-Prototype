import { Link } from 'react-router-dom'
import { FileUp, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Aviso (info) para aluno que ainda não enviou o histórico, com atalho para /historico.
 * Usado no mapa, no caminho de foco e no planejamento; o painel usa um EmptyState.
 * @param {string} mensagem o que a tela mostra enquanto não há histórico
 */
export default function AvisoSemHistorico({ mensagem, className }) {
  return (
    <div
      data-testid="aviso-sem-historico"
      className={cn(
        'flex flex-col gap-2 rounded-lg border border-imd-blue/30 bg-imd-blue-50 px-4 py-3 text-imd-blue sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="flex items-start gap-2 text-[15px] leading-6">
        <Info className="mt-1 size-4 shrink-0" aria-hidden="true" />
        {mensagem}
      </p>
      <Button asChild variant="outline" className="h-10 shrink-0">
        <Link to="/historico">
          <FileUp aria-hidden="true" />
          Enviar histórico
        </Link>
      </Button>
    </div>
  )
}
