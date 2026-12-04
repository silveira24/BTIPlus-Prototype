// Aviso antes de trocar a ênfase (UC 07): mostra o impacto e pede confirmação.
import { useMemo } from 'react'
import { ArrowRight, TriangleAlert } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { nomeMatriz, tituloCaixa } from '@/lib/format'
import { simularTrocaEnfase } from '@/lib/caminhos'

/**
 * @param {'geral'|'es'|'cc'|null} destino ênfase escolhida (null = fechado)
 */
export default function TrocaEnfaseDialog({ aluno, catalogo, destino, onCancelar, onConfirmar }) {
  const impacto = useMemo(
    () => (destino && aluno ? simularTrocaEnfase(aluno, destino, catalogo) : null),
    [aluno, catalogo, destino],
  )

  return (
    <Dialog open={Boolean(destino)} onOpenChange={(aberto) => !aberto && onCancelar()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-[560px]" data-testid="dialog-troca-enfase">
        {impacto && (
          <>
            <DialogHeader className="text-left">
              <DialogTitle className="text-xl leading-7 font-semibold">Trocar para {nomeMatriz(destino)}?</DialogTitle>
              <DialogDescription className="text-[15px] leading-6 text-muted-foreground">
                Hoje você segue {nomeMatriz(aluno.matrizId)}.
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning-bg px-4 py-3 text-warning" data-testid="aviso-troca">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p className="text-[15px] leading-6">
                As obrigatórias da sua matriz mudam. O painel, o mapa e o planejamento passam a usar a nova matriz, e{' '}
                <strong className="font-semibold">o seu planejamento será revalidado</strong>
                {impacto.planoForaDaMatriz.length > 0
                  ? `: ${impacto.planoForaDaMatriz.length} disciplina${impacto.planoForaDaMatriz.length > 1 ? 's' : ''} planejada${impacto.planoForaDaMatriz.length > 1 ? 's' : ''} não faz${impacto.planoForaDaMatriz.length > 1 ? 'em' : ''} parte da nova matriz.`
                  : '.'}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              <Comparativo
                rotulo="Conclusão do curso"
                antes={`${impacto.antes.percentual}%`}
                depois={`${impacto.depois.percentual}%`}
                testId="impacto-percentual"
              />
              <Comparativo
                rotulo="Obrigatórias que faltam"
                antes={impacto.antes.obrigatoriasFaltando.length}
                depois={impacto.depois.obrigatoriasFaltando.length}
                testId="impacto-obrigatorias"
              />
            </dl>

            <ListaImpacto
              titulo="Passam a faltar"
              codigos={impacto.passamAFaltar}
              catalogo={catalogo}
              testId="passam-a-faltar"
            />
            <ListaImpacto
              titulo="Deixam de faltar"
              codigos={impacto.deixamDeFaltar}
              catalogo={catalogo}
              testId="deixam-de-faltar"
            />

            <DialogFooter className="gap-2">
              <Button variant="outline" className="h-10" onClick={onCancelar}>
                Cancelar
              </Button>
              <Button className="h-10" onClick={() => onConfirmar(destino)}>
                Trocar ênfase
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Comparativo({ rotulo, antes, depois, testId }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border px-4 py-3" data-testid={testId}>
      <dt className="text-[13px] leading-5 text-muted-foreground">{rotulo}</dt>
      <dd className="flex items-center gap-2 text-xl leading-7 font-semibold tabular-nums">
        <span className="text-muted-foreground">{antes}</span>
        <ArrowRight className="size-4 text-line" aria-label="para" />
        <span>{depois}</span>
      </dd>
    </div>
  )
}

const LIMITE = 6

function ListaImpacto({ titulo, codigos, catalogo, testId }) {
  return (
    <section className="flex flex-col gap-1" data-testid={testId}>
      <h3 className="text-[13px] leading-5 font-semibold">
        {titulo} <span className="font-normal text-muted-foreground tabular-nums">({codigos.length})</span>
      </h3>
      {codigos.length ? (
        <ul className="flex flex-col gap-0.5 text-[13px] leading-5">
          {codigos.slice(0, LIMITE).map((c) => (
            <li key={c} className="flex min-w-0 gap-2">
              <span className="shrink-0 font-mono font-medium text-muted-foreground">{c}</span>
              <span className="truncate">{tituloCaixa(catalogo.componentes[c]?.nome ?? '')}</span>
            </li>
          ))}
          {codigos.length > LIMITE && <li className="text-muted-foreground">e mais {codigos.length - LIMITE}</li>}
        </ul>
      ) : (
        <p className="text-[13px] leading-5 text-muted-foreground">Nenhuma.</p>
      )}
    </section>
  )
}
