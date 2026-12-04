import { Link } from 'react-router-dom'
import { BookOpenCheck, ChevronRight, GraduationCap, Layers, Sparkles } from 'lucide-react'
import { PathChip, ProgressBar, StatCard } from '@/components/common'
import { formatarCH, formatarNumero } from '@/lib/format'

/** Linha de indicadores (StatCard): conclusão, obrigatórias, optativas e atividades complementares. */
export function Indicadores({ progresso }) {
  const { percentual, chTotal, chMinima, obrigatoria, optativa, complementar } = progresso
  const faltamObrig = obrigatoria.faltando.length
  const pendenteCompl = Math.max(0, complementar.minima - complementar.cumprida)
  const faltaOpt = Math.max(0, optativa.minima - optativa.cumprida)

  return (
    <section aria-label="Indicadores de progresso" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div data-testid="indicador-conclusao" className="contents">
        <StatCard
          rotulo="Conclusão do curso"
          icone={GraduationCap}
          valor={`${percentual}%`}
          progresso={percentual}
          contexto={`${formatarNumero(chTotal)} de ${formatarCH(chMinima)}`}
          className="border-imd-blue/25"
        />
      </div>
      <div data-testid="indicador-obrigatorias" className="contents">
        <StatCard
          rotulo="Obrigatórias"
          icone={BookOpenCheck}
          valor={formatarCH(obrigatoria.cumprida)}
          contexto={
            faltamObrig
              ? `de ${formatarCH(obrigatoria.total)} · faltam ${faltamObrig} disciplina${faltamObrig > 1 ? 's' : ''}`
              : `de ${formatarCH(obrigatoria.total)} · todas cumpridas`
          }
        />
      </div>
      <div data-testid="indicador-optativas" className="contents">
        <StatCard
          rotulo="Optativas"
          icone={Layers}
          valor={formatarCH(optativa.cumprida)}
          contexto={
            <>
              de {formatarCH(optativa.minima)} mínimas · {faltaOpt ? `faltam ${formatarCH(faltaOpt)}` : 'mínimo atingido'}
              {optativa.eletivas > 0 && <span className="block">inclui {formatarCH(optativa.eletivas)} em eletivas</span>}
            </>
          }
        />
      </div>
      <div data-testid="indicador-complementares" className="contents">
        <StatCard
          rotulo="Atividades complementares"
          icone={Sparkles}
          valor={formatarCH(complementar.cumprida)}
          contexto={`de ${formatarCH(complementar.minima)} exigidas`}
        >
          <dl className="mt-1 grid grid-cols-2 gap-2 border-t border-border pt-3 text-[13px] leading-5">
            <div>
              <dt className="text-muted-foreground">Concluídas</dt>
              <dd className="font-semibold tabular-nums text-status-aprovada" data-testid="complementar-concluida">
                {formatarCH(complementar.cumprida)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Pendentes</dt>
              <dd
                className={pendenteCompl ? 'font-semibold tabular-nums text-warning' : 'font-semibold tabular-nums text-status-aprovada'}
                data-testid="complementar-pendente"
              >
                {formatarCH(pendenteCompl)}
              </dd>
            </div>
          </dl>
        </StatCard>
      </div>
    </section>
  )
}

/** Barra de carga horária por tipo (segmentada) + resumo do caminho de foco. */
export function CargaHoraria({ progresso, enfase, certificados, matrizId }) {
  const { chTotal, chMinima, obrigatoria, optativa, complementar, chEmAndamento } = progresso
  const segmentos = [
    { valor: obrigatoria.cumprida, rotulo: 'Obrigatórias' },
    { valor: Math.min(optativa.cumprida, optativa.minima), rotulo: 'Optativas' },
    { valor: Math.min(complementar.cumprida, complementar.minima), rotulo: 'Complementares' },
  ]
  const temCaminho = enfase || certificados.length > 0

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section
        aria-labelledby="titulo-ch"
        className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 lg:col-span-2"
        data-testid="carga-horaria"
      >
        <div className="flex flex-col gap-1">
          <h2 id="titulo-ch" className="text-xl leading-7 font-semibold">
            Carga horária por tipo
          </h2>
          <p className="text-[13px] leading-5 text-muted-foreground">
            O que já conta para as {formatarCH(chMinima)} mínimas do curso. Optativas e complementares contam até o mínimo exigido.
          </p>
        </div>
        <ProgressBar
          max={chMinima}
          rotulo="Cumprido"
          textoValor={`${formatarNumero(chTotal)} de ${formatarCH(chMinima)}`}
          segmentos={segmentos}
          formatarSegmento={formatarCH}
        />
        <dl className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-[13px] leading-5 sm:grid-cols-3">
          <Linha rotulo="Obrigatórias" valor={obrigatoria.cumprida} meta={obrigatoria.total} />
          <Linha rotulo="Optativas" valor={optativa.cumprida} meta={optativa.minima} />
          <Linha rotulo="Complementares" valor={complementar.cumprida} meta={complementar.minima} />
        </dl>
        {chEmAndamento > 0 && (
          <p className="text-[13px] leading-5 text-muted-foreground">
            Mais <span className="font-semibold text-foreground tabular-nums">{formatarCH(chEmAndamento)}</span> em andamento neste
            semestre, que passam a contar quando você for aprovado.
          </p>
        )}
      </section>

      <section aria-labelledby="titulo-foco" className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6" data-testid="resumo-caminho">
        <div className="flex items-center justify-between gap-2">
          <h2 id="titulo-foco" className="text-xl leading-7 font-semibold">
            Caminho de foco
          </h2>
          <Link
            to="/caminho"
            className="inline-flex h-10 max-md:h-11 items-center gap-0.5 rounded-md px-2 text-[13px] leading-5 font-medium text-imd-blue-dark hover:underline focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:outline-none"
          >
            {temCaminho ? 'Alterar' : 'Escolher'}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {!temCaminho && (
          <p className="text-[15px] leading-6 text-muted-foreground">
            Você está na matriz geral e ainda não escolheu certificados do PES. Escolha um caminho para destacar as disciplinas que contam para ele.
          </p>
        )}
        {enfase && (
          <div className="flex flex-col gap-2">
            <PathChip caminho={matrizId} rotulo={`Ênfase ${matrizId === 'es' ? 'Desenvolvimento de Software' : 'Computação'}`} />
            <ProgressBar
              valor={enfase.cumpridas}
              max={enfase.total}
              rotulo="Obrigatórias da ênfase"
              textoValor={`${enfase.cumpridas} de ${enfase.total}`}
            />
          </div>
        )}
        {certificados.map((c) => (
          <div key={c.id} className="flex flex-col gap-2">
            <PathChip caminho="pes" rotulo={c.nome} />
            <ProgressBar
              valor={c.chCumprida}
              max={c.chMinima}
              rotulo={c.concluido ? 'Requisitos cumpridos' : c.obrigatoriasFaltando.length ? `Faltam ${c.obrigatoriasFaltando.length} obrigatória${c.obrigatoriasFaltando.length > 1 ? 's' : ''}` : `Faltam ${formatarCH(Math.max(0, c.chMinima - c.chCumprida))}`}
              textoValor={`${formatarNumero(c.chCumprida)} de ${formatarCH(c.chMinima)}`}
            />
          </div>
        ))}
        {temCaminho && (
          <p className="mt-auto text-[13px] leading-5 text-muted-foreground">
            As disciplinas que contam para o seu caminho têm um marcador colorido à esquerda na matriz abaixo.
          </p>
        )}
      </section>
    </div>
  )
}

function Linha({ rotulo, valor, meta }) {
  const falta = Math.max(0, meta - valor)
  return (
    <div className="flex flex-col">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className="tabular-nums">
        <span className="font-semibold text-foreground">{formatarCH(valor)}</span>
        <span className="text-muted-foreground"> de {formatarCH(meta)}</span>
        <span className="block text-muted-foreground">{falta ? `faltam ${formatarCH(falta)}` : 'concluído'}</span>
      </dd>
    </div>
  )
}
