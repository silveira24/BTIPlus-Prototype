// Lista de disciplinas disponíveis (DESIGN.md §5): caminho de foco primeiro, com chip;
// depois obrigatórias por nível; optativas só pela busca ou por "Mostrar optativas".
import { useMemo, useState } from 'react'
import { ChevronDown, CircleAlert, Lock, Plus, Search, Unlock } from 'lucide-react'
import { PathChip } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { infoCaminho } from '@/lib/status'
import { formatarCH, formatarNivel, tituloCaixa } from '@/lib/format'
import { validarInclusao } from './regras'
import { TIPO_ARRASTE } from './ColunaSemestre'

const POR_PAGINA_OPTATIVAS = 20

const normalizar = (t) =>
  (t || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export default function ListaDisponiveis({ className, disponiveis, alvo, periodos, onAlvo, onAdicionar, onAbrir, onSoltarNaLista, aluno, catalogo }) {
  const [busca, setBusca] = useState('')
  const [mostrarOptativas, setMostrarOptativas] = useState(false)
  const [soLiberadas, setSoLiberadas] = useState(false)
  const [limiteOpt, setLimiteOpt] = useState(POR_PAGINA_OPTATIVAS)
  const [sobre, setSobre] = useState(false)

  const termo = normalizar(busca.trim())
  const combina = (d) => !termo || normalizar(d.codigo).includes(termo) || normalizar(tituloCaixa(d.nome)).includes(termo)
  const exibirOptativas = mostrarOptativas || Boolean(termo)

  // Situação de cada item para o semestre-alvo (liberada ou o que falta)
  const estado = useMemo(() => {
    const mapa = {}
    if (!alvo) return mapa
    const lista = [...disponiveis.caminho, ...disponiveis.obrigatorias, ...(exibirOptativas ? disponiveis.optativas : [])]
    for (const d of lista) mapa[d.codigo] = validarInclusao(d.codigo, alvo, aluno.plano, aluno, catalogo)
    return mapa
  }, [alvo, disponiveis, exibirOptativas, aluno, catalogo])

  const passa = (d) => combina(d) && (!soLiberadas || !alvo || estado[d.codigo]?.ok)
  const caminho = disponiveis.caminho.filter(passa)
  const obrigatorias = disponiveis.obrigatorias.filter(passa)
  const optativas = exibirOptativas ? disponiveis.optativas.filter(passa) : []
  const optVisiveis = optativas.slice(0, limiteOpt)

  // Obrigatórias agrupadas por nível
  const niveis = []
  for (const d of obrigatorias) {
    const ultimo = niveis[niveis.length - 1]
    if (ultimo && ultimo.nivel === d.nivel) ultimo.itens.push(d)
    else niveis.push({ nivel: d.nivel, itens: [d] })
  }

  const item = (d) => (
    <ItemDisponivel key={d.codigo} d={d} alvo={alvo} estado={estado[d.codigo]} onAdicionar={onAdicionar} onAbrir={onAbrir} />
  )
  const nada = !caminho.length && !obrigatorias.length && !optativas.length

  return (
    <aside
      aria-labelledby="titulo-disponiveis"
      data-testid="lista-disponiveis"
      onDragOver={(e) => {
        if (![...e.dataTransfer.types].includes(TIPO_ARRASTE)) return
        e.preventDefault()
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
          if (dados.origem) onSoltarNaLista(dados)
        } catch {
          /* ignora */
        }
      }}
      className={cn(
        'flex w-full flex-col rounded-lg border border-border bg-card lg:sticky lg:top-[80px] lg:max-h-[calc(100svh-96px)]',
        sobre && 'border-2 border-dashed border-imd-blue-dark',
        className,
      )}
    >
      <div className="flex flex-col gap-3 border-b border-border p-4">
        <div className="flex flex-col">
          <h2 id="titulo-disponiveis" className="text-base leading-6 font-semibold">
            Disciplinas disponíveis
          </h2>
          <p className="text-[13px] leading-5 text-muted-foreground">
            Seu caminho de foco aparece primeiro. Arraste um cartão do plano para cá para removê-lo.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="semestre-alvo" className="text-[13px] leading-5 font-medium">
            Incluir em
          </Label>
          {periodos.length ? (
            <Select value={alvo ?? ''} onValueChange={onAlvo}>
              <SelectTrigger id="semestre-alvo" className="h-10 w-full bg-card text-[15px] max-md:h-11" data-testid="select-alvo">
                <SelectValue placeholder="Escolha o semestre" />
              </SelectTrigger>
              <SelectContent>
                {periodos.map((p) => (
                  <SelectItem key={p} value={p} className="min-h-10 max-md:min-h-11">
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <p id="semestre-alvo" className="rounded-md border border-dashed border-border px-3 py-2 text-[13px] leading-5 text-muted-foreground">
              Nenhum semestre ainda: o + cria o primeiro.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="busca-disponiveis" className="text-[13px] leading-5 font-medium">
            Buscar disciplina
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-line" aria-hidden="true" />
            <Input
              id="busca-disponiveis"
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value)
                setLimiteOpt(POR_PAGINA_OPTATIVAS)
              }}
              placeholder="Código ou nome (inclui optativas)"
              className="h-10 bg-card pl-9 text-[15px] max-md:h-11"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Alternar ativo={soLiberadas} onClick={() => setSoLiberadas((v) => !v)} desabilitado={!alvo}>
            Só liberadas{alvo ? ` para ${alvo}` : ''}
          </Alternar>
          <Alternar ativo={mostrarOptativas} onClick={() => setMostrarOptativas((v) => !v)}>
            Mostrar optativas
          </Alternar>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4" data-testid="itens-disponiveis">
        {caminho.length > 0 && (
          <Grupo titulo="Seu caminho de foco" contagem={caminho.length} testid="grupo-caminho">
            {caminho.map(item)}
          </Grupo>
        )}

        {niveis.length > 0 && (
          <Grupo titulo="Obrigatórias" contagem={obrigatorias.length} testid="grupo-obrigatorias">
            {niveis.map((n) => (
              <li key={n.nivel ?? 'sem'} className="flex flex-col gap-2">
                <h4 className="text-[13px] leading-5 font-semibold text-muted-foreground">{formatarNivel(n.nivel) || 'Sem nível'}</h4>
                <ul className="flex flex-col gap-2">{n.itens.map(item)}</ul>
              </li>
            ))}
          </Grupo>
        )}

        {optativas.length > 0 && (
          <Grupo titulo="Optativas" contagem={optativas.length} testid="grupo-optativas">
            {optVisiveis.map(item)}
            {optativas.length > optVisiveis.length && (
              <li>
                <Button variant="outline" className="h-10 w-full" onClick={() => setLimiteOpt((l) => l + POR_PAGINA_OPTATIVAS)}>
                  <ChevronDown aria-hidden="true" />
                  Mostrar mais ({optativas.length - optVisiveis.length})
                </Button>
              </li>
            )}
          </Grupo>
        )}

        {nada && (
          <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-[13px] leading-5 text-muted-foreground">
            {termo
              ? `Nenhuma disciplina encontrada para “${busca}”.`
              : soLiberadas
                ? `Nenhuma disciplina liberada para ${alvo}.`
                : 'Todas as disciplinas obrigatórias já estão cumpridas ou planejadas.'}
          </p>
        )}

        {!exibirOptativas && disponiveis.optativas.length > 0 && (
          <p className="text-[13px] leading-5 text-muted-foreground">
            {disponiveis.optativas.length} optativas ficam ocultas: busque pelo nome ou use “Mostrar optativas”.
          </p>
        )}
      </div>
    </aside>
  )
}

function Alternar({ ativo, onClick, desabilitado, children }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      disabled={desabilitado}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-10 max-md:min-h-11 items-center rounded-full border px-3 text-[13px] leading-5 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50 max-md:min-h-11',
        ativo ? 'border-imd-blue bg-imd-blue text-primary-foreground' : 'border-border bg-card text-foreground hover:border-imd-blue-dark',
      )}
    >
      {children}
    </button>
  )
}

