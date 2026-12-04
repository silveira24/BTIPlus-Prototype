// E6 Mapa de pré-requisitos (UC 06): grafo da matriz do aluno com React Flow.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Background, Controls, MarkerType, Panel, ReactFlow, ReactFlowProvider, useReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { MousePointerClick, Network, X } from 'lucide-react'
import { AvisoSemHistorico, EmptyState, PageHeader } from '@/components/common'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { ORDEM_SITUACOES } from '@/lib/status'
import { codigoEquivalenteCursado } from '@/lib/progresso'
import { nomeMatriz } from '@/lib/format'
import { useAlunoAtivo, useStore } from '@/store'
import { COR_ARESTA, COR_DESTAQUE, NO_ALTURA, NO_LARGURA, arestaDestacada, montarGrafo, relacionados } from './montarGrafo'
import { tiposDeNo } from './Nos'
import Legenda from './Legenda'
import PainelDisciplina from './PainelDisciplina'

// Rótulos de acessibilidade do React Flow em português (o padrão vem em inglês)
const ROTULOS_ACESSIBILIDADE = {
  'node.a11yDescription.default': 'Pressione Enter ou Espaço para selecionar a disciplina.',
  'node.a11yDescription.keyboardDisabled': 'Pressione Enter ou Espaço para selecionar a disciplina.',
  'node.a11yDescription.ariaLiveMessage': ({ direction }) => `Disciplina movida para ${direction}`,
  'edge.a11yDescription.default': 'Ligação de requisito entre disciplinas.',
  'controls.ariaLabel': 'Controles do mapa',
  'controls.zoomIn.ariaLabel': 'Aproximar',
  'controls.zoomOut.ariaLabel': 'Afastar',
  'controls.fitView.ariaLabel': 'Enquadrar o mapa',
  'controls.interactive.ariaLabel': 'Alternar interatividade',
  'minimap.ariaLabel': 'Minimapa',
  'handle.ariaLabel': 'Conector',
}

const CONSULTA_DESKTOP = '(min-width: 1024px)'
// Espaço no topo do enquadramento para a legenda (canto superior direito) não cobrir os nós
const PADDING_DESKTOP = { top: '104px', bottom: '24px', left: '24px', right: '24px' }
const ZOOM_LEGIVEL = 0.75 // abaixo disso o nome no nó fica difícil de ler
const ZOOM_CELULAR = 0.6

function useEhDesktop() {
  const [desktop, setDesktop] = useState(() =>
    typeof window === 'undefined' ? true : window.matchMedia(CONSULTA_DESKTOP).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(CONSULTA_DESKTOP)
    const aoMudar = () => setDesktop(mq.matches)
    mq.addEventListener('change', aoMudar)
    return () => mq.removeEventListener('change', aoMudar)
  }, [])
  return desktop
}

function estiloAresta(tipo, destacada, esmaecida) {
  const cor = destacada ? COR_DESTAQUE : COR_ARESTA
  return {
    stroke: cor,
    strokeWidth: destacada ? 2 : 1.5,
    strokeDasharray: tipo === 'co' ? '6 4' : undefined,
    opacity: esmaecida ? 0.3 : 1,
  }
}

