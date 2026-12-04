import { Route, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ORDEM_SITUACOES, SITUACOES } from '@/lib/status'

export const TIPOS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'obrigatoria', rotulo: 'Obrigatórias' },
  { id: 'optativa', rotulo: 'Optativas' },
]

const foco = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2'

/**
 * Filtros por tipo (controle segmentado) e situação (chips com ícone, rótulo e contagem).
 * Os chips de situação também servem de legenda das cores da grade.
 */
export default function FiltrosMatriz({ tipo, onTipo, situacoes, onSituacoes, contagens, soCaminho, onSoCaminho, temCaminho }) {
  const algumFiltro = tipo !== 'todas' || situacoes.length > 0 || soCaminho

  function alternar(s) {
    onSituacoes(situacoes.includes(s) ? situacoes.filter((x) => x !== s) : [...situacoes, s])
  }

  return (
    <div className="flex flex-col gap-3" data-testid="filtros-matriz">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Filtrar por tipo" className="inline-flex rounded-md border border-border bg-card p-0.5">
          {TIPOS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tipo === t.id}
              onClick={() => onTipo(t.id)}
              className={cn(
                'h-9 max-md:h-11 rounded-[5px] px-3 text-[15px] leading-6 font-medium transition-colors',
                tipo === t.id ? 'bg-imd-blue-50 text-imd-blue' : 'text-muted-foreground hover:text-foreground',
                foco,
              )}
            >
              {t.rotulo}
            </button>
          ))}
        </div>
        {temCaminho && (
          <button
            type="button"
            aria-pressed={soCaminho}
            onClick={() => onSoCaminho(!soCaminho)}
            className={cn(
              'inline-flex h-10 max-md:h-11 items-center gap-1.5 rounded-full border px-3 text-[13px] leading-5 font-medium transition-colors',
              soCaminho ? 'border-path-pes bg-path-pes-bg text-path-pes' : 'border-border bg-card text-foreground hover:border-imd-blue-dark',
              foco,
            )}
          >
            <Route className="size-4" aria-hidden="true" />
            Só do meu caminho de foco
          </button>
        )}
        {algumFiltro && (
          <button
            type="button"
            onClick={() => {
              onTipo('todas')
              onSituacoes([])
              onSoCaminho(false)
            }}
            className={cn('inline-flex h-10 max-md:h-11 items-center gap-1 rounded-md px-2 text-[13px] leading-5 font-medium text-imd-blue-dark hover:underline', foco)}
          >
            <X className="size-4" aria-hidden="true" />
            Limpar filtros
          </button>
        )}
      </div>

      <div role="group" aria-label="Filtrar por situação" className="flex flex-wrap gap-2">
        {ORDEM_SITUACOES.map((s) => {
          const info = SITUACOES[s]
          const Icone = info.icone
          const ativo = situacoes.includes(s)
          return (
            <button
              key={s}
              type="button"
              aria-pressed={ativo}
              data-situacao={s}
              onClick={() => alternar(s)}
              className={cn(
                'inline-flex h-10 max-md:h-11 items-center gap-1.5 rounded-full border px-3 text-[13px] leading-5 font-medium transition-colors',
                ativo ? info.badge : 'border-border bg-card text-foreground hover:border-imd-blue-dark',
                foco,
              )}
            >
              <Icone className="size-4" style={ativo ? undefined : { color: info.cor }} aria-hidden="true" />
              {info.rotulo}
              <span className={cn('tabular-nums', ativo ? '' : 'text-muted-foreground')}>{contagens[s] ?? 0}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
