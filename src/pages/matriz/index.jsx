// Administração da matriz (E9 · UC 12, UC 13): tabela de disciplinas, edição, inclusão,
// arquivamento e limite de carga horária por período.
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import {
  Archive,
  ArchiveRestore,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SearchX,
} from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useStore } from '@/store'
import { disciplinasDaMatriz } from '@/lib/progresso'
import { formatarCH, nomeMatriz, tituloCaixa } from '@/lib/format'
import { cn } from '@/lib/utils'
import FormularioDisciplina from './FormularioDisciplina'
import ArquivarDialog from './ArquivarDialog'
import LimiteChCard from './LimiteChCard'
import { resumirExpressao } from './expressao'

const MATRIZES = ['geral', 'es', 'cc']
const POR_PAGINA = 25

// Busca sem acento e sem caixa
const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function MatrizPage() {
  const catalogo = useStore((s) => s.catalogo)
  const desarquivar = useStore((s) => s.desarquivarComponente)

  const [matrizId, setMatrizId] = useState('geral')
  const [busca, setBusca] = useState('')
  const buscaAdiada = useDeferredValue(busca)
  const [natureza, setNatureza] = useState('todas')
  const [mostrarArquivadas, setMostrarArquivadas] = useState(false)
  const [pagina, setPagina] = useState(0)
  const [form, setForm] = useState(null) // { modo: 'editar'|'incluir', codigo? }
  const [arquivando, setArquivando] = useState(null) // codigo
  const [aviso, setAviso] = useState(null) // mensagem de sucesso (toast)

  // Some sozinho depois de alguns segundos
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4000)
    return () => clearTimeout(t)
  }, [aviso])

  const todas = useMemo(() => {
    const lista = disciplinasDaMatriz(matrizId, catalogo, { incluirArquivadas: true })
    // Obrigatórias por nível, depois optativas; dentro do grupo, por código
    return lista.sort(
      (a, b) =>
        (a.natureza === 'obrigatoria' ? 0 : 1) - (b.natureza === 'obrigatoria' ? 0 : 1) ||
        (a.nivel ?? 99) - (b.nivel ?? 99) ||
        a.codigo.localeCompare(b.codigo),
    )
  }, [matrizId, catalogo])

  const filtradas = useMemo(() => {
    const termo = semAcento(buscaAdiada.trim())
    return todas.filter((d) => {
      if (d.arquivada && !mostrarArquivadas) return false
      if (natureza !== 'todas' && d.natureza !== natureza) return false
      if (!termo) return true
      return semAcento(d.codigo).includes(termo) || semAcento(d.nome).includes(termo)
    })
  }, [todas, buscaAdiada, natureza, mostrarArquivadas])

  const totalArquivadas = todas.filter((d) => d.arquivada).length
  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA))
  const paginaAtual = Math.min(pagina, paginas - 1)
  const visiveis = filtradas.slice(paginaAtual * POR_PAGINA, (paginaAtual + 1) * POR_PAGINA)

  // Volta para a primeira página quando os filtros mudam
  useEffect(() => setPagina(0), [matrizId, buscaAdiada, natureza, mostrarArquivadas])

  function aoSalvar(codigo, modo) {
    setForm(null)
    setAviso(modo === 'incluir' ? `Disciplina ${codigo} incluída na matriz.` : `Alterações em ${codigo} salvas.`)
    if (modo === 'incluir') setBusca(codigo)
  }

  const acoes = {
    editar: (codigo) => setForm({ modo: 'editar', codigo }),
    arquivar: (codigo) => setArquivando(codigo),
    desarquivar: (codigo) => {
      desarquivar(codigo)
      setAviso(`Disciplina ${codigo} desarquivada.`)
    },
  }

  return (
    <>
      <PageHeader
        titulo="Administração da matriz"
        descricao="Edite disciplinas, pré-requisitos e o limite de carga horária. As alterações valem para todos os alunos."
        acoes={
          <Button onClick={() => setForm({ modo: 'incluir' })} className="h-10">
            <Plus className="size-5" aria-hidden="true" />
            Incluir disciplina
          </Button>
        }
      />

      <LimiteChCard aoSalvar={(h) => setAviso(`Limite por período alterado para ${formatarCH(h)}.`)} />

      <section aria-labelledby="titulo-disciplinas" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="titulo-disciplinas" className="text-xl leading-7 font-semibold text-foreground">
            Disciplinas da matriz
          </h2>
          <p className="text-[13px] leading-5 text-muted-foreground" data-testid="resumo-matriz">
            {nomeMatriz(matrizId)} · {todas.length - totalArquivadas} ativas
            {totalArquivadas > 0 && ` · ${totalArquivadas} arquivada${totalArquivadas > 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Filtros: rótulos sempre visíveis */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)_180px_auto] lg:items-end">
          <div className="flex flex-col gap-2">
            <Label htmlFor="filtro-matriz">Matriz</Label>
            <Select value={matrizId} onValueChange={setMatrizId}>
              <SelectTrigger id="filtro-matriz" className="w-full data-[size=default]:h-10" data-testid="filtro-matriz">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MATRIZES.map((id) => (
                  <SelectItem key={id} value={id}>{nomeMatriz(id)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="filtro-busca">Buscar por código ou nome</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="filtro-busca"
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Ex.: IMD0029 ou estrutura de dados"
                className="h-10 pl-9"
                autoComplete="off"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="filtro-natureza">Natureza</Label>
            <Select value={natureza} onValueChange={setNatureza}>
              <SelectTrigger id="filtro-natureza" className="w-full data-[size=default]:h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas</SelectItem>
                <SelectItem value="obrigatoria">Obrigatórias</SelectItem>
                <SelectItem value="optativa">Optativas</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex h-10 max-md:h-11 items-center gap-3 sm:col-span-2 lg:col-span-1">
            <Switch id="filtro-arquivadas" checked={mostrarArquivadas} onCheckedChange={setMostrarArquivadas} />
            <Label htmlFor="filtro-arquivadas" className="cursor-pointer whitespace-nowrap max-md:min-h-11">
              Mostrar arquivadas{totalArquivadas > 0 ? ` (${totalArquivadas})` : ''}
            </Label>
          </div>
        </div>

        {filtradas.length === 0 ? (
          <EmptyState
            icone={SearchX}
            titulo="Nenhuma disciplina encontrada"
            descricao="Confira o código ou o nome, ou mude os filtros."
            acao={busca && <Button variant="outline" onClick={() => setBusca('')}>Limpar busca</Button>}
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <TabelaDesktop disciplinas={visiveis} acoes={acoes} />
            <ListaCelular disciplinas={visiveis} acoes={acoes} />
            <Paginacao
              pagina={paginaAtual}
              paginas={paginas}
              total={filtradas.length}
              inicio={paginaAtual * POR_PAGINA + 1}
              fim={paginaAtual * POR_PAGINA + visiveis.length}
              aoMudar={setPagina}
            />
          </div>
        )}
      </section>

      <FormularioDisciplina
        aberto={form != null}
        modo={form?.modo}
        codigo={form?.codigo}
        matrizId={matrizId}
        aoFechar={() => setForm(null)}
        aoSalvar={aoSalvar}
      />
      <ArquivarDialog
        codigo={arquivando}
        aoFechar={() => setArquivando(null)}
        aoArquivar={(codigo) => {
          setArquivando(null)
          setAviso(`Disciplina ${codigo} arquivada.`)
        }}
      />

      {/* Toast simples de sucesso */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6">
        {aviso && (
          <p
            data-testid="aviso-sucesso"
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-status-aprovada-border bg-status-aprovada-bg px-4 py-3 text-[15px] leading-6 font-medium text-status-aprovada shadow-md"
          >
            <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
            {aviso}
          </p>
        )}
      </div>
    </>
  )
}

function SeloNatureza({ natureza, arquivada }) {
  return natureza === 'obrigatoria' && !arquivada ? (
    <Badge variant="secondary" className="text-[13px] font-medium">Obrigatória</Badge>
  ) : (
    <Badge variant="outline" className="text-[13px] font-medium text-muted-foreground">
      {natureza === 'obrigatoria' ? 'Obrigatória' : 'Optativa'}
    </Badge>
  )
}

function SeloSituacao({ arquivada }) {
  return arquivada ? (
    <Badge className="border-border bg-muted text-[13px] font-medium text-muted-foreground" data-testid="selo-arquivada">
      <Archive aria-hidden="true" />
      Arquivada
    </Badge>
  ) : (
    <span className="text-[13px] leading-5 text-foreground">Ativa</span>
  )
}

function MenuAcoes({ d, acoes }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label={`Ações para ${d.codigo}`} data-testid={`acoes-${d.codigo}`}>
          <MoreHorizontal className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={() => acoes.editar(d.codigo)}>
          <Pencil aria-hidden="true" />
          Editar
        </DropdownMenuItem>
        {d.arquivada ? (
          <DropdownMenuItem onSelect={() => acoes.desarquivar(d.codigo)}>
            <ArchiveRestore aria-hidden="true" />
            Desarquivar
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem variant="destructive" onSelect={() => acoes.arquivar(d.codigo)}>
            <Archive aria-hidden="true" />
            Arquivar
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const TH = 'sticky top-0 z-10 h-11 border-b border-border bg-panel px-3 text-left text-[13px] font-semibold whitespace-nowrap text-foreground'

function TabelaDesktop({ disciplinas, acoes }) {
  return (
    <div className="hidden max-h-[min(640px,calc(100svh-220px))] overflow-auto md:block" data-testid="tabela-disciplinas">
      <table className="w-full border-separate border-spacing-0 text-[15px]">
        <thead>
          <tr>
            <th scope="col" className={TH}>Código</th>
            <th scope="col" className={TH}>Nome</th>
            <th scope="col" className={cn(TH, 'text-right')}>CH</th>
            <th scope="col" className={TH}>Natureza</th>
            <th scope="col" className={TH}>Nível</th>
            <th scope="col" className={TH}>Pré-requisitos</th>
            <th scope="col" className={TH}>Situação</th>
            <th scope="col" className={cn(TH, 'w-14')}><span className="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          {disciplinas.map((d) => {
            const pre = resumirExpressao(d.preRequisitos)
            return (
              <tr
                key={d.codigo}
                data-testid={`linha-${d.codigo}`}
                data-arquivada={d.arquivada || undefined}
                className={cn('group', d.arquivada ? 'bg-muted/60 text-muted-foreground' : 'hover:bg-imd-blue-50/50')}
              >
                <Td className={cn('font-mono text-[13px] font-medium', d.arquivada ? 'text-muted-foreground' : 'text-foreground')}>{d.codigo}</Td>
                <Td className="max-w-[320px] min-w-[200px] whitespace-normal">
                  <span className={cn('line-clamp-2 leading-5', d.arquivada ? '' : 'font-medium text-foreground')}>{tituloCaixa(d.nome)}</span>
                </Td>
                <Td className="text-right tabular-nums">{formatarCH(d.ch)}</Td>
                <Td><SeloNatureza natureza={d.natureza} arquivada={d.arquivada} /></Td>
                <Td className="tabular-nums">{d.nivel ? `${d.nivel}º` : <span className="text-muted-foreground">—</span>}</Td>
                <Td className="max-w-[240px]">
                  <span className="block truncate font-mono text-[13px] text-muted-foreground" title={pre}>{pre}</span>
                </Td>
                <Td><SeloSituacao arquivada={d.arquivada} /></Td>
                <Td className="py-1 text-right"><MenuAcoes d={d} acoes={acoes} /></Td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Td({ className, children }) {
  return <td className={cn('border-b border-border px-3 py-2 align-middle whitespace-nowrap', className)}>{children}</td>
}

function ListaCelular({ disciplinas, acoes }) {
  return (
    <ul className="divide-y divide-border md:hidden" data-testid="lista-disciplinas">
      {disciplinas.map((d) => (
        <li
          key={d.codigo}
          data-testid={`item-${d.codigo}`}
          className={cn('flex items-start gap-2 py-3 pr-1 pl-4', d.arquivada && 'bg-muted/60 text-muted-foreground')}
        >
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[13px] font-medium text-muted-foreground">{d.codigo}</span>
              {d.arquivada && <SeloSituacao arquivada />}
            </div>
            <span className={cn('text-[15px] leading-5', !d.arquivada && 'font-medium text-foreground')}>{tituloCaixa(d.nome)}</span>
            <span className="text-[13px] leading-5 text-muted-foreground">
              <span className="tabular-nums">{formatarCH(d.ch)}</span>
              {' · '}
              {d.natureza === 'obrigatoria' ? 'Obrigatória' : 'Optativa'}
              {d.nivel ? ` · ${d.nivel}º nível` : ''}
            </span>
            {d.preRequisitos && (
              <span className="truncate font-mono text-[13px] leading-5 text-muted-foreground">
                Pré: {resumirExpressao(d.preRequisitos)}
              </span>
            )}
          </div>
          <MenuAcoes d={d} acoes={acoes} />
        </li>
      ))}
    </ul>
  )
}

function Paginacao({ pagina, paginas, total, inicio, fim, aoMudar }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
      <p className="text-[13px] leading-5 text-muted-foreground tabular-nums" data-testid="contagem">
        {inicio}–{fim} de {total} disciplinas
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" className="h-10 max-md:min-w-11" onClick={() => aoMudar(pagina - 1)} disabled={pagina === 0} aria-label="Página anterior">
          <ChevronLeft aria-hidden="true" />
          <span className="hidden sm:inline">Anterior</span>
        </Button>
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {pagina + 1} / {paginas}
        </span>
        <Button variant="outline" className="h-10 max-md:min-w-11" onClick={() => aoMudar(pagina + 1)} disabled={pagina >= paginas - 1} aria-label="Próxima página">
          <span className="hidden sm:inline">Próxima</span>
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
