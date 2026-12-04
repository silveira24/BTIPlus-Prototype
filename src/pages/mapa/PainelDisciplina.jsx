// Painel de informação da disciplina selecionada no mapa (lateral no desktop, Sheet no celular).
import { useMemo } from 'react'
import { ArrowRight, CalendarCheck, Clock, Lock } from 'lucide-react'
import { StatusBadge } from '@/components/common'
import { cn } from '@/lib/utils'
import { formatarCH, formatarNivel, tituloCaixa } from '@/lib/format'
import { codigoEquivalenteCursado, situacaoDisciplina } from '@/lib/progresso'
import { normalizarExpressao } from '@/lib/requisitos'
import { analisarFaltantes } from './faltantes'

function juntarCodigos(codigos) {
  if (codigos.length <= 1) return codigos.join('')
  return `${codigos.slice(0, -1).join(', ')} e ${codigos[codigos.length - 1]}`
}

// Remove códigos que não existem no catálogo (versões antigas). Conta quantos saíram.
function filtrarCatalogo(expr, componentes) {
  let removidos = 0
  function rec(e) {
    if (e == null) return null
    if (typeof e === 'string') {
      if (componentes[e]) return e
      removidos++
      return null
    }
    const args = e.args.map(rec).filter((a) => a != null)
    if (args.length === 0) return null
    if (args.length === 1) return args[0]
    return { op: e.op, args }
  }
  return { expr: rec(normalizarExpressao(expr)), removidos }
}

