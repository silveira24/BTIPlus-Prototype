// Legenda do mapa: situações (ícone + rótulo) e tipos de ligação.
import { cn } from '@/lib/utils'
import { ORDEM_SITUACOES, SITUACOES } from '@/lib/status'

export default function Legenda({ situacoes = ORDEM_SITUACOES, className }) {
  return (
    <div
      data-testid="legenda-mapa"
      className={cn('flex flex-col gap-2 rounded-lg border border-border bg-card/95 px-3 py-2.5 text-[13px] leading-5', className)}
    >
      <p className="sr-only">Legenda</p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
        {situacoes.map((s) => {
          const info = SITUACOES[s]
          const Icone = info.icone
          return (
            <li key={s} className="flex items-center gap-2">
              <span className={cn('inline-flex size-5 items-center justify-center rounded border', info.cartao)}>
                <Icone className="size-3" strokeWidth={2} aria-hidden="true" />
              </span>
              <span>{info.rotulo}</span>
            </li>
          )
        })}
      </ul>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-2 text-muted-foreground">
        <li className="flex items-center gap-2">
          <svg width="28" height="10" aria-hidden="true">
            <line x1="0" y1="5" x2="22" y2="5" stroke="#70706F" strokeWidth="1.5" />
            <path d="M21 1 L28 5 L21 9 Z" fill="#70706F" />
          </svg>
          Pré-requisito
        </li>
        <li className="flex items-center gap-2">
          <svg width="28" height="10" aria-hidden="true">
            <line x1="0" y1="5" x2="28" y2="5" stroke="#70706F" strokeWidth="1.5" strokeDasharray="5 4" />
          </svg>
          Co-requisito
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-flex w-7 justify-center">
            <span className="inline-flex size-5 items-center justify-center rounded-full border-[1.5px] border-[#70706F] bg-card text-[9px] font-semibold">
              ou
            </span>
          </span>
          Alternativas (basta uma)
        </li>
      </ul>
    </div>
  )
}
