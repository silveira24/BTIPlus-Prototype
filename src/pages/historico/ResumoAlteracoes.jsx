// E4 (UC 04): resumo do que muda com o histórico enviado, para revisar antes de confirmar.
import { ArrowRight, FilePlus2, FileMinus2, RefreshCw } from 'lucide-react'
import { StatusBadge } from '@/components/common'
import { formatarCH, formatarPercentual, tituloCaixa } from '@/lib/format'
import { SITUACAO_HISTORICO, formatarMedia } from './sincronizacao'

/** Comparação "antes → depois" de um indicador. */
export function AntesDepois({ rotulo, antes, depois, contexto, testid }) {
  const mudou = antes !== depois
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border bg-card p-4" data-testid={testid}>
      <span className="text-[13px] leading-5 text-muted-foreground">{rotulo}</span>
      <span className="flex flex-wrap items-center gap-2 tabular-nums">
        <span className="text-xl leading-7 font-semibold text-muted-foreground" data-testid={testid && `${testid}-antes`}>
          {antes}
        </span>
        <ArrowRight className="size-4 text-line" aria-hidden="true" />
                <span className="sr-only">para</span>
        <span
          className={mudou ? 'text-[28px] leading-[34px] font-bold text-imd-blue' : 'text-[28px] leading-[34px] font-bold text-foreground'}
          data-testid={testid && `${testid}-depois`}
        >
          {depois}
        </span>
      </span>
      {contexto && <span className="text-[13px] leading-5 text-muted-foreground">{contexto}</span>}
    </div>
  )
}

function NomeDisciplina({ codigo, catalogo, periodo }) {
  const comp = catalogo.componentes[codigo]
  return (
    <div className="flex min-w-0 flex-col">
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{codigo}</span>
        <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">
          {periodo}
          {comp?.ch ? ` · ${formatarCH(comp.ch)}` : ''}
        </span>
      </span>
      <span className="text-[15px] leading-6 font-medium text-foreground">{comp ? tituloCaixa(comp.nome) : codigo}</span>
    </div>
  )
}

function Grupo({ icone: Icone, titulo, quantidade, testid, children }) {
  return (
    <section className="flex flex-col gap-2" data-testid={testid}>
      <h4 className="flex items-center gap-2 text-[15px] leading-6 font-semibold text-foreground">
        <Icone className="size-4 text-imd-blue-mid" aria-hidden="true" />
        {titulo}
        <span className="rounded-full bg-muted px-2 text-[13px] leading-5 font-medium text-muted-foreground tabular-nums">{quantidade}</span>
      </h4>
      <ul className="flex flex-col divide-y divide-border rounded-md border border-border">{children}</ul>
    </section>
  )
}

export default function ResumoAlteracoes({ resultado, catalogo }) {
  const { novas, mudancas, removidas, antes, depois, semMudancas } = resultado

  return (
    <div className="flex flex-col gap-5" data-testid="resumo-alteracoes">
      <div className="grid gap-3 sm:grid-cols-2">
        <AntesDepois
          rotulo="Conclusão do curso"
          antes={formatarPercentual(antes.percentual)}
          depois={formatarPercentual(depois.percentual)}
          testid="percentual"
        />
        <AntesDepois
          rotulo="Carga horária integralizada"
          antes={formatarCH(antes.chTotal)}
          depois={formatarCH(depois.chTotal)}
          contexto={`de ${formatarCH(depois.chMinima)} exigidas`}
          testid="ch-integralizada"
        />
      </div>

      {semMudancas && (
        <p className="rounded-md bg-imd-blue-50 px-4 py-3 text-[15px] leading-6 text-imd-blue">
          O histórico enviado é igual ao que já está salvo. Ao confirmar, só a data da sincronização é atualizada.
        </p>
      )}

      {mudancas.length > 0 && (
        <Grupo icone={RefreshCw} titulo="Mudanças de situação" quantidade={mudancas.length} testid="mudancas">
          {mudancas.map((m) => (
            <li key={`${m.periodo}-${m.codigo}`} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <NomeDisciplina codigo={m.codigo} periodo={m.periodo} catalogo={catalogo} />
              <span className="flex shrink-0 flex-wrap items-center gap-2" data-testid="mudanca-situacao">
                <StatusBadge situacao={SITUACAO_HISTORICO[m.de]} />
                <ArrowRight className="size-4 text-line" aria-hidden="true" />
                <span className="sr-only">para</span>
                <StatusBadge situacao={SITUACAO_HISTORICO[m.para]} />
                {m.media != null && (
                  <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">média {formatarMedia(m.media)}</span>
                )}
              </span>
            </li>
          ))}
        </Grupo>
      )}

      {novas.length > 0 && (
        <Grupo icone={FilePlus2} titulo="Disciplinas novas no histórico" quantidade={novas.length} testid="novas">
          {novas.map((h) => (
            <li key={`${h.periodo}-${h.codigo}`} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <NomeDisciplina codigo={h.codigo} periodo={h.periodo} catalogo={catalogo} />
              <span className="flex shrink-0 items-center gap-2">
                <StatusBadge situacao={SITUACAO_HISTORICO[h.situacao]} />
                <span className="text-[13px] sm:w-[72px] sm:text-right leading-5 text-muted-foreground tabular-nums">
                  {h.media != null ? `média ${formatarMedia(h.media)}` : ''}
                </span>
              </span>
            </li>
          ))}
        </Grupo>
      )}

      {removidas.length > 0 && (
        <Grupo icone={FileMinus2} titulo="Fora do novo histórico" quantidade={removidas.length} testid="removidas">
          {removidas.map((h) => (
            <li key={`${h.periodo}-${h.codigo}`} className="px-4 py-3">
              <NomeDisciplina codigo={h.codigo} periodo={h.periodo} catalogo={catalogo} />
            </li>
          ))}
        </Grupo>
      )}
    </div>
  )
}