function LinhaDisciplina({ codigo, aluno, catalogo, noGrafo, aoSelecionar, testid, extra }) {
  const c = catalogo.componentes[codigo]
  const situacao = situacaoDisciplina(codigo, aluno, catalogo)
  const equivalente = situacao === 'aprovada' ? codigoEquivalenteCursado(codigo, aluno, catalogo) : null
  const clicavel = noGrafo.has(codigo)
  const Raiz = clicavel ? 'button' : 'div'
  return (
    <Raiz
      type={clicavel ? 'button' : undefined}
      onClick={clicavel ? () => aoSelecionar(codigo) : undefined}
      data-testid={testid}
      data-codigo={codigo}
      data-situacao={situacao}
      title={`${codigo} ${c ? tituloCaixa(c.nome) : ''}${clicavel ? ' (ver no mapa)' : ''}`}
      className={cn(
        'flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left',
        clicavel &&
          'cursor-pointer hover:bg-imd-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark',
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>
        <span className="truncate text-[14px] leading-5">{c ? tituloCaixa(c.nome) : 'Componente antigo'}</span>
        {extra}
      </span>
      <StatusBadge situacao={situacao} porEquivalencia={equivalente || undefined} />
    </Raiz>
  )
}

function Expressao({ expr, ...props }) {
  if (expr == null) return null
  if (typeof expr === 'string') return <LinhaDisciplina codigo={expr} testid="requisito-item" {...props} />
  if (expr.op === 'E') {
    return (
      <div className="flex flex-col gap-0.5">
        {expr.args.map((a, i) => (
          <Expressao key={i} expr={a} {...props} />
        ))}
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-0.5 rounded-md border border-dashed border-border p-1.5">
      <p className="px-2 text-[13px] leading-5 font-medium text-muted-foreground">Basta uma destas:</p>
      {expr.args.map((a, i) => (
        <div key={i} className={cn(i > 0 && 'border-t border-border pt-0.5')}>
          <Expressao expr={a} {...props} />
        </div>
      ))}
    </div>
  )
}

function Secao({ titulo, children, testid }) {
  return (
    <section data-testid={testid} className="flex flex-col gap-2">
      <h3 className="text-[15px] leading-6 font-semibold text-foreground">{titulo}</h3>
      {children}
    </section>
  )
}

export default function PainelDisciplina({ codigo, aluno, catalogo, grafo, aoSelecionar }) {
  const comp = catalogo.componentes[codigo]
  const disc = grafo.disciplinas.get(codigo)
  const situacao = situacaoDisciplina(codigo, aluno, catalogo)
  const equivalente = situacao === 'aprovada' ? codigoEquivalenteCursado(codigo, aluno, catalogo) : null
  const analise = useMemo(() => analisarFaltantes(codigo, aluno, catalogo), [codigo, aluno, catalogo])
  const pre = useMemo(() => filtrarCatalogo(comp?.preRequisitos, catalogo.componentes), [comp, catalogo])
  const co = useMemo(() => filtrarCatalogo(comp?.coRequisitos, catalogo.componentes), [comp, catalogo])
  const noGrafo = grafo.disciplinas
  const libera = [...(grafo.libera.get(codigo) || [])].sort(
    (a, b) => (noGrafo.get(a)?.nivel ?? 0) - (noGrafo.get(b)?.nivel ?? 0) || a.localeCompare(b),
  )
  const props = { aluno, catalogo, noGrafo, aoSelecionar }
  const precisaCursar = situacao !== 'aprovada' && situacao !== 'andamento'
  const mostrarFalta = precisaCursar && !analise.preOk
  const diretos = analise.faltaPre[0] || []
  const cadeiaExtra = analise.cadeia.filter((x) => !diretos.includes(x.codigo))

  if (!comp) return null

  return (
    <div data-testid="painel-disciplina" data-codigo={codigo} className="flex flex-col gap-5">
      <header className="flex flex-col gap-1.5">
        <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>
        <h2 className="text-xl leading-7 font-semibold text-foreground">{tituloCaixa(comp.nome)}</h2>
        <p className="text-[13px] leading-5 text-muted-foreground tabular-nums">
          {[formatarCH(comp.ch), disc ? formatarNivel(disc.nivel) : null, 'Obrigatória'].filter(Boolean).join(' · ')}
        </p>
        <StatusBadge
          situacao={situacao}
          porEquivalencia={equivalente || undefined}
          rotulo={equivalente ? `Aprovada por equivalência (${equivalente})` : undefined}
        />
      </header>

      {mostrarFalta && (
        <section
          data-testid="o-que-falta"
          aria-live="polite"
          className="flex flex-col gap-3 rounded-lg border border-status-bloqueada-border bg-status-bloqueada-bg p-3"
        >
          <div className="flex items-start gap-2">
            <Lock className="mt-0.5 size-4 shrink-0 text-status-bloqueada" aria-hidden="true" />
            <div className="flex flex-col">
              <h3 className="text-[15px] leading-6 font-semibold text-foreground">O que falta para cursar</h3>
              <p data-testid="falta-mensagem" className="text-[14px] leading-5 text-foreground">
                {analise.mensagem}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-0.5 rounded-md bg-card p-1">
            {diretos.map((c) => (
              <LinhaDisciplina key={c} codigo={c} testid="falta-item" {...props} />
            ))}
          </div>

          {analise.faltaPre.length > 1 && (
            <p className="text-[13px] leading-5 text-muted-foreground">
              Também serve: {analise.faltaPre.slice(1, 4).map(juntarCodigos).join('; ou ')}.
            </p>
          )}

          {cadeiaExtra.length > 0 && (
            <div data-testid="falta-cadeia" className="flex flex-col gap-1">
              <p className="text-[13px] leading-5 font-medium text-foreground">
                E, antes delas, também falta{cadeiaExtra.length > 1 ? 'm' : ''}:
              </p>
              <div className="flex flex-col gap-0.5 rounded-md bg-card p-1">
                {cadeiaExtra.map((x) => (
                  <LinhaDisciplina
                    key={x.codigo}
                    codigo={x.codigo}
                    testid="cadeia-item"
                    extra={
                      x.mensagem ? <span className="text-[12px] leading-4 text-muted-foreground">{x.mensagem}</span> : null
                    }
                    {...props}
                  />
                ))}
              </div>
            </div>
          )}

          {analise.proximoSemestre.length > 0 && (
            <p data-testid="proximo-semestre" className="flex items-start gap-2 text-[14px] leading-5 text-foreground">
              <CalendarCheck className="mt-0.5 size-4 shrink-0 text-status-liberada" aria-hidden="true" />
              <span>
                Já pode cursar no próximo semestre: <strong className="font-semibold">{juntarCodigos(analise.proximoSemestre)}</strong>.
              </span>
            </p>
          )}
          {analise.emAndamento.length > 0 && (
            <p data-testid="falta-andamento" className="flex items-start gap-2 text-[14px] leading-5 text-foreground">
              <Clock className="mt-0.5 size-4 shrink-0 text-imd-blue" aria-hidden="true" />
              <span>
                Em andamento neste semestre: <strong className="font-semibold">{juntarCodigos(analise.emAndamento)}</strong>. Ao ser
                aprovado, o caminho avança.
              </span>
            </p>
          )}
        </section>
      )}

      {precisaCursar && analise.preOk && (
        <p className="rounded-lg border border-status-liberada-border bg-status-liberada-bg p-3 text-[14px] leading-5 text-status-liberada">
          Pré-requisitos cumpridos: pode cursar no próximo semestre.
        </p>
      )}

      <Secao titulo="Pré-requisitos" testid="secao-pre">
        {pre.expr ? (
          <Expressao expr={pre.expr} {...props} />
        ) : (
          <p className="text-[14px] leading-5 text-muted-foreground">Nenhum pré-requisito.</p>
        )}
        {pre.removidos > 0 && (
          <p className="text-[13px] leading-5 text-muted-foreground">
            Versões antigas fora do catálogo também valem ({pre.removidos}).
          </p>
        )}
      </Secao>

      {co.expr && (
        <Secao titulo="Co-requisitos" testid="secao-co">
          <p className="text-[13px] leading-5 text-muted-foreground">Podem ser cursados no mesmo semestre.</p>
          <Expressao expr={co.expr} {...props} />
          {!analise.coOk && precisaCursar && (
            <p className="text-[13px] leading-5 text-foreground">{analise.faltaCo.length ? `Co-requisito pendente: ${juntarCodigos(analise.faltaCo[0])}.` : ''}</p>
          )}
        </Secao>
      )}

      <Secao titulo="Libera" testid="secao-libera">
        {libera.length ? (
          <div className="flex flex-col gap-0.5">
            {libera.map((c) => (
              <LinhaDisciplina key={c} codigo={c} testid="libera-item" {...props} />
            ))}
          </div>
        ) : (
          <p className="flex items-center gap-1.5 text-[14px] leading-5 text-muted-foreground">
            <ArrowRight className="size-4" aria-hidden="true" />
            Nenhuma obrigatória da matriz depende dela.
          </p>
        )}
      </Secao>
    </div>
  )
}
