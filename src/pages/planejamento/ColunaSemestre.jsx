// Coluna de um semestre do plano (DESIGN.md §5 "Planejamento de semestres"): 280px,
// cabeçalho com período, CH e mini barra até o limite; cartões planejados com borda tracejada.
import { useState } from 'react'
import { ArrowLeftRight, CalendarPlus, CircleAlert, Crosshair, GripVertical, Trash2, X } from 'lucide-react'
import { PathChip } from '@/components/common'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { formatarCH, tituloCaixa } from '@/lib/format'

const COR_MARCADOR = { es: 'bg-path-es', cc: 'bg-path-cc-marker', pes: 'bg-path-pes' }
const COR_BARRA = { normal: 'bg-imd-blue', perto: 'bg-warning', excedido: 'bg-destructive' }

export const TIPO_ARRASTE = 'application/x-btiplus-disciplina'

export default function ColunaSemestre({
  semestre,
  info,
  limite,
  alvo,
  validacao,
  componentes,
  outrosPeriodos,
  onSelecionar,
  onRemoverSemestre,
  onRemoverDisciplina,
  onMover,
  onAbrir,
  onSoltar,
  caminhoDe,
}) {
  const [sobre, setSobre] = useState(false)
  const { periodo, disciplinas } = semestre
  const ch = info?.ch ?? 0
  const carga = info?.carga ?? 'normal'
  const percentual = Math.min(100, limite > 0 ? (ch / limite) * 100 : 0)

  return (
    <section
      data-testid={`semestre-${periodo}`}
      data-periodo={periodo}
      data-alvo={alvo ? 'true' : 'false'}
      data-carga={carga}
      aria-label={`Semestre ${periodo}`}
      onClick={(e) => {
        // Clicar no fundo da coluna também escolhe o semestre-alvo
        if (e.target === e.currentTarget || e.target.dataset?.fundo) onSelecionar(periodo)
      }}
      onDragOver={(e) => {
        if (![...e.dataTransfer.types].includes(TIPO_ARRASTE)) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        if (!sobre) setSobre(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setSobre(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setSobre(false)
        try {
          const dados = JSON.parse(e.dataTransfer.getData(TIPO_ARRASTE))
          onSoltar(dados, periodo)
        } catch {
          /* arraste de outra origem: ignora */
        }
      }}
      className={cn(
        'flex w-[280px] shrink-0 snap-start flex-col gap-3 rounded-lg border bg-panel/60 p-3 transition-colors',
        alvo ? 'border-2 border-imd-blue-dark bg-imd-blue-50/70 p-[11px]' : 'border-border',
        sobre && 'border-2 border-dashed border-imd-blue-dark bg-imd-blue-50 p-[11px]',
      )}
    >
      <header className="flex flex-col gap-2" data-fundo="true">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelecionar(periodo)}
            aria-pressed={alvo}
            className="-mx-1 flex min-h-10 max-md:min-h-11 items-center gap-2 rounded-md px-1 text-left focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <span className="sr-only">Semestre </span>
            <h3 className="text-xl leading-7 font-semibold tabular-nums">{periodo}</h3>
            {alvo ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-imd-blue px-2 py-0.5 text-[13px] leading-5 font-medium text-primary-foreground">
                <Crosshair className="size-3.5" aria-hidden="true" />
                Semestre-alvo
              </span>
            ) : (
              <span className="text-[13px] leading-5 font-medium text-imd-blue-dark underline-offset-2 hover:underline">
                Escolher como alvo
              </span>
            )}
          </button>
          <Button
            variant="ghost"
            size="icon-lg"
            className="-mr-1 size-10 text-muted-foreground hover:text-destructive max-md:size-11"
            onClick={() => onRemoverSemestre(periodo)}
            aria-label={`Remover semestre ${periodo}`}
          >
            <Trash2 className="size-5" aria-hidden="true" />
          </Button>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2 text-[13px] leading-5">
            <span className="text-muted-foreground">
              {disciplinas.length} disciplina{disciplinas.length === 1 ? '' : 's'}
            </span>
            <span
              data-testid="ch-semestre"
              className={cn(
                'font-semibold tabular-nums',
                carga === 'perto' && 'text-warning',
                carga === 'excedido' && 'text-status-reprovada',
              )}
            >
              {formatarCH(ch)} de {formatarCH(limite)}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={limite}
            aria-valuenow={ch}
            aria-label={`Carga horária de ${periodo}`}
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <div className={cn('h-full rounded-full transition-all', COR_BARRA[carga])} style={{ width: `${percentual}%` }} />
          </div>
          {carga === 'perto' && (
            <p className="text-[13px] leading-5 font-medium text-warning" data-testid="aviso-carga">
              Perto do limite: faltam {formatarCH(limite - ch)}
            </p>
          )}
          {carga === 'excedido' && (
            <p
              className="flex items-start gap-1.5 rounded-md bg-destructive px-2 py-1.5 text-[13px] leading-5 font-medium text-primary-foreground"
              data-testid="aviso-carga"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Limite de {limite}h por semestre excedido
            </p>
          )}
        </div>
      </header>

      {disciplinas.length ? (
        <ul className="flex flex-col gap-2" data-fundo="true">
          {disciplinas.map((codigo) => (
            <CartaoPlanejado
              key={codigo}
              codigo={codigo}
              periodo={periodo}
              comp={componentes[codigo]}
              validacao={validacao[codigo]}
              caminhos={caminhoDe(codigo)}
              outrosPeriodos={outrosPeriodos}
              onAbrir={onAbrir}
              onRemover={onRemoverDisciplina}
              onMover={onMover}
            />
          ))}
        </ul>
      ) : (
        <div
          data-fundo="true"
          className="flex flex-col items-center gap-1 rounded-md border border-dashed border-line/70 bg-card/60 px-3 py-6 text-center text-[13px] leading-5 text-muted-foreground"
        >
          <CalendarPlus className="size-6 text-line" aria-hidden="true" />
          {alvo ? 'Use o botão + na lista de disponíveis ou arraste uma disciplina para cá.' : 'Semestre vazio. Escolha como alvo para incluir disciplinas.'}
        </div>
      )}
    </section>
  )
}

