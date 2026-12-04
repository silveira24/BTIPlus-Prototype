// Planejamento de semestres (E8 · UC 09, UC 10, UC 11).
// Colunas por semestre futuro + lista de disciplinas disponíveis. Inclusão e remoção por
// botões (e por arrastar e soltar), com validação de pré/co-requisitos e do limite de CH.
// Regras em ./regras.js; ações da store em src/store/slices/planejamento.js.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarPlus, CircleAlert, CircleCheck, Clock, FileUp, Info, Plus, Sparkles, TriangleAlert, Undo2, X } from 'lucide-react'
import { DetalheDisciplina, PageHeader } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useAlunoAtivo, useStore } from '@/store'
import { emAndamentoDoAluno, PERIODO_ATUAL } from '@/lib/progresso'
import { caminhosDaDisciplina } from '@/lib/caminhos'
import { formatarCH, tituloCaixa } from '@/lib/format'
import {
  afetadasPelaMudanca,
  limiteDe,
  ordenarPlano,
  periodoParaNovoSemestre,
  projetarPlano,
  semCodigo,
  sugerirSemestre,
  validarPlano,
} from './regras'
import { useDisponiveis } from './useDisponiveis'
import ColunaSemestre from './ColunaSemestre'
import ListaDisponiveis from './ListaDisponiveis'
import ResumoPlano from './ResumoPlano'

