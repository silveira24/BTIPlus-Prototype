// Painel de progresso (E5 · UC 05): tela principal do aluno.
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, CalendarRange, Clock, FileUp, Network } from 'lucide-react'
import { CourseCard, DetalheDisciplina, EmptyState, PageHeader, PathChip } from '@/components/common'
import { Button } from '@/components/ui/button'
import { useAlunoAtivo, useStore } from '@/store'
import { formatarCH, nomeMatriz } from '@/lib/format'
import { PERIODO_ATUAL } from '@/lib/progresso'
import { ORDEM_SITUACOES } from '@/lib/status'
import { useDadosPainel } from './useDadosPainel'
import AvisoHistorico from './AvisoHistorico'
import { CargaHoraria, Indicadores } from './Indicadores'
import FiltrosMatriz from './FiltrosMatriz'
import GradeMatriz from './GradeMatriz'
import ListaOptativas from './ListaOptativas'

export default function PainelPage() {
  const aluno = useAlunoAtivo()
  const catalogo = useStore((s) => s.catalogo)
  const dados = useDadosPainel(aluno, catalogo)

  const [tipo, setTipo] = useState('todas')
  const [situacoes, setSituacoes] = useState([])
  const [soCaminho, setSoCaminho] = useState(false)
  const [detalhe, setDetalhe] = useState(null)
  const [detalheAberto, setDetalheAberto] = useState(false)

  const abrir = useCallback((codigo) => {
    setDetalhe(codigo)
    setDetalheAberto(true)
  }, [])

  const passa = useCallback(
    (d) => (situacoes.length === 0 || situacoes.includes(d.situacao)) && (!soCaminho || Boolean(d.caminho)),
    [situacoes, soCaminho],
  )

  const contagens = useMemo(() => {
    const c = Object.fromEntries(ORDEM_SITUACOES.map((s) => [s, 0]))
    if (!dados) return c
    const escopo = [
      ...(tipo !== 'optativa' ? dados.obrigatorias : []),
      ...(tipo !== 'obrigatoria' ? [...dados.optativas, ...dados.eletivas] : []),
    ]
    for (const d of escopo) if (!soCaminho || d.caminho) c[d.situacao] += 1
    return c
  }, [dados, tipo, soCaminho])

  if (!aluno || !dados) return null
  const primeiroNome = aluno.nome.split(' ')[0]
  const semHistorico = !aluno.historico?.length

  const cabecalho = (
    <PageHeader
      titulo={`Olá, ${primeiroNome}`}
      descricao={
        <span className="flex flex-col gap-2">
          <span data-testid="matriz-aluno">
            {nomeMatriz(aluno.matrizId)} · Matrícula <span className="tabular-nums">{aluno.matricula}</span>
            {aluno.ingresso && <> · ingresso em {aluno.ingresso}</>}
          </span>
          {(aluno.matrizId !== 'geral' || aluno.certificados?.length > 0) && (
            <span className="flex flex-wrap gap-2">
              {aluno.matrizId !== 'geral' && <PathChip caminho={aluno.matrizId} rotulo={`Ênfase ${aluno.matrizId === 'es' ? 'Desenvolvimento de Software' : 'Computação'}`} />}
              {dados.certificados.map((c) => (
                <PathChip key={c.id} caminho="pes" rotulo={`PES · ${c.nome}`} />
              ))}
            </span>
          )}
        </span>
      }
      acoes={
        !semHistorico && (
          <>
            <Button asChild variant="outline" className="h-10">
              <Link to="/mapa">
                <Network aria-hidden="true" />
                Mapa de pré-requisitos
              </Link>
            </Button>
            <Button asChild className="h-10">
              <Link to="/planejamento">
                <CalendarRange aria-hidden="true" />
                Planejar semestres
              </Link>
            </Button>
          </>
        )
      }
    />
  )

  if (semHistorico) {
    return (
      <>
        {cabecalho}
        <EmptyState
          icone={FileUp}
          titulo="Envie seu histórico para ver seu progresso"
          descricao="Com o histórico do SIGAA, o BTI+ calcula quanto do curso você já cumpriu, o que está liberado para cursar e o que falta para a sua ênfase e os certificados do PES."
          acao={
            <Button asChild className="h-10">
              <Link to="/historico">
                <FileUp aria-hidden="true" />
                Enviar histórico
              </Link>
            </Button>
          }
          className="py-16"
        />
      </>
    )
  }

  const temCaminho = aluno.matrizId !== 'geral' || dados.certificados.length > 0
  const { progresso, emAndamento } = dados
  const filtroAtivo = situacoes.length > 0 || soCaminho

  return (
    <>
      {cabecalho}
      <AvisoHistorico aluno={aluno} />
      <Indicadores progresso={progresso} />
      <CargaHoraria progresso={progresso} enfase={dados.enfase} certificados={dados.certificados} matrizId={aluno.matrizId} />

      {emAndamento.length > 0 && (
        <section aria-labelledby="titulo-andamento" className="flex flex-col gap-4" data-testid="em-andamento">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="titulo-andamento" className="flex items-center gap-2 text-xl leading-7 font-semibold">
              <Clock className="size-5 text-imd-blue" aria-hidden="true" />
              Em andamento em {PERIODO_ATUAL}
            </h2>
            <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">
              {emAndamento.length} disciplina{emAndamento.length > 1 ? 's' : ''} · {formatarCH(progresso.chEmAndamento)}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {emAndamento.map((d) => (
              <CourseCard
                key={d.codigo}
                codigo={d.codigo}
                nome={d.nome}
                ch={d.ch}
                nivel={d.nivel}
                tipo={d.natureza}
                situacao={d.situacao}
                caminho={d.caminho}
                selecionado={detalheAberto && detalhe === d.codigo}
                onClick={() => abrir(d.codigo)}
              />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="titulo-matriz" className="flex flex-col gap-5" data-testid="secao-matriz">
        <div className="flex flex-col gap-1">
          <h2 id="titulo-matriz" className="text-xl leading-7 font-semibold">
            Sua matriz curricular
          </h2>
          <p className="text-[15px] leading-6 text-muted-foreground">
            {nomeMatriz(aluno.matrizId)}. Toque em uma disciplina para ver pré-requisitos, equivalências e o que ela libera.
          </p>
        </div>

        <FiltrosMatriz
          tipo={tipo}
          onTipo={setTipo}
          situacoes={situacoes}
          onSituacoes={setSituacoes}
          contagens={contagens}
          soCaminho={soCaminho}
          onSoCaminho={setSoCaminho}
          temCaminho={temCaminho}
        />

        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] leading-5 text-muted-foreground" data-testid="legenda-matriz">
          {aluno.matrizId !== 'geral' && <LegendaCaminho caminho={aluno.matrizId} rotulo="Obrigatória da ênfase" />}
          {dados.certificados.length > 0 && <LegendaCaminho caminho="pes" rotulo="Conta para certificado do PES" />}
          <span className="inline-flex items-center gap-1.5">
            <ArrowLeftRight className="size-3.5 text-status-aprovada" aria-hidden="true" />
            Cumprida por equivalência
          </span>
        </p>

        {tipo !== 'optativa' && (
          <GradeMatriz porNivel={dados.porNivel} passa={passa} selecionado={detalheAberto ? detalhe : null} onAbrir={abrir} />
        )}

        {tipo !== 'obrigatoria' && (
          <ListaOptativas
            optativas={dados.optativas}
            eletivas={dados.eletivas}
            passa={passa}
            filtroAtivo={filtroAtivo}
            selecionado={detalheAberto ? detalhe : null}
            onAbrir={abrir}
          />
        )}
      </section>

      <DetalheDisciplina codigo={detalhe} aberto={detalheAberto} onAbertoChange={setDetalheAberto} />
    </>
  )
}

const COR_MARCADOR = { es: 'bg-path-es', cc: 'bg-path-cc-marker', pes: 'bg-path-pes' }

function LegendaCaminho({ caminho, rotulo }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-4 w-[3px] rounded-full ${COR_MARCADOR[caminho]}`} aria-hidden="true" />
      {rotulo}
    </span>
  )
}
