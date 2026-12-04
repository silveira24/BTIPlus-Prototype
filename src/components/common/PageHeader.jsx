import { cn } from '@/lib/utils'

/**
 * Título da página (h1 28/34 700) com descrição opcional e ações à direita.
 * @param {string} titulo
 * @param {React.ReactNode} [descricao]
 * @param {React.ReactNode} [acoes] botões alinhados à direita
 */
export default function PageHeader({ titulo, descricao, acoes, className }) {
  return (
    <div data-slot="page-header" className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-[28px] leading-[34px] font-bold text-foreground">{titulo}</h1>
        {descricao && <p className="text-[15px] leading-6 text-muted-foreground">{descricao}</p>}
      </div>
      {acoes && <div className="flex shrink-0 flex-wrap items-center gap-2">{acoes}</div>}
    </div>
  )
}