export default function PlanejamentoPage() {
  const aluno = useAlunoAtivo()
  const catalogo = useStore((s) => s.catalogo)
  const acoes = useStore.getState()

  const plano = useMemo(() => ordenarPlano(aluno?.plano), [aluno?.plano])
  const periodos = plano.map((s) => s.periodo)
  const limite = limiteDe(catalogo)
  const validacao = useMemo(() => validarPlano(plano, aluno, catalogo), [plano, aluno, catalogo])
  const projecao = useMemo(() => projetarPlano(aluno, catalogo), [aluno, catalogo])
  const disponiveis = useDisponiveis(aluno, catalogo)
  const emAndamento = useMemo(() => emAndamentoDoAluno(aluno), [aluno])

  const [alvo, setAlvo] = useState(() => ordenarPlano(aluno?.plano)[0]?.periodo ?? null)
  const [mensagem, setMensagem] = useState(null)
  const [confirmacao, setConfirmacao] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [detalheAberto, setDetalheAberto] = useState(false)
  const [aba, setAba] = useState('semestres')
  const quadroRef = useRef(null)

  // Mantém o semestre-alvo válido quando semestres são criados ou removidos
  useEffect(() => {
    if (alvo && periodos.includes(alvo)) return
    setAlvo(periodos[0] ?? null)
  }, [alvo, periodos])

  // Mensagens de sucesso somem sozinhas; erros e avisos ficam até a próxima ação
  useEffect(() => {
    if (mensagem?.tipo !== 'sucesso') return
    const t = setTimeout(() => setMensagem((m) => (m?.id === mensagem.id ? null : m)), 6000)
    return () => clearTimeout(t)
  }, [mensagem])

  const avisar = useCallback((m) => setMensagem({ ...m, id: Date.now() + Math.random() }), [])

  const abrir = useCallback((codigo) => {
    setDetalhe(codigo)
    setDetalheAberto(true)
  }, [])

  const caminhoDe = useCallback((codigo) => caminhosDaDisciplina(codigo, aluno, catalogo), [aluno, catalogo])

  if (!aluno) return null
  const nomeDe = (c) => (catalogo.componentes[c] ? tituloCaixa(catalogo.componentes[c].nome) : c)

  // Rola o quadro até a coluna do período (útil depois de criar um semestre)
  const rolarAte = (periodo) =>
    requestAnimationFrame(() =>
      quadroRef.current?.querySelector(`[data-periodo="${periodo}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }),
    )

  const criarSemestre = () => {
    const novo = acoes.adicionarSemestre(aluno.id)
    setAlvo(novo)
    rolarAte(novo)
    avisar({ tipo: 'sucesso', titulo: `Semestre ${novo} criado`, texto: 'Ele é o semestre-alvo: use o + na lista de disponíveis para incluir disciplinas.' })
    return novo
  }

  const adicionar = (codigo, periodoEscolhido) => {
    let periodo = periodoEscolhido ?? alvo
    if (!periodo) periodo = criarSemestre()
    const r = acoes.adicionarAoPlano(aluno.id, periodo, codigo)
    if (r.ok) {
      avisar({ tipo: 'sucesso', titulo: `${codigo} incluída em ${periodo}`, texto: nomeDe(codigo) })
    } else {
      avisar({ tipo: 'erro', titulo: `${codigo} não pode entrar em ${periodo}`, texto: r.mensagem })
    }
  }

  const executarRemocao = (codigo, periodo, afetadas = []) => {
    const anterior = useStore.getState().alunos[aluno.id].plano
    acoes.removerDoPlano(aluno.id, codigo)
    if (afetadas.length) {
      avisar({
        tipo: 'aviso',
        titulo: `${codigo} removida de ${periodo}`,
        texto: `${afetadas.map((a) => a.codigo).join(', ')} ficou sem pré-requisito e está marcada como inválida no plano.`,
        desfazer: anterior,
      })
    } else {
      avisar({ tipo: 'sucesso', titulo: `${codigo} removida de ${periodo}`, texto: nomeDe(codigo), desfazer: anterior })
    }
  }

  const pedirRemocao = (codigo, periodo) => {
    const afetadas = afetadasPelaMudanca(plano, semCodigo(plano, codigo), aluno, catalogo)
    if (afetadas.length) setConfirmacao({ tipo: 'disciplina', codigo, periodo, afetadas })
    else executarRemocao(codigo, periodo)
  }

  const executarRemocaoSemestre = (periodo, afetadas = []) => {
    const anterior = useStore.getState().alunos[aluno.id].plano
    acoes.removerSemestre(aluno.id, periodo)
    avisar({
      tipo: afetadas.length ? 'aviso' : 'sucesso',
      titulo: `Semestre ${periodo} removido`,
      texto: afetadas.length ? `${afetadas.map((a) => a.codigo).join(', ')} ficou sem pré-requisito e está marcada como inválida.` : undefined,
      desfazer: anterior,
    })
  }

  const pedirRemocaoSemestre = (periodo) => {
    const semestre = plano.find((s) => s.periodo === periodo)
    if (!semestre?.disciplinas.length) return executarRemocaoSemestre(periodo)
    const afetadas = afetadasPelaMudanca(plano, plano.filter((s) => s.periodo !== periodo), aluno, catalogo)
    setConfirmacao({ tipo: 'semestre', periodo, disciplinas: semestre.disciplinas, afetadas })
  }

  const mover = (codigo, destino) => {
    const origem = plano.find((s) => s.disciplinas.includes(codigo))?.periodo
    if (origem === destino) return
    const r = acoes.moverNoPlano(aluno.id, codigo, destino)
    if (!r.ok) return avisar({ tipo: 'erro', titulo: `${codigo} não pode ir para ${destino}`, texto: r.mensagem })
    const novo = useStore.getState().alunos[aluno.id].plano
    const afetadas = afetadasPelaMudanca(plano, novo, aluno, catalogo)
    avisar({
      tipo: afetadas.length ? 'aviso' : 'sucesso',
      titulo: `${codigo} movida de ${origem} para ${destino}`,
      texto: afetadas.length ? `${afetadas.map((a) => a.codigo).join(', ')} ficou sem pré-requisito e está marcada como inválida.` : nomeDe(codigo),
      desfazer: plano,
    })
  }

  const soltar = ({ codigo, origem }, periodo) => (origem ? mover(codigo, periodo) : adicionar(codigo, periodo))

  const sugerir = () => {
    let periodo = alvo
    if (!periodo) periodo = criarSemestre()
    const atual = useStore.getState().alunos[aluno.id]
    const escolhidos = sugerirSemestre(periodo, ordenarPlano(atual.plano), atual, catalogo, disponiveis.todas)
    if (!escolhidos.length) {
      return avisar({ tipo: 'aviso', titulo: `Nenhuma sugestão para ${periodo}`, texto: 'Nenhuma obrigatória liberada cabe neste semestre. Tente o semestre seguinte.' })
    }
    const anterior = atual.plano
    for (const c of escolhidos) acoes.adicionarAoPlano(aluno.id, periodo, c)
    avisar({
      tipo: 'sucesso',
      titulo: `${escolhidos.length} disciplina${escolhidos.length === 1 ? '' : 's'} sugerida${escolhidos.length === 1 ? '' : 's'} para ${periodo}`,
      texto: escolhidos.join(', '),
      desfazer: anterior,
    })
  }

  const desfazer = (anterior) => {
    acoes.definirPlano(aluno.id, anterior)
    avisar({ tipo: 'sucesso', titulo: 'Alteração desfeita' })
  }

  const numDisciplinas = plano.reduce((s, sem) => s + sem.disciplinas.length, 0)
  const proximo = periodoParaNovoSemestre(plano)

  return (
    <>
      <PageHeader
        titulo="Planejamento de semestres"
        descricao="Monte os próximos semestres respeitando pré-requisitos, co-requisitos e o limite de carga horária."
        acoes={
          <>
            <Button variant="outline" className="h-10 max-md:h-11" onClick={sugerir}>
              <Sparkles aria-hidden="true" />
              Sugerir próximo semestre
            </Button>
            <Button className="h-10 max-md:h-11" onClick={criarSemestre}>
              <CalendarPlus aria-hidden="true" />
              Adicionar semestre
            </Button>
          </>
        }
      />

      {!aluno.historico?.length && (
        <div className="flex flex-col gap-2 rounded-lg border border-imd-blue/30 bg-imd-blue-50 px-4 py-3 text-imd-blue sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] leading-6">Você ainda não enviou o histórico: o plano considera que nenhuma disciplina foi cursada.</p>
          <Button asChild variant="outline" className="h-10 shrink-0">
            <Link to="/historico">
              <FileUp aria-hidden="true" />
              Enviar histórico
            </Link>
          </Button>
        </div>
      )}

      <ResumoPlano
        projecao={projecao}
        numSemestres={plano.length}
        numDisciplinas={numDisciplinas}
        invalidos={validacao.invalidos}
        onAbrir={abrir}
      />

      <div className="flex flex-col gap-4">
        {/* Abas no celular */}
        <div role="tablist" aria-label="Seções do planejamento" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 lg:hidden">
          {[
            ['semestres', `Semestres (${plano.length})`],
            ['disponiveis', `Disponíveis (${disponiveis.caminho.length + disponiveis.obrigatorias.length})`],
          ].map(([id, rotulo]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`aba-${id}`}
              aria-selected={aba === id}
              aria-controls={`painel-${id}`}
              onClick={() => setAba(id)}
              className={cn(
                'min-h-11 rounded-md px-3 text-[15px] leading-6 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none',
                aba === id ? 'bg-card text-imd-blue shadow-sm' : 'text-muted-foreground',
              )}
            >
              {rotulo}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-3 max-lg:contents">
            <section
              id="painel-semestres"
              aria-labelledby="titulo-semestres"
              className={cn('flex min-w-0 flex-col gap-3', aba !== 'semestres' && 'max-lg:hidden')}
            >
              <div className="flex flex-col gap-1">
                <h2 id="titulo-semestres" className="text-xl leading-7 font-semibold">
                  Seus semestres
                </h2>
                <p className="text-[13px] leading-5 text-muted-foreground">
                  Cada coluna é um semestre futuro, com limite de {formatarCH(limite)}. Clique no título de uma coluna para torná-la o semestre-alvo.
                </p>
                {emAndamento.length > 0 && (
                  <p className="flex flex-wrap items-center gap-1.5 text-[13px] leading-5 text-muted-foreground" data-testid="nota-andamento">
                    <Clock className="size-3.5 text-imd-blue" aria-hidden="true" />
                    Em andamento em {PERIODO_ATUAL}, contam como concluídas no plano:
                    {emAndamento.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => abrir(c)}
                        className="rounded-full bg-status-andamento-bg px-2 font-mono text-[12px] leading-5 font-medium text-white focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none"
                      >
                        {c}
                      </button>
                    ))}
                  </p>
                )}
              </div>
            </section>

            {/* Mensagens de validação: aria-live; no celular viram um aviso fixo no rodapé */}
            <div className="z-30 max-lg:contents lg:sticky lg:top-[72px]">
              <div
                aria-live="polite"
                aria-atomic="true"
                data-testid="mensagens-plano"
                className="max-lg:fixed max-lg:inset-x-4 max-lg:bottom-4 max-lg:z-40"
              >
                {mensagem && <Mensagem mensagem={mensagem} onFechar={() => setMensagem(null)} onDesfazer={desfazer} />}
              </div>
              {!mensagem && <Dica alvo={alvo} limite={limite} />}
            </div>

            <div className={cn('flex min-w-0 flex-col', aba !== 'semestres' && 'max-lg:hidden')}>
            {plano.length ? (
              <div
                ref={quadroRef}
                data-testid="quadro-semestres"
                className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:snap-proximity md:scroll-px-0 md:px-0"
              >
                {plano.map((s) => (
                  <ColunaSemestre
                    key={s.periodo}
                    semestre={s}
                    info={validacao.semestres[s.periodo]}
                    limite={limite}
                    alvo={alvo === s.periodo}
                    validacao={validacao.cartoes}
                    componentes={catalogo.componentes}
                    outrosPeriodos={periodos.filter((p) => p !== s.periodo)}
                    onSelecionar={setAlvo}
                    onRemoverSemestre={pedirRemocaoSemestre}
                    onRemoverDisciplina={pedirRemocao}
                    onMover={mover}
                    onAbrir={abrir}
                    onSoltar={soltar}
                    caminhoDe={caminhoDe}
                  />
                ))}
                <button
                  type="button"
                  onClick={criarSemestre}
                  aria-label={`Criar semestre ${proximo}`}
                  className="flex h-40 w-[200px] shrink-0 snap-start flex-col self-start items-center justify-center gap-2 rounded-lg border border-dashed border-line/70 text-[15px] leading-6 font-medium text-imd-blue-dark transition-colors hover:border-imd-blue-dark hover:bg-imd-blue-50 focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <Plus className="size-5" aria-hidden="true" />
                  Novo semestre {proximo}
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center">
                <CalendarPlus className="size-10 text-line" strokeWidth={1.75} aria-hidden="true" />
                <div className="flex max-w-md flex-col gap-1">
                  <p className="text-base leading-6 font-semibold">Nenhum semestre planejado</p>
                  <p className="text-[15px] leading-6 text-muted-foreground">
                    Comece por {proximo}, o semestre depois de {PERIODO_ATUAL}. Depois inclua disciplinas pela lista de disponíveis.
                  </p>
                </div>
                <Button className="h-10 max-md:h-11" onClick={criarSemestre}>
                  <CalendarPlus aria-hidden="true" />
                  Criar {proximo}
                </Button>
              </div>
            )}
            </div>
          </div>

          <ListaDisponiveis
            className={cn('lg:w-[320px] lg:shrink-0', aba !== 'disponiveis' && 'max-lg:hidden')}
            disponiveis={disponiveis}
            alvo={alvo}
            periodos={periodos}
            onAlvo={setAlvo}
            onAdicionar={adicionar}
            onAbrir={abrir}
            onSoltarNaLista={({ codigo, origem }) => pedirRemocao(codigo, origem)}
            aluno={aluno}
            catalogo={catalogo}
          />
        </div>
      </div>

      <DialogoConfirmacao
        confirmacao={confirmacao}
        nomeDe={nomeDe}
        onCancelar={() => setConfirmacao(null)}
        onConfirmar={() => {
          const c = confirmacao
          setConfirmacao(null)
          if (c.tipo === 'disciplina') executarRemocao(c.codigo, c.periodo, c.afetadas)
          else executarRemocaoSemestre(c.periodo, c.afetadas)
        }}
      />

      <DetalheDisciplina codigo={detalhe} aberto={detalheAberto} onAbertoChange={setDetalheAberto} />
    </>
  )
}

// Dica fixa no lugar da mensagem (só no desktop), para a tela não "pular" a cada ação
function Dica({ alvo, limite }) {
  return (
    <p className="flex items-center gap-2 rounded-lg border border-imd-blue/20 bg-imd-blue-50 px-4 py-3 text-[15px] leading-6 text-imd-blue max-lg:hidden">
      <Info className="size-5 shrink-0" aria-hidden="true" />
      {alvo ? (
        <span>
          Incluindo em <strong className="font-semibold">{alvo}</strong>: use o <strong className="font-semibold">+</strong> na lista
          de disponíveis ou arraste a disciplina para uma coluna. Pré-requisitos e o limite de {formatarCH(limite)} são conferidos na hora.
        </span>
      ) : (
        <span>Crie um semestre para começar a incluir disciplinas.</span>
      )}
    </p>
  )
}

const ESTILO_MENSAGEM = {
  erro: { classe: 'border-destructive bg-destructive text-white', icone: CircleAlert },
  aviso: { classe: 'border-warning/40 bg-warning-bg text-warning', icone: TriangleAlert },
  sucesso: { classe: 'border-status-aprovada-border bg-status-aprovada-bg text-status-aprovada', icone: CircleCheck },
}

function Mensagem({ mensagem, onFechar, onDesfazer }) {
  const estilo = ESTILO_MENSAGEM[mensagem.tipo]
  const Icone = estilo.icone
  return (
    <div
      data-testid="mensagem-plano"
      data-tipo={mensagem.tipo}
      className={cn('flex items-start gap-3 rounded-lg border py-2 pr-2 pl-4 shadow-md', estilo.classe)}
    >
      <Icone className="mt-2 size-5 shrink-0" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col py-1.5">
        <p className="text-[15px] leading-6 font-semibold">{mensagem.titulo}</p>
        {mensagem.texto && <p className="text-[15px] leading-6">{mensagem.texto}</p>}
      </div>
      {mensagem.desfazer && (
        <Button
          variant="ghost"
          className="h-10 shrink-0 text-current hover:bg-black/5 hover:text-current max-md:h-11"
          onClick={() => onDesfazer(mensagem.desfazer)}
        >
          <Undo2 aria-hidden="true" />
          Desfazer
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-lg"
        className="shrink-0 text-current hover:bg-black/10 hover:text-current max-md:size-11"
        onClick={onFechar}
        aria-label="Fechar mensagem"
      >
        <X className="size-5" aria-hidden="true" />
      </Button>
    </div>
  )
}

function DialogoConfirmacao({ confirmacao, nomeDe, onCancelar, onConfirmar }) {
  const c = confirmacao
  const aberto = Boolean(c)
  const semestre = c?.tipo === 'semestre'
  return (
    <Dialog open={aberto} onOpenChange={(v) => !v && onCancelar()}>
      <DialogContent showCloseButton={false} className="gap-5 sm:max-w-md" data-testid="dialogo-remocao">
        {c && (
          <>
            <DialogHeader className="gap-3 text-left">
              <span className="flex size-10 items-center justify-center rounded-full bg-warning-bg text-warning">
                <TriangleAlert className="size-5" aria-hidden="true" />
              </span>
              <DialogTitle className="text-xl leading-7 font-semibold">
                {semestre ? `Remover o semestre ${c.periodo}?` : `Outras disciplinas dependem de ${c.codigo}`}
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-6 text-muted-foreground">
                {semestre
                  ? `As ${c.disciplinas.length} disciplinas planejadas em ${c.periodo} saem do plano e voltam para a lista de disponíveis.`
                  : `Se você remover ${c.codigo} (${nomeDe(c.codigo)}) de ${c.periodo}, estas disciplinas planejadas ficam sem pré-requisito:`}
              </DialogDescription>
            </DialogHeader>

            {c.afetadas.length > 0 && (
              <div className="flex flex-col gap-2">
                {semestre && <p className="text-[15px] leading-6 font-medium">Estas disciplinas de outros semestres ficam sem pré-requisito:</p>}
                <ul className="flex flex-col gap-2" data-testid="lista-afetadas">
                  {c.afetadas.map((a) => (
                    <li
                      key={a.codigo}
                      data-codigo={a.codigo}
                      className="flex flex-col rounded-md border border-warning/40 bg-warning-bg px-3 py-2 text-warning"
                    >
                      <span className="flex items-center justify-between gap-2 text-[13px] leading-5">
                        <span className="font-mono font-medium">{a.codigo}</span>
                        <span className="tabular-nums">{a.periodo}</span>
                      </span>
                      <span className="text-[15px] leading-6 font-medium text-foreground">{nomeDe(a.codigo)}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[13px] leading-5 text-muted-foreground">
                  Elas continuam no plano, marcadas como inválidas, até você ajustar.
                </p>
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button variant="outline" className="h-10 max-md:h-11" onClick={onCancelar} autoFocus>
                Cancelar
              </Button>
              <Button variant="destructive" className="h-10 max-md:h-11" onClick={onConfirmar}>
                {semestre ? 'Remover semestre' : 'Remover mesmo assim'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
