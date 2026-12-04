// E4: histórico atual por período (mais recente primeiro). Tabela no desktop, cartões no celular.
import { StatusBadge } from '@/components/common'
import { formatarCH, tituloCaixa } from '@/lib/format'
import { SITUACAO_HISTORICO, agruparPorPeriodo, formatarMedia } from './sincronizacao'

function chPeriodo(linhas, catalogo) {
  return linhas.reduce((s, h) => s + (Number(catalogo.componentes[h.codigo]?.ch) || 0), 0)
}

function rotuloQuantidade(n) {
  return n === 1 ? '1 disciplina' : `${n} disciplinas`
}

export default function TabelaHistorico({ historico, catalogo }) {
  const grupos = agruparPorPeriodo(historico)

  return (
    <div data-testid="tabela-historico">
      {/* Desktop e tablet: uma tabela com o período como cabeçalho de grupo */}
      <div className="hidden overflow-x-auto rounded-lg border border-border bg-card md:block">
        <table className="w-full text-[15px] leading-6">
          <caption className="sr-only">Histórico acadêmico por período</caption>
          <thead>
            <tr className="border-b border-border text-left text-[13px] leading-5 text-muted-foreground">
              <th scope="col" className="w-28 px-4 py-2.5 font-medium">Código</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Disciplina</th>
              <th scope="col" className="w-20 px-4 py-2.5 text-right font-medium">CH</th>
              <th scope="col" className="w-40 px-4 py-2.5 font-medium">Situação</th>
              <th scope="col" className="w-20 px-4 py-2.5 text-right font-medium">Média</th>
            </tr>
          </thead>
          {grupos.map(({ periodo, linhas }) => (
            <tbody key={periodo} data-periodo={periodo}>
              <tr className="border-b border-border bg-panel">
                <th scope="colgroup" colSpan={5} className="px-4 py-2 text-left">
                  <span className="text-[15px] leading-6 font-semibold text-foreground">{periodo}</span>
                  <span className="ml-2 text-[13px] leading-5 font-normal text-muted-foreground tabular-nums">
                    {rotuloQuantidade(linhas.length)} · {formatarCH(chPeriodo(linhas, catalogo))}
                  </span>
                </th>
              </tr>
              {linhas.map((h) => {
                const comp = catalogo.componentes[h.codigo]
                return (
                  <tr key={`${h.periodo}-${h.codigo}`} className="border-b border-border last:border-0" data-codigo={h.codigo}>
                    <td className="px-4 py-2.5 font-mono text-[13px] leading-5 font-medium text-muted-foreground">{h.codigo}</td>
                    <td className="px-4 py-2.5 text-foreground">{comp ? tituloCaixa(comp.nome) : h.codigo}</td>
                    <td className="px-4 py-2.5 text-right text-[13px] text-muted-foreground tabular-nums">{comp ? formatarCH(comp.ch) : '—'}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge situacao={SITUACAO_HISTORICO[h.situacao]} />
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-foreground">{formatarMedia(h.media)}</td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      </div>

      {/* Celular: cartões agrupados por período */}
      <div className="flex flex-col gap-6 md:hidden">
        {grupos.map(({ periodo, linhas }) => (
          <section key={periodo} className="flex flex-col gap-2" aria-label={`Período ${periodo}`}>
            <h3 className="flex items-baseline gap-2">
              <span className="text-base leading-6 font-semibold text-foreground">{periodo}</span>
              <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">
                {rotuloQuantidade(linhas.length)} · {formatarCH(chPeriodo(linhas, catalogo))}
              </span>
            </h3>
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
              {linhas.map((h) => {
                const comp = catalogo.componentes[h.codigo]
                return (
                  <li key={`${h.periodo}-${h.codigo}`} className="flex flex-col gap-1 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[13px] leading-5 font-medium text-muted-foreground">{h.codigo}</span>
                      <StatusBadge situacao={SITUACAO_HISTORICO[h.situacao]} />
                    </div>
                    <span className="text-[15px] leading-6 font-medium text-foreground">{comp ? tituloCaixa(comp.nome) : h.codigo}</span>
                    <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">
                      {comp ? formatarCH(comp.ch) : '—'}
                      {h.media != null && ` · média ${formatarMedia(h.media)}`}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
