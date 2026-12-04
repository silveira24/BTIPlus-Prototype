// Painel lateral com o detalhe de uma disciplina (E5; reusado no mapa e no planejamento).
// Lê o aluno ativo e o catálogo da store; não precisa de outras props além do código.
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowLeftRight, History, KeyRound, Link2, Route, Unlock, X } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAlunoAtivo, useStore } from '@/store'
import { infoSituacao } from '@/lib/status'
import { formatarCH, formatarNivel, tituloCaixa } from '@/lib/format'
import { codigosDaExpressao, cumpreCodigo, descreverFaltantes, indiceEquivalenciaReversa, normalizarExpressao } from '@/lib/requisitos'
import {
  analisarRequisitos,
  codigoEquivalenteCursado,
  periodoPlanejado,
  situacaoDisciplina,
  ultimaTentativa,
} from '@/lib/progresso'
import { caminhosDaDisciplina, camposPesDaDisciplina } from '@/lib/caminhos'
import StatusBadge from './StatusBadge'
import PathChip from './PathChip'

const ROTULO_NATUREZA = { obrigatoria: 'Obrigatória', optativa: 'Optativa' }
const ROTULO_TENTATIVA = { aprovado: 'Aprovado', reprovado: 'Reprovado', andamento: 'Em andamento' }
const SITUACAO_TENTATIVA = { aprovado: 'aprovada', reprovado: 'reprovada', andamento: 'andamento' }

/**
 * Detalhe da disciplina em um Sheet lateral (DESIGN.md §5): código, nome, CH, tipo, nível,
 * situação, pré e co-requisitos (com a situação de cada um e o que falta), equivalências,
 * o que ela libera, tentativas do aluno e caminhos de foco.
 * Clicar numa disciplina relacionada navega dentro do painel (com botão "Voltar").
 *
 * @param {string|null} codigo disciplina a mostrar
 * @param {boolean} aberto
 * @param {(aberto: boolean) => void} onAbertoChange
 */
