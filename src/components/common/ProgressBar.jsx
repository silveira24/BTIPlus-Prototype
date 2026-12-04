import { cn } from '@/lib/utils'
import { formatarPercentual } from '@/lib/format'

// Cores dos segmentos, na ordem (tons do gradiente da marca)
const CORES_SEGMENTOS = ['bg-imd-blue', 'bg-imd-blue-mid', 'bg-imd-blue-light']

/**
 * Barra de progresso (DESIGN.md §5): trilho subtle, preenchimento imd-blue, 8px, sempre com o número em texto.
 *
 * Simples:     <ProgressBar valor={53} rotulo="Conclusão do curso" />
 * Segmentada:  <ProgressBar max={2600} segmentos={[{ valor: 900, rotulo: 'Obrigatórias' }, ...]} />
 *
 * @param {number} [valor] valor atual (barra simples)
 * @param {number} [max=100] valor máximo
 * @param {{valor:number, rotulo:string}[]} [segmentos] partes lado a lado (até 3); mostra legenda abaixo
 * @param {string} [rotulo] texto à esquerda, acima da barra
 * @param {string} [textoValor] substitui o percentual exibido (ex.: "1.380 de 2.600h")
 * @param {boolean} [mostrarValor=true] exibe o número em texto
 * @param {string} [corClasse] classe do preenchimento na barra simples (ex.: 'bg-warning' perto do limite)
 * @param {string} [rotuloAcessivel] nome da barra para leitores de tela quando não há rótulo visível
 * @param {Function} [formatarSegmento] formata o valor de cada segmento na legenda (padrão: número puro)
 */
export default function ProgressBar({
  valor = 0,
  max = 100,
  segmentos,
  rotulo,
  textoValor,
  mostrarValor = true,
  corClasse = 'bg-imd-blue',
  formatarSegmento = (v) => v,
  rotuloAcessivel,
  className,
}) {
  const limitar = (v) => Math.max(0, Math.min(100, max > 0 ? (v / max) * 100 : 0))
  const total = segmentos ? segmentos.reduce((s, seg) => s + (seg.valor ?? 0), 0) : valor
  const percentual = limitar(total)

  return (
    <div data-slot="progress-bar" className={cn('flex w-full flex-col gap-1.5', className)}>
      {(rotulo || mostrarValor) && (
        <div className="flex items-baseline justify-between gap-2 text-[13px] leading-5">
          {rotulo ? <span className="text-muted-foreground">{rotulo}</span> : <span />}
          {mostrarValor && (
            <span className="font-semibold tabular-nums text-foreground">{textoValor ?? formatarPercentual(percentual)}</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={total}
        aria-label={rotuloAcessivel ?? rotulo ?? 'Progresso'}
        className="flex h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        {segmentos ? (
          segmentos.map((seg, i) => (
            <div
              key={seg.rotulo ?? i}
              className={cn('h-full transition-all', CORES_SEGMENTOS[i % CORES_SEGMENTOS.length])}
              style={{ width: `${limitar(seg.valor ?? 0)}%` }}
            />
          ))
        ) : (
          <div className={cn('h-full rounded-full transition-all', corClasse)} style={{ width: `${percentual}%` }} />
        )}
      </div>
      {segmentos && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] leading-5 text-muted-foreground">
          {segmentos.map((seg, i) => (
            <li key={seg.rotulo ?? i} className="flex items-center gap-1.5">
              <span className={cn('size-2.5 rounded-full', CORES_SEGMENTOS[i % CORES_SEGMENTOS.length])} aria-hidden="true" />
              {seg.rotulo}
              <span className="tabular-nums text-foreground">{formatarSegmento(seg.valor ?? 0)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
