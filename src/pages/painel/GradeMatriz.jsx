import { ArrowLeftRight } from 'lucide-react'
import { CourseCard } from '@/components/common'
import { formatarCH } from '@/lib/format'

/**
 * Grade da matriz por nível (DESIGN.md §5): 7 colunas no desktop largo; abaixo de 1280px,
 * os níveis empilham e os cartões de cada nível ficam lado a lado.
 */
export default function GradeMatriz({ porNivel, passa, selecionado, onAbrir }) {
  return (
    <div data-testid="grade-matriz" className="flex flex-col gap-6 xl:grid xl:grid-cols-7 xl:gap-3">
      {porNivel.map((col) => {
        const visiveis = col.disciplinas.filter(passa)
        return (
          <section
            key={col.nivel}
            data-nivel={col.nivel}
            aria-label={`${col.nivel}º nível`}
            className="flex min-w-0 flex-col gap-2 xl:rounded-lg xl:bg-panel/60 xl:p-2"
          >
            <header className="flex items-baseline justify-between gap-2 border-b border-border pb-2 xl:px-1">
              <h3 className="text-base leading-6 font-semibold">{col.nivel}º nível</h3>
              <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">
                {formatarCH(col.ch)}
                <span className="xl:hidden"> · {col.cumpridas} de {col.disciplinas.length} cumpridas</span>
              </span>
            </header>
            <span className="hidden px-1 text-[13px] leading-5 text-muted-foreground tabular-nums xl:block">
              {col.cumpridas} de {col.disciplinas.length} cumpridas
            </span>
            {visiveis.length ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:flex xl:flex-col">
                {visiveis.map((d) => (
                  <CourseCard
                    key={d.codigo}
                    compacto
                    codigo={d.codigo}
                    nome={d.nome}
                    ch={d.ch}
                    situacao={d.situacao}
                    caminho={d.caminho}
                    selecionado={selecionado === d.codigo}
                    onClick={() => onAbrir(d.codigo)}
                    className="xl:[&>span:nth-child(2)]:line-clamp-2 xl:[&>span:nth-child(2)]:whitespace-normal"
                  >
                    {d.equivalente && <SeloEquivalencia codigo={d.equivalente} />}
                  </CourseCard>
                ))}
              </div>
            ) : (
              <p className="rounded-md border border-dashed border-border px-3 py-3 text-center text-[13px] leading-5 text-muted-foreground">
                Nenhuma com este filtro
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}

export function SeloEquivalencia({ codigo }) {
  return (
    <span data-testid="selo-equivalencia" className="mt-0.5 flex min-w-0 items-start gap-1 text-[13px] leading-5 font-medium">
      <ArrowLeftRight className="mt-[3px] size-3.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0">por equivalência ({codigo})</span>
    </span>
  )
}