export default function DetalheDisciplina({ codigo, aberto, onAbertoChange }) {
  const [pilha, setPilha] = useState([])
  useEffect(() => {
    setPilha([])
  }, [codigo, aberto])

  const atual = pilha.length ? pilha[pilha.length - 1] : codigo

  return (
    <Sheet open={Boolean(aberto && codigo)} onOpenChange={onAbertoChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 bg-card p-0 sm:max-w-[480px]"
        data-testid="detalhe-disciplina"
      >
        {atual && (
          <Conteudo
            key={atual}
            codigo={atual}
            podeVoltar={pilha.length > 0}
            voltar={() => setPilha((p) => p.slice(0, -1))}
            abrir={(c) => c !== atual && setPilha((p) => [...p, c])}
            fechar={() => onAbertoChange?.(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function Conteudo({ codigo, podeVoltar, voltar, abrir, fechar }) {
  const aluno = useAlunoAtivo()
  const catalogo = useStore((s) => s.catalogo)
  const comps = catalogo.componentes
  const comp = comps[codigo]

  const dados = useMemo(() => {
    const matriz = catalogo.matrizes?.[aluno?.matrizId]
    const naMatriz = matriz?.componentes.find((c) => c.codigo === codigo)
    const situacao = situacaoDisciplina(codigo, aluno, catalogo)
    const equivalente = situacao === 'aprovada' ? codigoEquivalenteCursado(codigo, aluno, catalogo) : null
    const req = analisarRequisitos(codigo, aluno, catalogo)

    // Disciplinas da matriz do aluno que têm esta (ou um equivalente dela) como pré-requisito
    const cursando = new Set([codigo])
    const libera = (matriz?.componentes || [])
      .filter((m) => m.codigo !== codigo && comps[m.codigo] && !comps[m.codigo].arquivada)
      .filter((m) => codigosDaExpressao(comps[m.codigo].preRequisitos).some((x) => cumpreCodigo(x, cursando, comps)))
      .map((m) => m.codigo)

    // Tentativas: da própria disciplina e, se cumprida por equivalência, dos códigos cursados
    const viaEquivalencia = equivalente ? equivalente.split(' + ') : []
    const tentativas = (aluno?.historico || [])
      .filter((h) => h.codigo === codigo || viaEquivalencia.includes(h.codigo))
      .sort((a, b) => b.periodo.localeCompare(a.periodo))

    const eqDireta = normalizarExpressao(comp?.equivalencias)
    const codigosEqDireta = new Set(codigosDaExpressao(eqDireta))
    const eqReversa = (indiceEquivalenciaReversa(comps).get(codigo) || []).filter((c) => !codigosEqDireta.has(c))

    return {
      natureza: naMatriz?.natureza,
      nivel: naMatriz?.nivel,
      situacao,
      equivalente,
      req,
      libera,
      tentativas,
      eqDireta,
      eqReversa,
      caminhos: caminhosDaDisciplina(codigo, aluno, catalogo),
      outrosPes: camposPesDaDisciplina(codigo, catalogo).filter((c) => !(aluno?.certificados || []).includes(c.id)),
      ultima: ultimaTentativa(codigo, aluno),
      planejadaEm: periodoPlanejado(codigo, aluno),
    }
  }, [codigo, aluno, catalogo, comps, comp])

  const pre = normalizarExpressao(comp?.preRequisitos)
  const co = normalizarExpressao(comp?.coRequisitos)
  const tipo = dados.natureza ? ROTULO_NATUREZA[dados.natureza] : 'Fora da sua matriz'
  const metadados = [comp ? formatarCH(comp.ch) : null, formatarNivel(dados.nivel) || null, tipo].filter(Boolean)

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-3 border-b border-border px-6 pt-5 pb-5">
        <div className="flex items-center justify-between gap-2">
          {podeVoltar ? (
            <Button variant="ghost" size="sm" className="-ml-2 h-10 text-imd-blue-dark" onClick={voltar}>
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Button>
          ) : (
            <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>
          )}
          <Button variant="ghost" size="icon-lg" className="-mr-2" onClick={fechar} aria-label="Fechar detalhe">
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>
        {podeVoltar && <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>}
        <SheetTitle className="text-xl leading-7 font-semibold">{comp ? tituloCaixa(comp.nome) : codigo}</SheetTitle>
        <SheetDescription className="text-[13px] leading-5 text-muted-foreground tabular-nums">
          {metadados.join(' · ')}
        </SheetDescription>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge situacao={dados.situacao} porEquivalencia={dados.equivalente ?? undefined} />
          {dados.caminhos.map((c) => (
            <PathChip key={`${c.tipo}-${c.id}`} caminho={c.caminho} rotulo={c.rotulo} />
          ))}
        </div>
      </div>

      {/* Corpo */}
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
        <ResumoSituacao dados={dados} aluno={aluno} />

        <Secao icone={KeyRound} titulo="Pré-requisitos">
          {pre ? (
            <ArvoreRequisito expr={pre} aluno={aluno} catalogo={catalogo} abrir={abrir} raiz />
          ) : (
            <Vazio>Nenhum pré-requisito.</Vazio>
          )}
        </Secao>

        {co && (
          <Secao icone={Link2} titulo="Co-requisitos" descricao="Podem ser cursados antes ou no mesmo semestre.">
            <ArvoreRequisito expr={co} aluno={aluno} catalogo={catalogo} abrir={abrir} raiz />
            {!dados.req.coOk && dados.situacao !== 'aprovada' && (
              <p className="text-[13px] leading-5 font-medium text-status-reprovada" data-testid="falta-co">
                Co-requisito: {descreverFaltantes(dados.req.faltaCo).replace('Falta cursar', 'cursar')} antes ou junto
              </p>
            )}
          </Secao>
        )}

        <Secao icone={ArrowLeftRight} titulo="Equivalências" descricao="Cursar uma equivalente também cumpre esta disciplina.">
          {dados.eqDireta || dados.eqReversa.length ? (
            <div className="flex flex-col gap-2">
              {dados.eqDireta && <ArvoreRequisito expr={dados.eqDireta} aluno={aluno} catalogo={catalogo} abrir={abrir} raiz ou />}
              {dados.eqReversa.map((c) => (
                <LinhaCodigo key={c} codigo={c} aluno={aluno} catalogo={catalogo} abrir={abrir} />
              ))}
            </div>
          ) : (
            <Vazio>Nenhuma equivalência cadastrada.</Vazio>
          )}
        </Secao>

        <Secao icone={Unlock} titulo="Libera" descricao="Disciplinas da sua matriz que têm esta como pré-requisito.">
          {dados.libera.length ? (
            <div className="flex flex-col gap-2">
              {dados.libera.map((c) => (
                <LinhaCodigo key={c} codigo={c} aluno={aluno} catalogo={catalogo} abrir={abrir} />
              ))}
            </div>
          ) : (
            <Vazio>Não é pré-requisito de nenhuma disciplina da sua matriz.</Vazio>
          )}
        </Secao>

        <Secao icone={History} titulo="Suas tentativas">
          {dados.tentativas.length ? (
            <ul className="flex flex-col divide-y divide-border rounded-md border border-border" data-testid="tentativas">
              {dados.tentativas.map((t, i) => (
                <li key={`${t.codigo}-${t.periodo}-${i}`} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[15px] leading-6 font-medium tabular-nums">{t.periodo}</span>
                    {t.codigo !== codigo && (
                      <span className="text-[13px] leading-5 text-muted-foreground">
                        como <span className="font-mono">{t.codigo}</span> (equivalente)
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-3">
                    {t.media != null && (
                      <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">
                        Média {t.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}
                      </span>
                    )}
                    <StatusBadge situacao={SITUACAO_TENTATIVA[t.situacao]} rotulo={ROTULO_TENTATIVA[t.situacao]} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Vazio>Você ainda não cursou esta disciplina.</Vazio>
          )}
        </Secao>

        <Secao icone={Route} titulo="Caminho de foco">
          {dados.caminhos.length ? (
            <ul className="flex flex-col gap-2" data-testid="caminhos-disciplina">
              {dados.caminhos.map((c) => (
                <li key={`${c.tipo}-${c.id}`} className="flex flex-wrap items-center gap-2 text-[15px] leading-6">
                  <PathChip caminho={c.caminho} rotulo={c.rotulo} />
                  <span className="text-muted-foreground">
                    {c.tipo === 'enfase'
                      ? 'Obrigatória da sua ênfase'
                      : c.obrigatoria
                        ? 'Obrigatória do certificado'
                        : 'Conta para o certificado'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Vazio>Não conta para a ênfase nem para os certificados que você escolheu.</Vazio>
          )}
          {dados.outrosPes.length > 0 && (
            <p className="text-[13px] leading-5 text-muted-foreground">
              Também faz parte de: {dados.outrosPes.map((c) => c.nome).join(', ')}.
            </p>
          )}
        </Secao>
      </div>
    </div>
  )
}

// Caixa com a explicação da situação atual (cores da situação, ícone + texto)
function ResumoSituacao({ dados, aluno }) {
  const { situacao, equivalente, req, ultima, planejadaEm } = dados
  const info = infoSituacao(situacao)
  const Icone = equivalente ? ArrowLeftRight : info.icone
  let titulo = info.rotulo
  let texto = null

  if (situacao === 'aprovada') {
    titulo = equivalente ? `Cumprida por equivalência (${equivalente})` : 'Você já cumpriu esta disciplina'
    if (!equivalente && ultima) texto = `Aprovado em ${ultima.periodo}.`
  } else if (situacao === 'andamento') {
    titulo = 'Em andamento'
    texto = `Matriculado em ${ultima?.periodo}.`
  } else if (situacao === 'planejada') {
    titulo = `Planejada para ${planejadaEm}`
    if (!req.preOk) texto = descreverFaltantes(req.faltaPre) + ' antes.'
  } else if (situacao === 'reprovada') {
    titulo = `Reprovada em ${ultima?.periodo}`
    texto = 'Os pré-requisitos continuam cumpridos: você pode cursá-la de novo.'
  } else if (situacao === 'liberada') {
    titulo = 'Liberada para cursar'
    texto = 'Você já cumpriu os pré-requisitos.'
  } else if (situacao === 'bloqueada') {
    titulo = descreverFaltantes(req.faltaPre)
    const alternativas = req.faltaPre.slice(1, 3).map((g) => g.join(' e '))
    const cursando = (req.faltaPre[0] || []).filter((c) => ultimaTentativa(c, aluno)?.situacao === 'andamento')
    if (cursando.length && cursando.length === req.faltaPre[0].length)
      texto = `Você está cursando ${cursando.join(' e ')}: sendo aprovado, esta disciplina fica liberada.`
    else if (alternativas.length) texto = `Ou então: ${alternativas.join('; ')}.`
  }

  return (
    <div
      data-testid="resumo-situacao"
      data-situacao={situacao}
      className={cn('flex items-start gap-3 rounded-lg border px-4 py-3', info.cartao)}
    >
      <Icone className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="flex min-w-0 flex-col">
        <p className="text-[15px] leading-6 font-semibold">{titulo}</p>
        {texto && <p className="text-[13px] leading-5 opacity-95">{texto}</p>}
      </div>
    </div>
  )
}

function Secao({ icone: Icone, titulo, descricao, children }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-col">
        <h3 className="flex items-center gap-2 text-base leading-6 font-semibold">
          <Icone className="size-4 text-imd-blue-mid" aria-hidden="true" />
          {titulo}
        </h3>
        {descricao && <p className="text-[13px] leading-5 text-muted-foreground">{descricao}</p>}
      </div>
      {children}
    </section>
  )
}

function Vazio({ children }) {
  return <p className="text-[13px] leading-5 text-muted-foreground">{children}</p>
}

// Expressão E/OU: a raiz `E` vira lista simples (todas são necessárias); grupos aninhados ganham moldura
function ArvoreRequisito({ expr, aluno, catalogo, abrir, raiz = false, ou = false }) {
  if (typeof expr === 'string') return <LinhaCodigo codigo={expr} aluno={aluno} catalogo={catalogo} abrir={abrir} />
  const filhos = expr.args.map((a, i) => (
    <ArvoreRequisito key={i} expr={a} aluno={aluno} catalogo={catalogo} abrir={abrir} />
  ))
  if (raiz && expr.op === 'E' && !ou)
    return (
      <div className="flex flex-col gap-2">
        <span className="text-[13px] leading-5 text-muted-foreground">É preciso cumprir todos os itens abaixo.</span>
        {filhos}
      </div>
    )
  if (raiz && ou && expr.op === 'OU') return <div className="flex flex-col gap-2">{filhos}</div>
  return (
    <div className="flex flex-col gap-2 rounded-md border border-dashed border-line/60 bg-background p-2">
      <span className="px-1 text-[13px] leading-5 font-medium text-muted-foreground">
        {expr.op === 'E' ? 'Todas estas:' : 'Basta uma destas:'}
      </span>
      {filhos}
    </div>
  )
}

// Linha clicável com uma disciplina relacionada e a situação dela para o aluno
function LinhaCodigo({ codigo, aluno, catalogo, abrir }) {
  const comp = catalogo.componentes[codigo]
  if (!comp) {
    const aprovado = aluno?.historico?.some((h) => h.codigo === codigo && h.situacao === 'aprovado')
    return (
      <div className="flex min-h-11 items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>
          <span className="truncate text-[13px] leading-5 text-muted-foreground">Fora do catálogo do BTI</span>
        </span>
        {aprovado && <StatusBadge situacao="aprovada" />}
      </div>
    )
  }
  const situacao = situacaoDisciplina(codigo, aluno, catalogo)
  const eq = situacao === 'aprovada' ? codigoEquivalenteCursado(codigo, aluno, catalogo) : null
  return (
    <button
      type="button"
      onClick={() => abrir(codigo)}
      data-codigo={codigo}
      data-situacao={situacao}
      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2 text-left transition-colors hover:border-imd-blue-dark focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      <span className="flex min-w-0 flex-col">
        <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>
        <span className="truncate text-[15px] leading-6 font-medium">{tituloCaixa(comp.nome)}</span>
      </span>
      <StatusBadge situacao={situacao} porEquivalencia={eq ?? undefined} rotulo={eq ? 'Equivalência' : undefined} />
    </button>
  )
}
