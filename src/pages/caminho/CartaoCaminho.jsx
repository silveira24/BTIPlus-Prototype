// Cartão de uma opção de caminho de foco: ênfase ou certificado do PES (DESIGN.md §5 "Caminho de foco").
import { Check } from 'lucide-react'
import { PathChip, ProgressBar, StatusBadge } from '@/components/common'
import { cn } from '@/lib/utils'
import { CAMINHOS } from '@/lib/status'
import { formatarCH, formatarNumero } from '@/lib/format'
import ListaDisciplinas from './ListaDisciplinas'

// Cores do selo e da borda do selecionado; a matriz geral não tem cor de caminho e usa o azul da marca
const SELO = { es: 'bg-path-es-bg text-path-es', cc: 'bg-path-cc-bg text-path-cc', pes: 'bg-path-pes-bg text-path-pes' }
const BORDA_GERAL = 'border-2 border-imd-blue-dark'
const SELO_GERAL = 'bg-imd-blue-50 text-imd-blue'

/**
 * @param {string} testId
 * @param {string} nome
 * @param {'es'|'cc'|'pes'|null} cor caminho de lib/status.js (null = matriz geral)
 * @param {string} chip texto do chip
 * @param {React.ReactNode} metadados linha de CH
 * @param {object} progresso retorno de progressoCaminho
 * @param {boolean} selecionado
 * @param {string} seloSelecionado "Sua ênfase" | "Seguindo"
 * @param {boolean} comparando marcado para comparação
 * @param {Function} onComparar
 * @param {React.ReactNode} acao botão principal
 */
export default function CartaoCaminho({
  testId,
  nome,
  cor,
  chip,
  metadados,
  progresso,
  selecionado,
  seloSelecionado,
  comparando,
  onComparar,
  acao,
  catalogo,
  onAbrir,
}) {
  const faltam = progresso.obrigatoriasFaltando
  const idTitulo = `${testId}-titulo`

  return (
    <article
      data-testid={testId}
      data-selecionado={selecionado ? 'true' : 'false'}
      aria-labelledby={idTitulo}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-lg bg-card text-card-foreground',
        selecionado ? cn(cor ? CAMINHOS[cor].bordaSelecionado : BORDA_GERAL, 'p-[19px]') : 'border border-border p-5',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {cor ? (
          <PathChip caminho={cor} rotulo={chip} />
        ) : (
          <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[13px] leading-5 font-medium text-foreground">
            {chip}
          </span>
        )}
        <span className="flex flex-wrap items-center gap-2">
          {progresso.concluido && <StatusBadge situacao="aprovada" rotulo="Concluído" />}
          {selecionado && (
            <span
              data-testid="selo-selecionado"
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[13px] leading-5 font-semibold',
                cor ? SELO[cor] : SELO_GERAL,
              )}
            >
              <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
              {seloSelecionado}
            </span>
          )}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h3 id={idTitulo} className="text-base leading-6 font-semibold">
          {nome}
        </h3>
        <p className="text-[13px] leading-5 text-muted-foreground tabular-nums">{metadados}</p>
      </div>

      <ProgressBar
        valor={progresso.chCumprida}
        max={progresso.chMinima}
        rotulo={`${formatarNumero(Math.min(progresso.chCumprida, progresso.chMinima))} de ${formatarCH(progresso.chMinima)} cumpridas`}
        textoValor={`${progresso.percentual}%`}
      />

      <div className="flex flex-1 flex-col gap-1">
        <h4 className="text-[13px] leading-5 font-semibold">
          {faltam.length ? (
            <>
              Obrigatórias que faltam <span className="font-normal text-muted-foreground tabular-nums">({faltam.length})</span>
            </>
          ) : (
            'Obrigatórias'
          )}
        </h4>
        <ListaDisciplinas
          codigos={faltam}
          catalogo={catalogo}
          onAbrir={onAbrir}
          limite={5}
          vazio="Você já cumpriu todas as obrigatórias."
          testId={`${testId}-faltam`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <label className="flex min-h-10 max-md:min-h-11 cursor-pointer items-center gap-2 text-[15px] leading-6 select-none">
          <input
            type="checkbox"
            checked={comparando}
            onChange={onComparar}
            aria-label={`Comparar ${nome}`}
            className="size-4 cursor-pointer accent-imd-blue focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2"
          />
          Comparar
        </label>
        {acao}
      </div>
    </article>
  )
}
