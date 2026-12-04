// Caminho de foco (E7 · UC 07, UC 08): ênfase, certificados do PES e comparação lado a lado.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CircleCheck, Columns3, Minus, Plus, X } from 'lucide-react'
import { AvisoSemHistorico, DetalheDisciplina, PageHeader } from '@/components/common'
import { Button } from '@/components/ui/button'
import { useAlunoAtivo, useStore } from '@/store'
import { formatarCH } from '@/lib/format'
import { progressoCaminho } from '@/lib/progresso'
import { ENFASES, chaveCaminho } from '@/lib/caminhos'
import CartaoCaminho from './CartaoCaminho'
import ComparacaoCaminhos from './ComparacaoCaminhos'
import TrocaEnfaseDialog from './TrocaEnfaseDialog'

export default function CaminhoPage() {
  const aluno = useAlunoAtivo()
  const catalogo = useStore((s) => s.catalogo)
  const definirEnfase = useStore((s) => s.definirEnfase)
  const alternarCertificado = useStore((s) => s.alternarCertificado)

  const [detalhe, setDetalhe] = useState(null)
  const [detalheAberto, setDetalheAberto] = useState(false)
  const [destinoEnfase, setDestinoEnfase] = useState(null)
  const [marcados, setMarcados] = useState([]) // [{tipo, id}] na ordem em que foram marcados
  const [comparacaoAberta, setComparacaoAberta] = useState(false)
  const [aviso, setAviso] = useState('')
  const refComparacao = useRef(null)

  const abrir = useCallback((codigo) => {
    setDetalhe(codigo)
    setDetalheAberto(true)
  }, [])

  const enfases = useMemo(
    () =>
      aluno
        ? ENFASES.map((e) => ({
            ...e,
            matriz: catalogo.matrizes[e.id],
            progresso: progressoCaminho(aluno, { tipo: 'enfase', id: e.id }, catalogo),
          }))
        : [],
    [aluno, catalogo],
  )

  const certificados = useMemo(() => {
    if (!aluno) return []
    const seguidos = aluno.certificados || []
    return (catalogo.pes || [])
      .map((campo) => ({
        campo,
        seguido: seguidos.includes(campo.id),
        progresso: progressoCaminho(aluno, { tipo: 'pes', id: campo.id }, catalogo),
      }))
      .sort(
        (a, b) =>
          Number(b.seguido) - Number(a.seguido) ||
          b.progresso.percentual - a.progresso.percentual ||
          a.campo.nome.localeCompare(b.campo.nome, 'pt-BR'),
      )
  }, [aluno, catalogo])

  const marcado = (caminho) => marcados.some((m) => chaveCaminho(m) === chaveCaminho(caminho))
  const alternarMarcado = (caminho) =>
    setMarcados((lista) =>
      marcado(caminho) ? lista.filter((m) => chaveCaminho(m) !== chaveCaminho(caminho)) : [...lista, caminho],
    )

  // Menos de duas opções: não há o que comparar
  useEffect(() => {
    if (marcados.length < 2) setComparacaoAberta(false)
  }, [marcados.length])

  useEffect(() => {
    if (comparacaoAberta) refComparacao.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [comparacaoAberta])

  if (!aluno) return null

  const nomeEnfaseAtual = ENFASES.find((e) => e.id === aluno.matrizId)?.nome

  const confirmarEnfase = (matrizId) => {
    definirEnfase(aluno.id, matrizId)
    setDestinoEnfase(null)
    setAviso(`Ênfase alterada para ${ENFASES.find((e) => e.id === matrizId)?.nome}. O painel e o planejamento já usam a nova matriz.`)
  }

  const seguir = (pesId) => {
    const campo = catalogo.pes.find((p) => p.id === pesId)
    const seguia = (aluno.certificados || []).includes(pesId)
    alternarCertificado(aluno.id, pesId)
    setAviso(seguia ? `Você deixou de seguir ${campo?.nome}.` : `Você passou a seguir o certificado de ${campo?.nome}.`)
  }

  const escolherDaComparacao = (caminho) => {
    if (caminho.tipo === 'enfase') setDestinoEnfase(caminho.id)
    else seguir(caminho.id)
  }

  return (
    <>
      <PageHeader
        titulo="Caminho de foco"
        descricao="Escolha sua ênfase e os certificados do PES que quer seguir. Marque duas ou mais opções para compará-las lado a lado."
      />

      {!aluno.historico?.length && (
        <AvisoSemHistorico mensagem="Você ainda não enviou o histórico: o progresso de cada caminho aparece depois do envio." />
      )}

      <div aria-live="polite" className="empty:hidden" data-testid="aviso-caminho">
        {aviso && (
          <div className="flex items-start justify-between gap-3 rounded-lg border border-status-aprovada-border/40 bg-status-aprovada-bg px-4 py-3 text-status-aprovada">
            <p className="flex items-start gap-2 text-[15px] leading-6 font-medium">
              <CircleCheck className="mt-1 size-4 shrink-0" aria-hidden="true" />
              {aviso}
            </p>
            <Button variant="ghost" size="icon-lg" className="-my-2 -mr-2 shrink-0 hover:bg-status-aprovada/10" aria-label="Fechar aviso" onClick={() => setAviso('')}>
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>

      {comparacaoAberta && marcados.length >= 2 && (
        <div ref={refComparacao} className="scroll-mt-24">
          <ComparacaoCaminhos
            caminhos={marcados}
            aluno={aluno}
            catalogo={catalogo}
            onAbrir={abrir}
            onEscolher={escolherDaComparacao}
            onRemover={alternarMarcado}
            onFechar={() => setComparacaoAberta(false)}
          />
        </div>
      )}

      <section aria-labelledby="titulo-enfase" className="flex flex-col gap-4" data-testid="secao-enfase">
        <div className="flex flex-col gap-1">
          <h2 id="titulo-enfase" className="text-xl leading-7 font-semibold">
            Ênfase
          </h2>
          <p className="text-[15px] leading-6 text-muted-foreground">
            A ênfase define a sua matriz curricular. Você segue{' '}
            <strong className="font-semibold text-foreground">{nomeEnfaseAtual}</strong>.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {enfases.map((e) => {
            const selecionado = aluno.matrizId === e.id
            const caminho = { tipo: 'enfase', id: e.id }
            return (
              <CartaoCaminho
                key={e.id}
                testId={`enfase-${e.id}`}
                nome={e.id === 'geral' ? 'Formação geral' : `Ênfase em ${e.nome}`}
                cor={e.caminho}
                chip={e.id === 'geral' ? 'Matriz geral' : e.nome}
                metadados={`Obrigatórias ${formatarCH(e.matriz?.chObrigatoria ?? 0)} · Optativas mín. ${formatarCH(e.matriz?.chOptativaMinima ?? 0)}`}
                progresso={e.progresso}
                selecionado={selecionado}
                seloSelecionado="Sua ênfase"
                comparando={marcado(caminho)}
                onComparar={() => alternarMarcado(caminho)}
                catalogo={catalogo}
                onAbrir={abrir}
                acao={
                  !selecionado && (
                    <Button variant="outline" className="h-10" onClick={() => setDestinoEnfase(e.id)}>
                      Escolher esta ênfase
                    </Button>
                  )
                }
              />
            )
          })}
        </div>
      </section>

      <section aria-labelledby="titulo-pes" className="flex flex-col gap-4" data-testid="secao-pes">
        <div className="flex flex-col gap-1">
          <h2 id="titulo-pes" className="text-xl leading-7 font-semibold">
            Certificados do PES
          </h2>
          <p className="text-[15px] leading-6 text-muted-foreground">
            Campos do saber do Programa de Estudos Secundários. Você pode seguir mais de um; cada certificado exige uma carga
            horária mínima em disciplinas da sua estrutura.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {certificados.map(({ campo, seguido, progresso }) => {
            const caminho = { tipo: 'pes', id: campo.id }
            return (
              <CartaoCaminho
                key={campo.id}
                testId={`pes-${campo.id}`}
                nome={campo.nome}
                cor="pes"
                chip="Certificado do PES"
                metadados={`CH mínima ${formatarCH(campo.chMinima)} · ${campo.componentes.length} disciplinas na estrutura`}
                progresso={progresso}
                selecionado={seguido}
                seloSelecionado="Seguindo"
                comparando={marcado(caminho)}
                onComparar={() => alternarMarcado(caminho)}
                catalogo={catalogo}
                onAbrir={abrir}
                acao={
                  <Button variant={seguido ? 'ghost' : 'outline'} className="h-10" onClick={() => seguir(campo.id)}>
                    {seguido ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
                    {seguido ? 'Deixar de seguir' : 'Seguir este certificado'}
                  </Button>
                }
              />
            )
          })}
        </div>
      </section>

      {marcados.length > 0 && !comparacaoAberta && (
        <div className="sticky bottom-4 z-30 flex justify-center" data-testid="barra-comparacao">
          <div className="flex w-full max-w-[640px] flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-md">
            <p className="text-[15px] leading-6">
              <strong className="font-semibold tabular-nums">{marcados.length}</strong>{' '}
              {marcados.length > 1 ? 'opções marcadas' : 'opção marcada'}
              {marcados.length < 2 && <span className="text-muted-foreground"> · marque mais uma para comparar</span>}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" className="h-10" onClick={() => setMarcados([])}>
                <X aria-hidden="true" />
                Limpar
              </Button>
              <Button className="h-10" disabled={marcados.length < 2} onClick={() => setComparacaoAberta(true)}>
                <Columns3 aria-hidden="true" />
                Comparar
              </Button>
            </div>
          </div>
        </div>
      )}

      <TrocaEnfaseDialog
        aluno={aluno}
        catalogo={catalogo}
        destino={destinoEnfase}
        onCancelar={() => setDestinoEnfase(null)}
        onConfirmar={confirmarEnfase}
      />
      <DetalheDisciplina codigo={detalhe} aberto={detalheAberto} onAbertoChange={setDetalheAberto} />
    </>
  )
}