function CartaoPlanejado({ codigo, periodo, comp, validacao, caminhos, outrosPeriodos, onAbrir, onRemover, onMover }) {
  const invalido = validacao && !validacao.valido
  const marcador = COR_MARCADOR[caminhos[0]?.caminho]
  const nome = comp ? tituloCaixa(comp.nome) : 'Fora do catálogo'

  return (
    <li
      data-slot="cartao-planejado"
      data-codigo={codigo}
      data-valido={invalido ? 'false' : 'true'}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(TIPO_ARRASTE, JSON.stringify({ codigo, origem: periodo }))
        e.dataTransfer.effectAllowed = 'move'
      }}
      className={cn(
        'group relative flex flex-col gap-1 rounded-md border px-3 pt-1.5 pb-2.5',
        invalido
          ? 'border-2 border-solid border-destructive bg-status-reprovada-bg text-status-reprovada'
          : 'border-dashed border-status-planejada-border bg-status-planejada-bg text-status-planejada',
      )}
    >
      {/* Marcador do caminho de foco: barra sólida de 3px por cima da borda tracejada */}
      {marcador && <span aria-hidden="true" className={cn('absolute -inset-y-px -left-px w-[3px] rounded-l-md', invalido && '-inset-y-0.5 -left-0.5', marcador)} />}
      <div className="flex items-center justify-between gap-1">
        <span className="flex min-w-0 items-center gap-1.5 text-[13px] leading-5">
          <GripVertical className="size-4 shrink-0 cursor-grab opacity-60 max-md:hidden" aria-hidden="true" />
          <span className="font-mono font-medium">{codigo}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatarCH(comp?.ch ?? 0)}</span>
        </span>
        <span className="-mr-2 flex shrink-0 items-center">
          {outrosPeriodos.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="size-10 text-current hover:bg-night/5 max-md:size-11"
                  aria-label={`Mover ${codigo} para outro semestre`}
                >
                  <ArrowLeftRight className="size-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mover {codigo} para</DropdownMenuLabel>
                {outrosPeriodos.map((p) => (
                  <DropdownMenuItem key={p} className="min-h-10 max-md:min-h-11" onSelect={() => onMover(codigo, p)}>
                    {p}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button
            variant="ghost"
            size="icon-lg"
            className="size-10 text-current hover:bg-night/5 max-md:size-11"
            onClick={() => onRemover(codigo, periodo)}
            aria-label={`Remover ${codigo} de ${periodo}`}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </span>
      </div>
      <button
        type="button"
        onClick={() => onAbrir(codigo)}
        title={`${codigo} ${nome}`}
        className="-mt-1 line-clamp-2 rounded-sm text-left text-[15px] leading-5 max-md:py-3 font-medium text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        {nome}
      </button>
      {caminhos.length > 0 && (
        <span className="mt-1 flex flex-wrap gap-1">
          {caminhos.slice(0, 2).map((c) => (
            <PathChip key={`${c.tipo}-${c.id}`} caminho={c.caminho} rotulo={c.tipo === 'enfase' ? `Ênfase ${c.caminho.toUpperCase()}` : c.rotulo} className="max-w-full truncate" />
          ))}
        </span>
      )}
      {invalido && (
        <p className="mt-1 flex items-start gap-1.5 text-[13px] leading-5 font-medium" data-testid="mensagem-invalido">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{validacao.mensagens.join('. ')}</span>
        </p>
      )}
    </li>
  )
}
