import { useMemo } from 'react'
import { Archive } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useStore } from '@/store'
import { codigosDaExpressao } from '@/lib/requisitos'
import { tituloCaixa } from '@/lib/format'

/**
 * Confirmação para arquivar uma disciplina (ação destrutiva → Dialog).
 * @param {string|null} codigo disciplina a arquivar (null fecha)
 * @param {Function} aoFechar
 * @param {Function} aoArquivar (codigo) => void, depois de arquivar
 */
export default function ArquivarDialog({ codigo, aoFechar, aoArquivar }) {
  const componentes = useStore((s) => s.catalogo.componentes)
  const arquivar = useStore((s) => s.arquivarComponente)
  const c = codigo ? componentes[codigo] : null

  // Disciplinas ativas que citam esta como pré-requisito (só informativo)
  const dependentes = useMemo(() => {
    if (!codigo) return []
    return Object.values(componentes)
      .filter((o) => !o.arquivada && o.codigo !== codigo && codigosDaExpressao(o.preRequisitos).includes(codigo))
      .map((o) => o.codigo)
  }, [codigo, componentes])

  return (
    <Dialog open={Boolean(c)} onOpenChange={(v) => !v && aoFechar()}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-arquivar">
        {c && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl leading-7 font-semibold">
                Arquivar <span className="font-mono">{c.codigo}</span>?
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-6">
                <span className="font-medium text-foreground">{tituloCaixa(c.nome)}</span> sai de todas as matrizes e das contas
                de progresso dos alunos. Ela não é apagada: você pode desarquivar quando quiser.
              </DialogDescription>
            </DialogHeader>
            {dependentes.length > 0 && (
              <p className="rounded-md bg-warning-bg px-3 py-2 text-[13px] leading-5 text-warning">
                {dependentes.length === 1 ? 'A disciplina ' : `${dependentes.length} disciplinas citam esta como pré-requisito: `}
                <span className="font-mono font-medium">{dependentes.slice(0, 6).join(', ')}{dependentes.length > 6 ? '…' : ''}</span>
                {dependentes.length === 1 ? ' cita esta como pré-requisito.' : '.'} Revise essas expressões depois.
              </p>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={aoFechar}>Cancelar</Button>
              <Button
                variant="destructive"
                onClick={() => {
                  arquivar(c.codigo)
                  aoArquivar(c.codigo)
                }}
              >
                <Archive aria-hidden="true" />
                Arquivar disciplina
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