function Grafo({ aluno, catalogo, grafo, selecionado, aoSelecionar, desktop }) {
  const { fitView, setCenter } = useReactFlow()
  const tinhaSelecao = useRef(false)
  const rel = useMemo(() => (selecionado ? relacionados(selecionado, grafo) : null), [selecionado, grafo])

  const nos = useMemo(() => {
    const juncoesDestacadas = new Set()
    if (rel) {
      for (const a of grafo.arestas) {
        if (!arestaDestacada(a, selecionado, rel)) continue
        juncoesDestacadas.add(a.source)
        juncoesDestacadas.add(a.target)
      }
    }
    return grafo.nos.map((n) => {
      if (n.type === 'juncao') {
        const destacado = juncoesDestacadas.has(n.id)
        return {
          ...n,
          data: { ...n.data, destacado },
          style: { opacity: rel && !destacado ? 0.3 : 1 },
        }
      }
      const destacado = Boolean(rel && (n.id === selecionado || rel.antes.has(n.id) || rel.depois.has(n.id)))
      const esmaecido = Boolean(rel && !destacado)
      return {
        ...n,
        zIndex: n.id === selecionado ? 10 : undefined,
        style: { opacity: esmaecido ? 0.3 : 1, transition: 'opacity 150ms' },
        data: {
          ...n.data,
          porEquivalencia: n.data.situacao === 'aprovada' ? codigoEquivalenteCursado(n.id, aluno, catalogo) : null,
          selecionado: n.id === selecionado,
          destacado,
          esmaecido,
          aoSelecionar,
        },
      }
    })
  }, [grafo, rel, selecionado, aoSelecionar, aluno, catalogo])

  const arestas = useMemo(
    () =>
      grafo.arestas.map((a) => {
        const destacada = Boolean(rel && arestaDestacada(a, selecionado, rel))
        const esmaecida = Boolean(rel && !destacada)
        const cor = destacada ? COR_DESTAQUE : COR_ARESTA
        return {
          ...a,
          zIndex: destacada ? 5 : 0,
          style: estiloAresta(a.data.tipo, destacada, esmaecida),
          markerEnd: a.data.comSeta ? { type: MarkerType.ArrowClosed, color: cor, width: 14, height: 14 } : undefined,
        }
      }),
    [grafo, rel, selecionado],
  )

  // Ao selecionar, enquadra a disciplina e o que se liga a ela
  useEffect(() => {
    if (!selecionado || !rel) {
      // Limpou a seleção: volta à visão geral
      if (tinhaSelecao.current && desktop) {
        tinhaSelecao.current = false
        const t = setTimeout(() => fitView({ padding: PADDING_DESKTOP, duration: 300 }), 60)
        return () => clearTimeout(t)
      }
      return
    }
    tinhaSelecao.current = true
    if (!desktop) return
    const t = setTimeout(() => {
      // Enquadra a disciplina e tudo o que se liga a ela; se não couber legível, mostra a
      // disciplina mais à direita, com os pré-requisitos (que vêm da esquerda) no resto da tela.
      const largura = document.querySelector('[data-testid="mapa-grafo"]')?.clientWidth ?? 800
      const ligados = [selecionado, ...rel.antes, ...rel.depois].map((id) => grafo.nos.find((n) => n.id === id))
      const xs = ligados.map((n) => n.position.x)
      const larguraCadeia = Math.max(...xs) - Math.min(...xs) + NO_LARGURA + 48
      if (largura / larguraCadeia >= ZOOM_LEGIVEL) {
        fitView({ nodes: ligados.map((n) => ({ id: n.id })), padding: PADDING_DESKTOP, maxZoom: 1.1, duration: 300 })
        return
      }
      const no = grafo.nos.find((n) => n.id === selecionado)
      const ys = grafo.nos.map((n) => n.position.y)
      const centroY = (Math.min(...ys) + Math.max(...ys) + NO_ALTURA) / 2 - 40 / ZOOM_LEGIVEL
      const direita = Math.max(...ligados.filter((n) => n.position.x <= no.position.x + 600).map((n) => n.position.x)) + NO_LARGURA
      const x = direita + 24 / ZOOM_LEGIVEL - largura / 2 / ZOOM_LEGIVEL
      setCenter(x, centroY, { zoom: ZOOM_LEGIVEL, duration: 300 })
    }, 60)
    return () => clearTimeout(t)
  }, [selecionado, rel, fitView, setCenter, desktop, grafo])

  // No celular o grafo inteiro ficaria ilegível: começa legível, alinhado à esquerda (1º nível), e o aluno arrasta
  const aoIniciar = useCallback(
    (instancia) => {
      if (desktop) return
      const el = document.querySelector('[data-testid="mapa-grafo"]')
      const altura = el?.clientHeight ?? 500
      const ys = grafo.nos.map((n) => n.position.y)
      const topo = Math.min(...ys)
      const base = Math.max(...ys) + 56
      const y = (altura - (base - topo) * ZOOM_CELULAR) / 2 - topo * ZOOM_CELULAR
      instancia.setViewport({ x: 12, y: Math.max(12, y), zoom: ZOOM_CELULAR })
    },
    [desktop, grafo],
  )

  const situacoesPresentes = ORDEM_SITUACOES.filter((s) => [...grafo.disciplinas.values()].some((d) => d.situacao === s))

  return (
    <ReactFlow
      nodes={nos}
      edges={arestas}
      nodeTypes={tiposDeNo}
      onNodeClick={(_, no) => no.type === 'disciplina' && aoSelecionar(no.id)}
      onPaneClick={() => aoSelecionar(null)}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      elementsSelectable={false}
      fitView={desktop}
      fitViewOptions={{ padding: PADDING_DESKTOP, minZoom: 0.3 }}
      onInit={aoIniciar}
      minZoom={0.2}
      maxZoom={1.6}
      proOptions={{ hideAttribution: true }}
      aria-label="Mapa de pré-requisitos"
      ariaLabelConfig={ROTULOS_ACESSIBILIDADE}
    >
      <Background variant="dots" gap={16} size={1} color="#95989A" />
      <Controls position="bottom-left" showInteractive={false} />
      {desktop && (
        <Panel position="top-right">
          <Legenda situacoes={situacoesPresentes} />
        </Panel>
      )}
    </ReactFlow>
  )
}

