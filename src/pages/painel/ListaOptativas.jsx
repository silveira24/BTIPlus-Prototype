import { useMemo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { CourseCard } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { tituloCaixa } from '@/lib/format'
import { ordenarPorSituacao } from './useDadosPainel'
import { SeloEquivalencia } from './GradeMatriz'

const POR_PAGINA = 16
const CURSADAS = new Set(['aprovada', 'andamento', 'planejada', 'reprovada'])

const normalizar = (t) =>
  (t || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/**
 * Optativas fora da grade. Por padrão só as que o aluno cursou, cursa ou planejou (mais as
 * eletivas cursadas); a busca, os filtros ou "Ver todas" abrem o catálogo inteiro, paginado.
 */
export default function ListaOptativas({ optativas, eletivas, passa, filtroAtivo, selecionado, onAbrir }) {
  const [busca, setBusca] = useState('')
  const [todas, setTodas] = useState(false)
  const [limite, setLimite] = useState(POR_PAGINA)

  const catalogoCompleto = todas || busca.trim() !== '' || filtroAtivo
  const lista = useMemo(() => {
    const termo = normalizar(busca.trim())
    let base = [...optativas, ...eletivas]
    if (!catalogoCompleto) base = base.filter((d) => CURSADAS.has(d.situacao) || d.natureza === 'eletiva')
    if (termo) base = base.filter((d) => normalizar(d.codigo).includes(termo) || normalizar(tituloCaixa(d.nome)).includes(termo))
    return base.filter(passa).sort(ordenarPorSituacao)
  }, [optativas, eletivas, busca, catalogoCompleto, passa])

  const visiveis = lista.slice(0, limite)
  const restantes = lista.length - visiveis.length

  return (
    <section aria-labelledby="titulo-optativas" className="flex flex-col gap-4" data-testid="lista-optativas">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h3 id="titulo-optativas" className="text-base leading-6 font-semibold">
            Optativas e eletivas
          </h3>
          <p className="text-[13px] leading-5 text-muted-foreground" data-testid="resumo-optativas">
            {catalogoCompleto
              ? `${lista.length} de ${optativas.length + eletivas.length} disciplinas`
              : `${lista.length} que você cursou, está cursando ou planejou · ${optativas.length} optativas na sua matriz`}
          </p>
        </div>
        <div className="flex flex-col gap-1.5 sm:w-80">
          <Label htmlFor="busca-optativas" className="text-[13px] leading-5 font-medium">
            Buscar optativa
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-line" aria-hidden="true" />
            <Input
              id="busca-optativas"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value)
                setLimite(POR_PAGINA)
              }}
              placeholder="Código ou nome"
              className="h-10 bg-card pl-9 text-[15px]"
            />
          </div>
        </div>
      </div>

      {visiveis.length ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
            >
              {d.equivalente ? (
                <SeloEquivalencia codigo={d.equivalente} />
              ) : (
                d.natureza === 'eletiva' && <span className="text-[13px] leading-5 opacity-90">Eletiva (fora da matriz)</span>
              )}
            </CourseCard>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border bg-card px-4 py-6 text-center text-[15px] leading-6 text-muted-foreground">
          {busca ? `Nenhuma optativa encontrada para “${busca}”.` : 'Nenhuma optativa com estes filtros.'}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {restantes > 0 && (
          <Button variant="outline" className="h-10" onClick={() => setLimite((l) => l + POR_PAGINA)}>
            <ChevronDown aria-hidden="true" />
            Mostrar mais ({restantes} restantes)
          </Button>
        )}
        {!catalogoCompleto && (
          <Button variant="ghost" className="h-10 text-imd-blue-dark" onClick={() => setTodas(true)}>
            Ver todas as {optativas.length} optativas da matriz
          </Button>
        )}
        {todas && !busca && !filtroAtivo && (
          <Button
            variant="ghost"
            className="h-10 text-imd-blue-dark"
            onClick={() => {
              setTodas(false)
              setLimite(POR_PAGINA)
            }}
          >
            Mostrar só as cursadas
          </Button>
        )}
      </div>
    </section>
  )
}
