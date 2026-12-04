// Totais do plano (E8): CH planejada, acumulada, restante e previsão de conclusão.
// Compacto de propósito: o quadro de semestres é o principal da tela.
import { CircleAlert, Flag, Info } from 'lucide-react'
import { ProgressBar } from '@/components/common'
import { cn } from '@/lib/utils'
import { formatarCH } from '@/lib/format'
import { PERIODO_ATUAL } from '@/lib/progresso'

export default function ResumoPlano({ projecao, numSemestres, numDisciplinas, invalidos, onAbrir }) {
  const { projetado, atual } = projecao
  const faltam = projecao.obrigatoriasFaltando
  const segAndamento = Math.max(0, projecao.chComAndamento - atual.chTotal)
  const segPlanejada = Math.max(0, projecao.chAcumulada - projecao.chComAndamento)

  return (
    <section aria-label="Totais do plano" className="overflow-hidden rounded-lg border border-border bg-card max-lg:order-1" data-testid="resumo-plano">
      <div className="flex flex-col gap-4 p-4 md:px-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
          <Metrica
            rotulo="Planejado"
            valor={formatarCH(projecao.chPlanejada)}
            contexto={`${numDisciplinas} disciplina${numDisciplinas === 1 ? '' : 's'} em ${numSemestres} semestre${numSemestres === 1 ? '' : 's'}`}
            testid="ch-planejada"
          />
          <Metrica
            rotulo="CH acumulada"
            valor={formatarCH(projecao.chAcumulada)}
            contexto={`de ${formatarCH(projetado.chMinima)} · integralizada + planejada`}
            testid="ch-acumulada"
          />
          <Metrica
            rotulo={`Restante para ${formatarCH(projetado.chMinima)}`}
            valor={formatarCH(projecao.chRestante)}
            contexto={projecao.optativaFalta ? `inclui ${formatarCH(projecao.optativaFalta)} de optativas` : 'mínimo de optativas coberto'}
            testid="ch-restante"
          />
          <Metrica
            rotulo="Obrigatórias restantes"
            valor={formatarCH(projecao.chObrigatoriaRestante)}
            contexto={faltam.length ? `${faltam.length} não planejada${faltam.length === 1 ? '' : 's'}` : 'todas no plano'}
            testid="obrigatorias-restantes"
          />
        </dl>
        <ProgressBar
          max={projetado.chMinima}
          rotulo="Integralização prevista"
          textoValor={`${Math.round((projecao.chAcumulada / (projetado.chMinima || 1)) * 100)}%`}
          segmentos={[
            { valor: atual.chTotal, rotulo: 'Integralizada' },
            { valor: segAndamento, rotulo: `Em andamento (${PERIODO_ATUAL})` },
            { valor: segPlanejada, rotulo: 'Planejada' },
          ]}
          formatarSegmento={formatarCH}
        />
      </div>

      <Conclusao projecao={projecao} invalidos={invalidos} onAbrir={onAbrir} />
    </section>
  )
}

function Metrica({ rotulo, valor, contexto, testid }) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-[13px] leading-5 text-muted-foreground">{rotulo}</dt>
      <dd className="text-2xl leading-8 font-bold tabular-nums" data-testid={testid}>
        {valor}
      </dd>
      <dd className="text-[13px] leading-5 text-muted-foreground tabular-nums">{contexto}</dd>
    </div>
  )
}

function Conclusao({ projecao, invalidos, onAbrir }) {
  const faltam = projecao.obrigatoriasFaltando
  const nota =
    projecao.complementarFalta > 0
      ? `Faltam ${formatarCH(projecao.complementarFalta)} de atividades complementares, que não entram no plano de disciplinas.`
      : null

  if (projecao.conclui && invalidos.length === 0) {
    return (
      <div
        data-testid="conclusao-plano"
        data-conclui="true"
        className="flex items-start gap-3 border-t border-status-aprovada-border bg-status-aprovada-bg px-4 py-3 text-status-aprovada md:px-5"
      >
        <Flag className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="flex flex-col">
          <p className="text-base leading-6 font-semibold">Plano conclui o curso em {projecao.periodoConclusao}</p>
          <p className="text-[13px] leading-5">
            Todas as obrigatórias e o mínimo de optativas estão cobertos (contando as disciplinas em andamento em {PERIODO_ATUAL}).
            {nota && ` ${nota}`}
          </p>
        </div>
      </div>
    )
  }

  const partes = []
  if (faltam.length) partes.push(`Faltam ${faltam.length} obrigatória${faltam.length === 1 ? '' : 's'} não planejada${faltam.length === 1 ? '' : 's'}`)
  if (projecao.optativaFalta) partes.push(`${partes.length ? 'faltam' : 'Faltam'} ${formatarCH(projecao.optativaFalta)} de optativas`)
  const n = invalidos.length
  const titulo = partes.length
    ? partes.join(' e ')
    : `Corrija ${n} disciplina${n === 1 ? '' : 's'} inválida${n === 1 ? '' : 's'} para concluir em ${projecao.periodoConclusao}`

  return (
    <div
      data-testid="conclusao-plano"
      data-conclui="false"
      className={cn(
        'flex items-start gap-3 border-t px-4 py-3 md:px-5',
        partes.length ? 'border-imd-blue/30 bg-imd-blue-50 text-imd-blue' : 'border-warning/40 bg-warning-bg text-warning',
      )}
    >
      {partes.length ? <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-base leading-6 font-semibold">{titulo}</p>
        {faltam.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[13px] leading-5">
            <span>Ainda fora do plano:</span>
            {faltam.slice(0, 12).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onAbrir(c)}
                className="group inline-flex items-center rounded-full focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none max-md:min-h-11"
              >
                <span className="rounded-full border border-imd-blue/30 bg-card px-2 font-mono text-[13px] leading-6 font-medium group-hover:border-imd-blue-dark">
                  {c}
                </span>
              </button>
            ))}
            {faltam.length > 12 && <span>e mais {faltam.length - 12}</span>}
          </div>
        )}
        {partes.length > 0 && n > 0 && (
          <p className="text-[13px] leading-5 font-medium text-status-reprovada">
            {n} disciplina{n === 1 ? '' : 's'} do plano não cumpre{n === 1 ? '' : 'm'} os requisitos.
          </p>
        )}
        {nota && <p className="text-[13px] leading-5">{nota}</p>}
      </div>
    </div>
  )
}
