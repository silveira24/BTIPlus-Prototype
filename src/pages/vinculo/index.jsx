// E3 Acesso e perfis (UC 02): verificação de vínculo encenada no primeiro acesso.
// O aluno envia o atestado de matrícula (qualquer arquivo serve) e acompanha as etapas.
// Caso de erro demonstrável: marcar "Simular atestado de outro curso" ou enviar um arquivo
// cujo nome contenha "outro-curso" faz a consulta ao SIGAA falhar.
import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CircleCheck, FileText, FileUp, LogOut, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EtapasEncenadas, useEtapasEncenadas } from '@/components/common'
import Marca, { GRADIENTE_IMD_HORIZONTAL } from '@/components/layout/Marca'
import { useAlunoAtivo, useStore } from '@/store'
import { cn } from '@/lib/utils'

const ETAPAS = [
  { id: 'leitura', rotulo: 'Lendo o atestado', descricao: 'Conferindo matrícula, curso e período letivo.' },
  { id: 'sigaa', rotulo: 'Consultando o SIGAA', descricao: 'Verificando se a matrícula está ativa.' },
  { id: 'confirmado', rotulo: 'Vínculo com o BTI confirmado' },
]

const ERRO_OUTRO_CURSO = 'O atestado é de outro curso (Engenharia Civil). O BTI+ é exclusivo para alunos do BTI.'

export default function VinculoPage() {
  const aluno = useAlunoAtivo()
  const confirmarVinculo = useStore((s) => s.confirmarVinculo)
  const sair = useStore((s) => s.sair)
  const navigate = useNavigate()
  const idArquivo = useId()
  const inputArquivo = useRef(null)
  const botaoPainel = useRef(null)
  const botaoTentar = useRef(null)

  const [arquivo, setArquivo] = useState(null)
  const [simularOutroCurso, setSimularOutroCurso] = useState(false)
  const { estados, fase, erro, iniciar, reiniciar } = useEtapasEncenadas(ETAPAS)

  // Ao concluir as etapas, o vínculo fica salvo; o foco vai para a próxima ação
  useEffect(() => {
    if (fase === 'concluido') {
      confirmarVinculo(aluno.id)
      botaoPainel.current?.focus()
    }
    if (fase === 'erro') botaoTentar.current?.focus()
  }, [fase]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!aluno) return null
  const primeiroNome = aluno.nome.split(' ')[0]
  const emAndamento = fase === 'executando'
  const mostrarEtapas = fase !== 'ocioso'

  function verificar(evento) {
    evento.preventDefault()
    if (!arquivo) return
    const outroCurso = simularOutroCurso || /outro-curso/i.test(arquivo.name)
    iniciar(outroCurso ? { falharEm: 'sigaa', erro: ERRO_OUTRO_CURSO } : {})
  }

  function tentarOutroArquivo() {
    reiniciar()
    setArquivo(null)
    setSimularOutroCurso(false)
    // O campo de arquivo volta a ser exibido no próximo render
    setTimeout(() => inputArquivo.current?.focus(), 0)
  }

  function sairDaSessao() {
    sair()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <div className={cn('h-1 shrink-0', GRADIENTE_IMD_HORIZONTAL)} />
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4 md:px-8">
        <Marca />
        <Button variant="ghost" className="h-10 text-muted-foreground" onClick={sairDaSessao}>
          <LogOut aria-hidden="true" />
          Sair
        </Button>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-8 md:py-12">
        <div className="flex w-full max-w-[560px] flex-col gap-6 rounded-lg border border-border bg-card p-6 md:p-8">
          <div className="flex flex-col gap-2">
            <p className="text-[13px] leading-5 font-medium text-imd-blue">Primeiro acesso · {primeiroNome}</p>
            <h1 className="text-[28px] leading-[34px] font-bold text-foreground">Verificação de vínculo</h1>
            <p className="text-[15px] leading-6 text-muted-foreground">
              O BTI+ é exclusivo para alunos do Bacharelado em Tecnologia da Informação. Envie seu atestado de matrícula
              (emitido no SIGAA, em PDF) para confirmarmos seu vínculo. Isso só é pedido uma vez.
            </p>
          </div>

          {fase === 'ocioso' && (
            <form className="flex flex-col gap-4" onSubmit={verificar}>
              <div className="flex flex-col gap-2">
                <span id={`${idArquivo}-rotulo`} className="text-[15px] leading-6 font-medium text-foreground">
                  Atestado de matrícula
                </span>
                <label
                  htmlFor={idArquivo}
                  className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line bg-background px-4 py-5 text-center transition-colors hover:border-imd-blue-dark hover:bg-imd-blue-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-imd-blue-dark has-[:focus-visible]:ring-offset-2"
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
                      <span id={`${idArquivo}-dica`} className="text-[13px] leading-5 text-muted-foreground">Qualquer PDF serve nesta demonstração.</span>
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

              <Button type="submit" size="lg" className="h-11 w-full text-[15px]" disabled={!arquivo}>
                Enviar atestado e verificar
              </Button>

              <label className="flex min-h-10 max-md:min-h-11 cursor-pointer items-center gap-2 self-start rounded-md text-[13px] leading-5 text-muted-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-imd-blue-dark has-[:focus-visible]:ring-offset-2">
                <input
                  type="checkbox"
                  className="size-4 accent-imd-blue"
                  checked={simularOutroCurso}
                  onChange={(e) => setSimularOutroCurso(e.target.checked)}
                />
                Demonstração: simular atestado de outro curso
              </label>
            </form>
          )}

          {mostrarEtapas && (
            <section className="flex flex-col gap-4" aria-labelledby="titulo-etapas">
              <div className="flex items-center gap-2 rounded-md bg-panel px-3 py-2 text-[13px] leading-5 text-muted-foreground">
                <FileText className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{arquivo?.name}</span>
              </div>
              <h2 id="titulo-etapas" className="sr-only">
                Etapas da verificação
              </h2>
              <EtapasEncenadas etapas={ETAPAS} estados={estados} erro={erro} rotulo="Etapas da verificação" />

              {emAndamento && <p className="text-[13px] leading-5 text-muted-foreground">Aguarde, isso leva poucos segundos.</p>}

              {fase === 'concluido' && (
                <div className="flex flex-col gap-4">
                  <div role="status" className="flex items-start gap-3 rounded-md border border-status-aprovada-border bg-status-aprovada-bg p-4">
                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-status-aprovada" aria-hidden="true" />
                    <div className="flex flex-col">
                      <p className="text-[15px] leading-6 font-semibold text-status-aprovada">Tudo certo, {primeiroNome}!</p>
                      <p className="text-[13px] leading-5 text-status-aprovada">
                        Seu vínculo com o BTI foi confirmado. Você já pode acompanhar seu progresso.
                      </p>
                    </div>
                  </div>
                  <Button ref={botaoPainel} size="lg" className="h-11 w-full text-[15px]" onClick={() => navigate('/', { replace: true })}>
                    Ir para o painel
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              )}

              {fase === 'erro' && (
                <div className="flex flex-col gap-3">
                  <p className="text-[13px] leading-5 text-muted-foreground">
                    Seu vínculo não foi confirmado. Confira se o atestado é do BTI e envie outro arquivo.
                  </p>
                  <Button ref={botaoTentar} variant="outline" size="lg" className="h-11 w-full text-[15px]" onClick={tentarOutroArquivo}>
                    <RotateCcw aria-hidden="true" />
                    Tentar com outro arquivo
                  </Button>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
