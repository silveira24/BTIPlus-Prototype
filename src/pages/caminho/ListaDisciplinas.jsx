// Lista curta de disciplinas (código + nome), clicável para abrir o detalhe (E7).
import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tituloCaixa } from '@/lib/format'

/**
 * @param {string[]} codigos
 * @param {object} catalogo
 * @param {(codigo:string) => void} onAbrir abre o detalhe da disciplina
 * @param {number} [limite=5] quantas mostrar antes de "e mais N"
 * @param {Set<string>} [destacar] códigos com fundo imd-blue-50 (em comum com outra opção)
 * @param {Set<string>} [cumpridas] códigos já cumpridos (ícone + "cursada")
 * @param {string} [vazio] texto quando a lista está vazia
 */
export default function ListaDisciplinas({ codigos, catalogo, onAbrir, limite = 5, destacar, cumpridas, vazio, testId }) {
  const [todas, setTodas] = useState(false)
  if (!codigos.length) return vazio ? <p className="text-[13px] leading-5 text-muted-foreground">{vazio}</p> : null
  const visiveis = todas ? codigos : codigos.slice(0, limite)
  const resto = codigos.length - visiveis.length

  return (
    <div className="flex flex-col gap-1" data-testid={testId}>
      <ul className="flex flex-col gap-1">
        {visiveis.map((codigo) => {
          const comp = catalogo.componentes[codigo]
          const emComum = destacar?.has(codigo)
          const cumprida = cumpridas?.has(codigo)
          return (
            <li key={codigo}>
              <button
                type="button"
                onClick={() => onAbrir(codigo)}
                data-codigo={codigo}
                data-em-comum={emComum ? 'true' : undefined}
                title={comp ? `${codigo} ${tituloCaixa(comp.nome)}` : codigo}
                className={cn(
                  'flex min-h-10 max-md:min-h-11 w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-left text-[13px] leading-5 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none',
                  emComum && 'bg-imd-blue-50',
                )}
              >
                <span className="shrink-0 font-mono font-medium text-muted-foreground">{codigo}</span>
                <span className="min-w-0 flex-1 truncate">{comp ? tituloCaixa(comp.nome) : 'Fora do catálogo'}</span>
                {cumprida && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-status-aprovada">
                    <CircleCheck className="size-3.5" aria-hidden="true" />
                    cursada
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      {(resto > 0 || todas) && codigos.length > limite && (
        <button
          type="button"
          onClick={() => setTodas((v) => !v)}
          className="min-h-10 max-md:min-h-11 w-fit rounded-md px-2 text-left text-[13px] leading-5 font-medium text-imd-blue-dark hover:underline focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {todas ? 'Mostrar menos' : `e mais ${resto}`}
        </button>
      )}
    </div>
  )
}
