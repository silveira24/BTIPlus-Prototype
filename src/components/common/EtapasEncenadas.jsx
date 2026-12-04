// Etapas encenadas (DESIGN.md §5 "Tela de login e etapas encenadas"): lista vertical de passos
// com ícone de estado, avançando um passo a cada ~800ms. Usado na verificação de vínculo (E3)
// e no envio do histórico (E4).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Circle, CircleCheck, CircleX, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const ESTADOS = {
  pendente: { icone: Circle, classeIcone: 'text-line', classeTexto: 'text-muted-foreground', leitura: 'pendente' },
  andamento: { icone: Loader2, classeIcone: 'animate-spin text-imd-blue', classeTexto: 'font-semibold text-foreground', leitura: 'em andamento' },
  concluida: { icone: CircleCheck, classeIcone: 'text-status-aprovada-border', classeTexto: 'text-foreground', leitura: 'concluída' },
  erro: { icone: CircleX, classeIcone: 'text-status-reprovada-border', classeTexto: 'font-semibold text-status-reprovada', leitura: 'com erro' },
}

/**
 * Lista de etapas encenadas (só apresentação).
 * @param {{id: string, rotulo: string, descricao?: string}[]} etapas passos, na ordem
 * @param {Object<string, 'pendente'|'andamento'|'concluida'|'erro'>} estados estado de cada passo (padrão: pendente)
 * @param {string} [erro] mensagem mostrada abaixo do passo com erro (cor "Reprovada")
 * @param {string} [rotulo] nome acessível da lista (ex.: "Etapas da verificação")
 */
export default function EtapasEncenadas({ etapas, estados = {}, erro, rotulo = 'Etapas', className }) {
  return (
    <ol aria-label={rotulo} aria-live="polite" className={cn('flex flex-col gap-3', className)} data-testid="etapas-encenadas">
      {etapas.map((etapa) => {
        const chave = estados[etapa.id] ?? 'pendente'
        const { icone: Icone, classeIcone, classeTexto, leitura } = ESTADOS[chave]
        return (
          <li key={etapa.id} className="flex items-start gap-3" data-estado={chave} data-etapa={etapa.id}>
            <Icone className={cn('mt-0.5 size-5 shrink-0', classeIcone)} aria-hidden="true" />
            <div className="flex min-w-0 flex-col">
              <span className={cn('text-[15px] leading-6', classeTexto)}>
                {etapa.rotulo}
                <span className="sr-only">: {leitura}</span>
              </span>
              {etapa.descricao && chave !== 'erro' && (
                <span className="text-[13px] leading-5 text-muted-foreground">{etapa.descricao}</span>
              )}
              {chave === 'erro' && erro && (
                <span role="alert" className="text-[13px] leading-5 font-medium text-status-reprovada">
                  {erro}
                </span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * Executa as etapas em sequência, com um intervalo fixo entre passos.
 * @param {{id: string}[]} etapas os mesmos passos passados para <EtapasEncenadas>
 * @param {{intervalo?: number}} [opcoes] intervalo em ms entre passos (padrão 800)
 * @returns {{
 *   estados: Object<string, string>,             // passe para <EtapasEncenadas estados>
 *   fase: 'ocioso'|'executando'|'concluido'|'erro',
 *   erro: string|null,                           // passe para <EtapasEncenadas erro>
 *   iniciar: (o?: {falharEm?: string, erro?: string}) => void,  // falharEm = id do passo que falha
 *   reiniciar: () => void,                       // volta tudo para "pendente"
 * }}
 */
export function useEtapasEncenadas(etapas, { intervalo = 800 } = {}) {
  const [estados, setEstados] = useState({})
  const [fase, setFase] = useState('ocioso')
  const [erro, setErro] = useState(null)
  const timers = useRef([])

  const limpar = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  useEffect(() => limpar, [limpar])

  const reiniciar = useCallback(() => {
    limpar()
    setEstados({})
    setFase('ocioso')
    setErro(null)
  }, [limpar])

  const iniciar = useCallback(
    ({ falharEm, erro: mensagemErro } = {}) => {
      limpar()
      setErro(null)
      setFase('executando')
      setEstados({ [etapas[0].id]: 'andamento' })

      etapas.forEach((etapa, i) => {
        const timer = setTimeout(() => {
          if (etapa.id === falharEm) {
            setEstados((e) => ({ ...e, [etapa.id]: 'erro' }))
            setErro(mensagemErro ?? 'Não foi possível concluir esta etapa.')
            setFase('erro')
            limpar()
            return
          }
          const proxima = etapas[i + 1]
          setEstados((e) => ({ ...e, [etapa.id]: 'concluida', ...(proxima ? { [proxima.id]: 'andamento' } : {}) }))
          if (!proxima) setFase('concluido')
        }, intervalo * (i + 1))
        timers.current.push(timer)
      })
    },
    [etapas, intervalo, limpar],
  )

  return { estados, fase, erro, iniciar, reiniciar }
}
