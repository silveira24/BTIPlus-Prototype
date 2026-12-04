import { cn } from '@/lib/utils'
import { ICONE_EQUIVALENCIA, infoSituacao } from '@/lib/status'

/**
 * Selo de situação da disciplina (DESIGN.md §5): ícone de 14px + rótulo, sempre com texto.
 * @param {string} situacao 'aprovada' | 'andamento' | 'liberada' | 'bloqueada' | 'reprovada' | 'planejada'
 * @param {string} [porEquivalencia] código do componente equivalente que cumpriu a disciplina (troca o ícone)
 * @param {string} [rotulo] substitui o rótulo padrão
 */
export default function StatusBadge({ situacao, porEquivalencia, rotulo, className }) {
  const info = infoSituacao(situacao)
  const Icone = porEquivalencia ? ICONE_EQUIVALENCIA : info.icone
  const titulo = porEquivalencia ? `${info.rotulo} por equivalência (${porEquivalencia})` : undefined

  return (
    <span
      data-slot="status-badge"
      data-situacao={situacao}
      title={titulo}
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[13px] leading-5 font-medium',
        info.badge,
        className,
      )}
    >
      <Icone className="size-3.5" strokeWidth={2} aria-hidden="true" />
      {rotulo ?? info.rotulo}
    </span>
  )
}
