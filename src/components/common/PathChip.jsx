import { cn } from '@/lib/utils'
import { infoCaminho } from '@/lib/status'

/**
 * Chip de caminho de foco (DESIGN.md §2 "Caminhos de foco").
 * @param {'es' | 'cc' | 'pes'} caminho
 * @param {string} [rotulo] texto do chip (ex.: "Inteligência Artificial"); padrão é o nome do caminho
 */
export default function PathChip({ caminho, rotulo, className }) {
  const info = infoCaminho(caminho)
  if (!info) return null
  return (
    <span
      data-slot="path-chip"
      className={cn(
        'inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[13px] leading-5 font-medium',
        info.chip,
        className,
      )}
    >
      {rotulo ?? info.rotulo}
    </span>
  )
}
