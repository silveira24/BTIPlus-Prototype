import { cn } from '@/lib/utils'
import ProgressBar from './ProgressBar'

/**
 * Indicador do painel (DESIGN.md §5): rótulo pequeno acima, número grande (display) e contexto abaixo.
 * @param {string} rotulo ex.: "Conclusão do curso"
 * @param {React.ReactNode} valor ex.: "53%" ou "1.380h"
 * @param {React.ReactNode} [contexto] ex.: "1.380 de 2.600h"
 * @param {React.ComponentType} [icone] ícone lucide ao lado do rótulo
 * @param {number} [progresso] 0–100: mostra uma barra de progresso (use no indicador de conclusão)
 */
export default function StatCard({ rotulo, valor, contexto, icone: Icone, progresso, children, className }) {
  return (
    <div data-slot="stat-card" className={cn('flex flex-col gap-2 rounded-lg border border-border bg-card p-5', className)}>
      <span className="flex items-center gap-1.5 text-[13px] leading-5 text-muted-foreground">
        {Icone && <Icone className="size-4" aria-hidden="true" />}
        {rotulo}
      </span>
      <span className="text-4xl leading-10 font-bold tabular-nums text-foreground">{valor}</span>
      {progresso != null && <ProgressBar valor={progresso} mostrarValor={false} rotuloAcessivel={rotulo} />}
      {contexto && <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">{contexto}</span>}
      {children}
    </div>
  )
}
