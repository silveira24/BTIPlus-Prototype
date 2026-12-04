import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Estado vazio (DESIGN.md §5): ícone de 40px em "line", frase curta e uma ação.
 * @param {React.ComponentType} [icone] ícone lucide (padrão Inbox)
 * @param {string} titulo frase principal
 * @param {string} [descricao] complemento
 * @param {React.ReactNode} [acao] botão ou link
 */
export default function EmptyState({ icone: Icone = Inbox, titulo, descricao, acao, className }) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center',
        className,
      )}
    >
      <Icone className="size-10 text-line" strokeWidth={1.75} aria-hidden="true" />
      <div className="flex max-w-md flex-col gap-1">
        <p className="text-base leading-6 font-semibold text-foreground">{titulo}</p>
        {descricao && <p className="text-[15px] leading-6 text-muted-foreground">{descricao}</p>}
      </div>
      {acao && <div className="mt-1">{acao}</div>}
    </div>
  )
}
