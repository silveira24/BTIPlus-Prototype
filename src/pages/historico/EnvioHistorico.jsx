// E4 (UC 04): envio do PDF do histórico, etapas encenadas, revisão das alterações e confirmação.
// Qualquer PDF serve: o conteúdo "extraído" vem de historicoExtraido() (ver sincronizacao.js).
// Caso de erro demonstrável: marcar "Demonstração: simular documento sem autenticação" ou enviar
// um arquivo cujo nome contenha "nao-autenticado" faz a leitura do código de autenticação falhar.
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarRange,
  CircleCheck,
  FileText,
  FileUp,
  LayoutDashboard,
  Network,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EtapasEncenadas, useEtapasEncenadas } from '@/components/common'
import { useStore } from '@/store'
import { formatarCH, formatarPercentual } from '@/lib/format'
import ResumoAlteracoes from './ResumoAlteracoes'
import { compararHistoricos, historicoExtraido } from './sincronizacao'

const ETAPAS = [
  { id: 'autenticacao', rotulo: 'Lendo o código de autenticação', descricao: 'Conferindo se o PDF foi emitido pelo SIGAA.' },
  { id: 'sigaa', rotulo: 'Consultando o SIGAA', descricao: 'Validando o documento pelo código de autenticação.' },
  { id: 'extracao', rotulo: 'Extraindo as disciplinas', descricao: 'Lendo componentes, períodos, médias e situações.' },
]

const ERRO_NAO_AUTENTICADO =
  'Não encontramos o código de autenticação do SIGAA neste documento. Emita o histórico pelo SIGAA (Ensino → Emitir Histórico) e envie o PDF original.'

const ARQUIVO_EXEMPLO = 'historico-exemplo-sigaa.pdf'

function Cartao({ children, ...props }) {
  return (
    <section className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6" {...props}>
      {children}
    </section>
  )
}

