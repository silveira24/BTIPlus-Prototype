import { useState } from 'react'
import { Gauge } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useStore } from '@/store'
import { LIMITE_CH_MAX, LIMITE_CH_MIN } from '@/store/slices/catalogo'
import { formatarCH } from '@/lib/format'

/**
 * Configuração do limite de carga horária por período letivo (padrão 480h).
 * @param {Function} aoSalvar (horas) => void
 */
export default function LimiteChCard({ aoSalvar }) {
  const limite = useStore((s) => s.catalogo.limiteChPeriodo)
  const definir = useStore((s) => s.definirLimiteChPeriodo)
  const [valor, setValor] = useState(String(limite))
  const [erro, setErro] = useState(null)

  const h = Number(valor)
  const invalido = !Number.isInteger(h) || h < LIMITE_CH_MIN || h > LIMITE_CH_MAX || valor.trim() === ''
  const alterado = !invalido && h !== limite

  function salvar(e) {
    e.preventDefault()
    const r = definir(h)
    if (!r?.ok) {
      setErro(r?.erro ?? 'Valor inválido.')
      return
    }
    setErro(null)
    aoSalvar(h)
  }

  const mensagem = erro ?? (valor.trim() !== '' && invalido ? `Use um número inteiro entre ${LIMITE_CH_MIN}h e ${LIMITE_CH_MAX}h.` : null)

  return (
    <section aria-labelledby="titulo-limite" className="rounded-lg border border-border bg-card p-4 sm:px-6">
      <form onSubmit={salvar} noValidate className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <Gauge className="mt-0.5 size-5 shrink-0 text-imd-blue-mid" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 id="titulo-limite" className="text-base leading-6 font-semibold text-foreground">
              Limite de carga horária por período
            </h2>
            <p className="text-[13px] leading-5 text-muted-foreground">
              Vale para o planejamento de todos os alunos. Atual: <span className="font-medium text-foreground tabular-nums" data-testid="limite-atual">{formatarCH(limite)}</span>.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="limite-ch">Horas por período ({LIMITE_CH_MIN}h a {LIMITE_CH_MAX}h)</Label>
              <div className="relative w-40">
                <Input
                  id="limite-ch"
                  type="number"
                  inputMode="numeric"
                  min={LIMITE_CH_MIN}
                  max={LIMITE_CH_MAX}
                  step={30}
                  value={valor}
                  onChange={(e) => {
                    setValor(e.target.value)
                    setErro(null)
                  }}
                  className="h-10 pr-8 tabular-nums"
                  aria-invalid={mensagem ? true : undefined}
                  aria-describedby="limite-ch-msg"
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-muted-foreground">h</span>
              </div>
            </div>
            <Button type="submit" variant="outline" className="h-10" disabled={!alterado}>
              Salvar limite
            </Button>
          </div>
          <div id="limite-ch-msg" aria-live="polite">
            {mensagem && <p className="text-[13px] leading-5 font-medium text-status-reprovada">{mensagem}</p>}
          </div>
        </div>
      </form>
    </section>
  )
}
