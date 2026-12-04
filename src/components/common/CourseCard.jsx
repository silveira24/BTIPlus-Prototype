import { cn } from '@/lib/utils'
import { infoCaminho, infoSituacao } from '@/lib/status'
import { formatarCH, formatarNivel, tituloCaixa } from '@/lib/format'
import StatusBadge from './StatusBadge'

const ROTULO_TIPO = { obrigatoria: 'Obrigatória', optativa: 'Optativa', eletiva: 'Eletiva', complementar: 'Complementar' }

/**
 * Cartão de disciplina (DESIGN.md §5).
 * @param {string} codigo ex.: 'IMD0029'
 * @param {string} nome nome original (em caixa alta, como no SIGAA): é convertido com tituloCaixa
 * @param {number} [ch] carga horária em horas
 * @param {number} [nivel] nível na matriz (1 a 7)
 * @param {string} [tipo] 'obrigatoria' | 'optativa' | ... (ou um texto já pronto)
 * @param {string} [situacao] chave de lib/status.js
 * @param {string} [porEquivalencia] código equivalente que cumpriu a disciplina
 * @param {'es'|'cc'|'pes'} [caminho] desenha o marcador lateral de 3px do caminho de foco
 * @param {boolean} [compacto] versão da grade/planejamento: código, nome em uma linha e CH, com fundo da situação
 * @param {boolean} [selecionado] destaca com borda imd-blue-dark e sombra
 * @param {Function} [onClick] torna o cartão clicável (vira <button>)
 * @param {React.ReactNode} [children] conteúdo extra no fim (ex.: botões de ação)
 */
export default function CourseCard({
  codigo,
  nome,
  ch,
  nivel,
  tipo,
  situacao,
  porEquivalencia,
  caminho,
  compacto = false,
  selecionado = false,
  onClick,
  children,
  className,
}) {
  const marcador = infoCaminho(caminho)?.marcador
  const clicavel = typeof onClick === 'function'
  const Raiz = clicavel ? 'button' : 'div'
  const nomeFormatado = tituloCaixa(nome)

  const interativo = clicavel
    ? 'cursor-pointer text-left transition-colors hover:border-imd-blue-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2'
    : ''
  const destaque = selecionado ? 'border-imd-blue-dark shadow-md ring-1 ring-imd-blue-dark' : ''

  if (compacto) {
    const info = situacao ? infoSituacao(situacao) : null
    return (
      <Raiz
        type={clicavel ? 'button' : undefined}
        onClick={onClick}
        data-slot="course-card"
        data-codigo={codigo}
        data-situacao={situacao}
        title={`${codigo} ${nomeFormatado}${info ? ` · ${info.rotulo}` : ''}`}
        className={cn(
          'flex w-full min-w-0 flex-col gap-0.5 rounded-md border px-3 py-2',
          info ? info.cartao : 'bg-card border-border',
          marcador,
          interativo,
          destaque,
          className,
        )}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="font-mono text-[13px] leading-5 font-medium opacity-90">{codigo}</span>
          {ch != null && <span className="text-[13px] leading-5 tabular-nums opacity-90">{formatarCH(ch)}</span>}
        </span>
        <span className="truncate text-[13px] leading-5 font-medium">{nomeFormatado}</span>
        {children}
      </Raiz>
    )
  }

  const metadados = [
    ch != null ? formatarCH(ch) : null,
    formatarNivel(nivel) || null,
    tipo ? ROTULO_TIPO[tipo] ?? tipo : null,
    porEquivalencia ? `por equivalência (${porEquivalencia})` : null,
  ].filter(Boolean)

  return (
    <Raiz
      type={clicavel ? 'button' : undefined}
      onClick={onClick}
      data-slot="course-card"
      data-codigo={codigo}
      data-situacao={situacao}
      className={cn(
        'flex w-full min-w-0 flex-col gap-1 rounded-lg border border-border bg-card p-4 text-card-foreground',
        marcador,
        interativo,
        destaque,
        className,
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>
        {situacao && <StatusBadge situacao={situacao} porEquivalencia={porEquivalencia} />}
      </span>
      <span className="text-base leading-6 font-semibold">{nomeFormatado}</span>
      {metadados.length > 0 && (
        <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">{metadados.join(' · ')}</span>
      )}
      {children}
    </Raiz>
  )
}
