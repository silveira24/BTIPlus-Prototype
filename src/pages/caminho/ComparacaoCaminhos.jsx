// Comparação lado a lado de ênfases e certificados do PES (UC 08).
import { useMemo } from 'react'
import { Check, Columns3, X } from 'lucide-react'
import { PathChip, ProgressBar } from '@/components/common'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatarCH } from '@/lib/format'
import { comoCumpre } from '@/lib/requisitos'
import { aprovadasDoAluno, progressoCaminho } from '@/lib/progresso'
import { compararCaminhos, nomeDoCaminho } from '@/lib/caminhos'
import ListaDisciplinas from './ListaDisciplinas'

/**
 * @param {{tipo:'enfase'|'pes', id:string}[]} caminhos opções marcadas (2 ou mais)
 * @param {(caminho) => void} onEscolher escolher a ênfase (abre o aviso) ou seguir o certificado
 * @param {(caminho) => void} onRemover tira a opção da comparação
 */
export default function ComparacaoCaminhos({ caminhos, aluno, catalogo, onAbrir, onEscolher, onRemover, onFechar }) {
  const colunas = useMemo(() => {
    const aprovadas = aprovadasDoAluno(aluno)
    return compararCaminhos(caminhos, catalogo).map((c) => {
      const progresso = progressoCaminho(aluno, c.caminho, catalogo)
      const cumpridas = new Set(c.disciplinas.filter((cod) => comoCumpre(cod, aprovadas, catalogo.componentes)))
      return { ...c, progresso, cumpridas, emComumSet: new Set(c.emComum), nome: nomeDoCaminho(c.caminho, catalogo) }
    })
  }, [caminhos, aluno, catalogo])

  const totalEmComum = new Set(colunas.flatMap((c) => c.emComum)).size

  const linhas = [
    { rotulo: 'CH mínima', valor: (c) => formatarCH(c.progresso.chMinima) },
    { rotulo: 'CH já cumprida', valor: (c) => formatarCH(Math.min(c.progresso.chCumprida, c.progresso.chMinima)) },
    {
      rotulo: 'CH que falta',
      valor: (c) => <strong className="font-semibold">{formatarCH(Math.max(0, c.progresso.chMinima - c.progresso.chCumprida))}</strong>,
    },
    {
      rotulo: 'Concluído',
      valor: (c) => <ProgressBar valor={c.progresso.percentual} textoValor={`${c.progresso.percentual}%`} className="max-w-[240px]" />,
    },
    {
      rotulo: 'Obrigatórias que faltam',
      valor: (c) => (
        <ListaDisciplinas
          codigos={c.progresso.obrigatoriasFaltando}
          catalogo={catalogo}
          onAbrir={onAbrir}
          destacar={c.emComumSet}
          limite={6}
          vazio="Nenhuma."
        />
      ),
      lista: true,
    },
    {
      rotulo: 'Disciplinas em comum',
      descricao: 'Contam para mais de uma das opções comparadas',
      valor: (c) => (
        <ListaDisciplinas
          codigos={c.emComum}
          catalogo={catalogo}
          onAbrir={onAbrir}
          destacar={c.emComumSet}
          cumpridas={c.cumpridas}
          limite={Infinity}
          vazio="Nenhuma em comum."
          testId={`comum-${c.chave}`}
        />
      ),
      lista: true,
      testId: 'linha-em-comum',
    },
    {
      rotulo: 'Disciplinas exclusivas',
      descricao: 'Só esta opção exige ou aceita',
      valor: (c) => (
        <ListaDisciplinas
          codigos={c.exclusivas}
          catalogo={catalogo}
          onAbrir={onAbrir}
          cumpridas={c.cumpridas}
          limite={6}
          vazio="Nenhuma exclusiva."
          testId={`exclusivas-${c.chave}`}
        />
      ),
      lista: true,
    },
  ]

  return (
    <section
      aria-labelledby="titulo-comparacao"
      className="flex scroll-mt-24 flex-col gap-4 rounded-lg border border-border bg-card p-4 shadow-md sm:p-6"
      data-testid="comparacao"
      id="comparacao"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="titulo-comparacao" className="flex items-center gap-2 text-xl leading-7 font-semibold">
            <Columns3 className="size-5 text-imd-blue" aria-hidden="true" />
            Comparação lado a lado
          </h2>
          <p className="text-[15px] leading-6 text-muted-foreground" data-testid="resumo-comparacao">
            {colunas.length} opções ·{' '}
            {totalEmComum
              ? `${totalEmComum} disciplina${totalEmComum > 1 ? 's' : ''} em comum, destacada${totalEmComum > 1 ? 's' : ''} em azul`
              : 'nenhuma disciplina em comum'}
          </p>
        </div>
        <Button variant="outline" className="h-10" onClick={onFechar}>
          <X aria-hidden="true" />
          Fechar comparação
        </Button>
      </div>

      <div className="-mx-4 overflow-x-auto sm:mx-0" data-testid="rolagem-comparacao">
        <table className="w-full min-w-max border-separate border-spacing-0 text-[15px] leading-6">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 w-[112px] min-w-[112px] border-b border-border bg-card px-4 py-3 text-left align-bottom sm:w-[176px] sm:min-w-[176px]">
                <span className="sr-only">Critério</span>
              </th>
              {colunas.map((c) => (
                <th
                  key={c.chave}
                  scope="col"
                  data-coluna={c.chave}
                  className="w-[264px] min-w-[240px] max-w-[300px] border-b border-l border-border px-4 py-3 text-left align-top font-normal"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <ChipOpcao caminho={c.caminho} />
                      <span className="text-base leading-6 font-semibold whitespace-normal">{c.nome}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-lg"
                      className="-mr-2 -mt-1 shrink-0"
                      aria-label={`Tirar ${c.nome} da comparação`}
                      onClick={() => onRemover(c.caminho)}
                    >
                      <X className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map((linha) => (
              <tr key={linha.rotulo} data-testid={linha.testId}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-b border-border bg-card px-4 py-3 text-left align-top text-[13px] leading-5 font-semibold"
                >
                  {linha.rotulo}
                  {linha.descricao && <span className="mt-0.5 block font-normal text-muted-foreground">{linha.descricao}</span>}
                </th>
                {colunas.map((c) => (
                  <td
                    key={c.chave}
                    className={cn(
                      'max-w-[300px] border-b border-l border-border px-4 py-3 align-top tabular-nums',
                      linha.lista && 'px-2',
                    )}
                  >
                    {linha.valor(c)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="sticky left-0 z-10 bg-card px-4 py-3 text-left">
                <span className="sr-only">Escolher</span>
              </th>
              {colunas.map((c) => (
                <td key={c.chave} className="border-l border-border px-4 py-3 align-top">
                  <BotaoEscolher caminho={c.caminho} nome={c.nome} aluno={aluno} onEscolher={onEscolher} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

function ChipOpcao({ caminho }) {
  if (caminho.tipo === 'pes') return <PathChip caminho="pes" rotulo="Certificado do PES" />
  if (caminho.id === 'geral')
    return (
      <span className="inline-flex w-fit items-center rounded-full bg-muted px-2 py-0.5 text-[13px] leading-5 font-medium text-foreground">
        Ênfase · Matriz geral
      </span>
    )
  return <PathChip caminho={caminho.id} rotulo="Ênfase" />
}

function BotaoEscolher({ caminho, nome, aluno, onEscolher }) {
  const escolhido =
    caminho.tipo === 'enfase' ? aluno.matrizId === caminho.id : (aluno.certificados || []).includes(caminho.id)
  if (escolhido)
    return (
      <span className="inline-flex min-h-10 max-md:min-h-11 items-center gap-1.5 text-[15px] leading-6 font-medium text-status-aprovada">
        <Check className="size-4" aria-hidden="true" />
        {caminho.tipo === 'enfase' ? 'Sua ênfase' : 'Você segue este certificado'}
      </span>
    )
  return (
    <Button className="h-10" onClick={() => onEscolher(caminho)} aria-label={`${caminho.tipo === 'enfase' ? 'Escolher a ênfase' : 'Seguir o certificado'} ${nome}`}>
      {caminho.tipo === 'enfase' ? 'Escolher esta ênfase' : 'Seguir este certificado'}
    </Button>
  )
}