function Grupo({ titulo, contagem, testid, children }) {
  return (
    <section className="flex flex-col gap-2" data-testid={testid}>
      <h3 className="flex items-baseline justify-between text-[15px] leading-6 font-semibold">
        {titulo}
        <span className="text-[13px] leading-5 font-normal text-muted-foreground tabular-nums">{contagem}</span>
      </h3>
      <ul className="flex flex-col gap-2">{children}</ul>
    </section>
  )
}

// Texto curto do que impede a inclusão
function resumoBloqueio(r) {
  if (!r || r.ok) return null
  if (r.motivo === 'pre') return r.mensagem.replace('Falta cursar ', 'Falta ').replace(' ou equivalente', '')
  if (r.motivo === 'co') return r.mensagem.replace(' ou equivalente', '')
  if (r.motivo === 'limite') return 'Não cabe: passaria do limite de CH'
  return r.mensagem
}

function ItemDisponivel({ d, alvo, estado, onAdicionar, onAbrir }) {
  const marcador = infoCaminho(d.caminho)?.marcador
  const liberada = estado?.ok
  const limite = estado?.motivo === 'limite'
  const nome = tituloCaixa(d.nome)

  return (
    <li
      data-slot="item-disponivel"
      data-codigo={d.codigo}
      data-liberada={alvo ? String(Boolean(liberada)) : undefined}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(TIPO_ARRASTE, JSON.stringify({ codigo: d.codigo, origem: null }))
        e.dataTransfer.effectAllowed = 'copyMove'
      }}
      className={cn('flex items-start gap-2 rounded-md border border-border bg-card py-2 pr-2 pl-3 hover:border-imd-blue-dark/60', marcador)}
    >
      <button
        type="button"
        onClick={() => onAbrir(d.codigo)}
        title={`${d.codigo} ${nome}`}
        className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-sm text-left focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <span className="flex items-center gap-1.5 text-[13px] leading-5 text-muted-foreground">
          <span className="font-mono font-medium">{d.codigo}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatarCH(d.ch)}</span>
          {d.situacao === 'reprovada' && <span className="font-medium text-status-reprovada">· refazer</span>}
        </span>
        <span className="line-clamp-2 text-[15px] leading-5 font-medium">{nome}</span>
        {d.caminhos.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-1">
            {d.caminhos.slice(0, 2).map((c) => (
              <PathChip
                key={`${c.tipo}-${c.id}`}
                caminho={c.caminho}
                rotulo={c.tipo === 'enfase' ? `Ênfase ${c.caminho.toUpperCase()}` : c.rotulo}
                className="max-w-full truncate"
              />
            ))}
          </span>
        )}
        {alvo && (
          <span
            data-testid="estado-item"
            className={cn(
              'mt-1 flex items-start gap-1 text-[13px] leading-5 font-medium',
              liberada ? 'text-status-liberada' : limite ? 'text-warning' : 'text-status-bloqueada',
            )}
          >
            {liberada ? (
              <Unlock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            ) : limite ? (
              <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="min-w-0">{liberada ? `Liberada para ${alvo}` : resumoBloqueio(estado)}</span>
          </span>
        )}
      </button>
      <Button
        variant="outline"
        size="icon-lg"
        className={cn(
          'size-10 shrink-0 max-md:size-11',
          liberada ? 'border-imd-blue text-imd-blue hover:bg-imd-blue hover:text-primary-foreground' : 'text-muted-foreground',
        )}
        onClick={() => onAdicionar(d.codigo)}
        aria-label={`Adicionar ${d.codigo} a ${alvo ?? 'um novo semestre'}`}
      >
        <Plus className="size-5" aria-hidden="true" />
      </Button>
    </li>
  )
}