export default function MapaPage() {
  const aluno = useAlunoAtivo()
  const catalogo = useStore((s) => s.catalogo)
  const desktop = useEhDesktop()
  const [selecionado, setSelecionado] = useState(null)
  const grafo = useMemo(() => (aluno ? montarGrafo(aluno, catalogo) : null), [aluno, catalogo])
  const aoSelecionar = useCallback((codigo) => setSelecionado(codigo), [])

  // Seleção de outro aluno/matriz que não existe mais no grafo
  const selecaoValida = selecionado && grafo?.disciplinas.has(selecionado) ? selecionado : null

  if (!aluno || !grafo) return null
  const descricao = `Obrigatórias da sua matriz (${nomeMatriz(aluno.matrizId)}), por nível. Clique em uma disciplina para ver o que ela exige e o que libera.`

  const painel = selecaoValida && (
    <PainelDisciplina
      codigo={selecaoValida}
      aluno={aluno}
      catalogo={catalogo}
      grafo={grafo}
      aoSelecionar={aoSelecionar}
    />
  )

  if (grafo.disciplinas.size === 0) {
    return (
      <>
        <PageHeader titulo="Mapa de pré-requisitos" descricao="Veja o que cada disciplina exige e o que ela libera." />
        <EmptyState icone={Network} titulo="Sem disciplinas na matriz" descricao="Não há obrigatórias cadastradas para a sua matriz." />
      </>
    )
  }

  const situacoesPresentes = ORDEM_SITUACOES.filter((s) => [...grafo.disciplinas.values()].some((d) => d.situacao === s))

  return (
    <>
      <PageHeader titulo="Mapa de pré-requisitos" descricao={descricao} />

      {!aluno.historico?.length && (
        <AvisoSemHistorico mensagem="Você ainda não enviou o histórico: o mapa mostra todas as disciplinas como ainda não cursadas." />
      )}

      {!desktop && <Legenda situacoes={situacoesPresentes} />}

      <div className="flex gap-4">
        <div
          data-testid="mapa-grafo"
          className="relative h-[70svh] min-h-[440px] min-w-0 flex-1 overflow-hidden rounded-lg border border-border bg-background lg:h-[calc(100svh-230px)] lg:min-h-[560px]"
        >
          <ReactFlowProvider>
            <Grafo
              aluno={aluno}
              catalogo={catalogo}
              grafo={grafo}
              selecionado={selecaoValida}
              aoSelecionar={aoSelecionar}
              desktop={desktop}
            />
          </ReactFlowProvider>
        </div>

        {desktop && selecaoValida && (
          <aside
            aria-label="Disciplina selecionada"
            className="relative flex max-h-[calc(100svh-230px)] min-h-[560px] w-[340px] shrink-0 flex-col overflow-y-auto rounded-lg border border-border bg-card p-5"
          >
            <button
              type="button"
              onClick={() => setSelecionado(null)}
              aria-label="Fechar detalhes da disciplina"
              className="absolute top-2 right-2 inline-flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
            {painel}
          </aside>
        )}
      </div>

      {desktop && !selecaoValida && (
        <p className="-mt-4 flex items-center gap-2 text-[13px] leading-5 text-muted-foreground">
          <MousePointerClick className="size-4" aria-hidden="true" />
          Selecione uma disciplina (clique ou Tab + Enter) para ver os pré-requisitos, o que falta e o que ela libera.
        </p>
      )}

      {!desktop && (
        <Sheet open={Boolean(selecaoValida)} onOpenChange={(aberto) => !aberto && setSelecionado(null)}>
          <SheetContent side="bottom" className="max-h-[80svh] gap-0 overflow-y-auto rounded-t-xl p-5">
            <SheetTitle className="sr-only">Disciplina selecionada</SheetTitle>
            <SheetDescription className="sr-only">Pré-requisitos, o que falta e o que a disciplina libera</SheetDescription>
            {painel}
          </SheetContent>
        </Sheet>
      )}
    </>
  )
}