export default function EnvioHistorico({ aluno }) {
  const catalogo = useStore((s) => s.catalogo)
  const sincronizarHistorico = useStore((s) => s.sincronizarHistorico)
  const idArquivo = useId()
  const inputArquivo = useRef(null)
  const botaoTentar = useRef(null)
  const tituloResumo = useRef(null)
  const tituloSucesso = useRef(null)

  const [arquivo, setArquivo] = useState(null)
  const [nomeEnviado, setNomeEnviado] = useState(null)
  const [simularSemAutenticacao, setSimularSemAutenticacao] = useState(false)
  const [resultado, setResultado] = useState(null) // { historico, novas, mudancas, removidas, antes, depois, semMudancas }
  const [sincronizado, setSincronizado] = useState(false)
  const { estados, fase, erro, iniciar, reiniciar } = useEtapasEncenadas(ETAPAS)

  // Fim das etapas: "extrai" o histórico e congela a comparação com o que está salvo
  useEffect(() => {
    if (fase === 'concluido') {
      const historico = historicoExtraido(aluno)
      setResultado({ historico, ...compararHistoricos(aluno, historico, catalogo) })
    }
    if (fase === 'erro') botaoTentar.current?.focus()
  }, [fase]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (resultado && !sincronizado) tituloResumo.current?.focus()
    if (sincronizado) tituloSucesso.current?.focus()
  }, [resultado, sincronizado])

  function processar(nome) {
    setNomeEnviado(nome)
    const semAutenticacao = simularSemAutenticacao || /nao-autenticado/i.test(nome)
    iniciar(semAutenticacao ? { falharEm: 'autenticacao', erro: ERRO_NAO_AUTENTICADO } : {})
  }

  function enviar(evento) {
    evento.preventDefault()
    if (arquivo) processar(arquivo.name)
  }

  function recomecar() {
    reiniciar()
    setArquivo(null)
    setNomeEnviado(null)
    setResultado(null)
    setSincronizado(false)
    setSimularSemAutenticacao(false)
    setTimeout(() => inputArquivo.current?.focus(), 0)
  }

  function confirmar() {
    sincronizarHistorico(aluno.id, resultado.historico)
    setSincronizado(true)
  }

  // Sucesso
  if (sincronizado && resultado) {
    return (
      <Cartao aria-labelledby="titulo-sucesso" data-testid="sincronizacao-sucesso">
        <div role="status" className="flex items-start gap-3 rounded-md border border-status-aprovada-border bg-status-aprovada-bg p-4">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-status-aprovada" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <h2 id="titulo-sucesso" ref={tituloSucesso} tabIndex={-1} className="text-[15px] leading-6 font-semibold text-status-aprovada outline-none">
              Histórico sincronizado
            </h2>
            <p className="text-[13px] leading-5 text-status-aprovada tabular-nums">
              Seu progresso agora é de {formatarPercentual(resultado.depois.percentual)} ({formatarCH(resultado.depois.chTotal)} de{' '}
              {formatarCH(resultado.depois.chMinima)}). Painel, mapa e planejamento já usam o histórico novo.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button asChild size="lg" className="h-11 text-[15px]">
            <Link to="/">
              <LayoutDashboard aria-hidden="true" />
              Ver painel
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-11 text-[15px]">
            <Link to="/mapa">
              <Network aria-hidden="true" />
              Ver mapa
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-11 text-[15px]">
            <Link to="/planejamento">
              <CalendarRange aria-hidden="true" />
              Ver planejamento
            </Link>
          </Button>
        </div>
        <Button variant="link" className="h-10 self-start px-0 text-imd-blue-dark" onClick={recomecar}>
          Enviar outro histórico
        </Button>
      </Cartao>
    )
  }

  return (
    <Cartao aria-labelledby="titulo-envio" data-testid="envio-historico">
      <div className="flex flex-col gap-1">
        <h2 id="titulo-envio" className="text-xl leading-7 font-semibold text-foreground">
          Enviar histórico do SIGAA
        </h2>
        <p className="text-[15px] leading-6 text-muted-foreground">
          No SIGAA, acesse Ensino → Emitir Histórico e envie o PDF gerado. Conferimos a autenticidade e mostramos o que muda antes
          de salvar.
        </p>
      </div>

      {fase === 'ocioso' && (
        <form className="flex flex-col gap-4" onSubmit={enviar}>
          <div className="flex flex-col gap-2">
            <span id={`${idArquivo}-rotulo`} className="text-[15px] leading-6 font-medium text-foreground">
              Histórico acadêmico (PDF)
            </span>
            <label
              htmlFor={idArquivo}
              className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line bg-background px-4 py-5 text-center transition-colors hover:border-imd-blue-dark hover:bg-imd-blue-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-imd-blue-dark has-[:focus-visible]:ring-offset-2"
            >
              {arquivo ? (
                <>
                  <FileText className="size-6 text-imd-blue" aria-hidden="true" />
                  <span className="max-w-full truncate text-[15px] leading-6 font-medium text-foreground" data-testid="arquivo-escolhido">
                    {arquivo.name}
                  </span>
                  <span className="text-[13px] leading-5 text-imd-blue-dark underline underline-offset-2">Trocar arquivo</span>
                </>
              ) : (
                <>
                  <FileUp className="size-6 text-imd-blue" aria-hidden="true" />
                  <span className="text-[15px] leading-6 font-medium text-imd-blue-dark">Escolher arquivo PDF</span>
                  <span id={`${idArquivo}-dica`} className="text-[13px] leading-5 text-muted-foreground">
                    Qualquer PDF serve nesta demonstração.
                  </span>
                </>
              )}
              <input
                ref={inputArquivo}
                id={idArquivo}
                type="file"
                accept="application/pdf,.pdf"
                aria-labelledby={`${idArquivo}-rotulo`}
                aria-describedby={`${idArquivo}-dica`}
                className="sr-only"
                onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" size="lg" className="h-11 text-[15px] sm:flex-1" disabled={!arquivo}>
              <Upload aria-hidden="true" />
              Enviar e validar
            </Button>
            <Button type="button" variant="outline" size="lg" className="h-11 text-[15px] sm:flex-1" onClick={() => processar(ARQUIVO_EXEMPLO)}>
              <Sparkles aria-hidden="true" />
              Carregar histórico de exemplo
            </Button>
          </div>

          <label className="flex min-h-10 max-md:min-h-11 cursor-pointer items-center gap-2 self-start rounded-md text-[13px] leading-5 text-muted-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-imd-blue-dark has-[:focus-visible]:ring-offset-2">
            <input
              type="checkbox"
              className="size-4 accent-imd-blue"
              checked={simularSemAutenticacao}
              onChange={(e) => setSimularSemAutenticacao(e.target.checked)}
            />
            Demonstração: simular documento sem autenticação
          </label>
        </form>
      )}

      {fase !== 'ocioso' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 rounded-md bg-panel px-3 py-2 text-[13px] leading-5 text-muted-foreground">
            <FileText className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate" data-testid="arquivo-enviado">
              {nomeEnviado}
            </span>
          </div>
          <EtapasEncenadas etapas={ETAPAS} estados={estados} erro={erro} rotulo="Etapas da validação do histórico" />

          {fase === 'executando' && (
            // Carregamento no formato do resumo que vem a seguir (DESIGN.md §5: Skeleton, nunca spinner de tela cheia)
            <div className="flex flex-col gap-3 border-t border-border pt-6" data-testid="resumo-carregando">
              <p className="text-[13px] leading-5 text-muted-foreground">Aguarde, isso leva poucos segundos. Preparando o resumo das alterações…</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-hidden="true">
                <Skeleton className="h-20 bg-muted" />
                <Skeleton className="h-20 bg-muted" />
                <Skeleton className="h-20 bg-muted" />
              </div>
              <Skeleton className="h-4 w-2/3 bg-muted" aria-hidden="true" />
              <Skeleton className="h-4 w-1/2 bg-muted" aria-hidden="true" />
            </div>
          )}

          {fase === 'erro' && (
            <div className="flex flex-col gap-3">
              <p className="text-[13px] leading-5 text-muted-foreground">Nada foi alterado no seu histórico.</p>
              <Button ref={botaoTentar} variant="outline" size="lg" className="h-11 text-[15px] sm:self-start" onClick={recomecar}>
                <RotateCcw aria-hidden="true" />
                Tentar com outro arquivo
              </Button>
            </div>
          )}
        </div>
      )}

      {fase === 'concluido' && resultado && (
        <div className="flex flex-col gap-5 border-t border-border pt-6">
          <div className="flex flex-col gap-1">
            <h3 ref={tituloResumo} tabIndex={-1} className="text-base leading-6 font-semibold text-foreground outline-none">
              Revise as alterações
            </h3>
            <p className="text-[15px] leading-6 text-muted-foreground">
              Documento autenticado. Confira o que muda no seu histórico antes de salvar.
            </p>
          </div>
          <ResumoAlteracoes resultado={resultado} catalogo={catalogo} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" size="lg" className="h-11 text-[15px]" onClick={recomecar}>
              Cancelar
            </Button>
            <Button size="lg" className="h-11 text-[15px]" onClick={confirmar} disabled={!aluno.consentimentoLGPD}>
              <CircleCheck aria-hidden="true" />
              Confirmar sincronização
            </Button>
          </div>
        </div>
      )}
    </Cartao>
  )
}
