// Nós customizados do mapa (React Flow): disciplina (cartão 180×56) e junção "ou"/"e" (círculo de 20px).
import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { cn } from '@/lib/utils'
import { ICONE_EQUIVALENCIA, infoSituacao } from '@/lib/status'
import { tituloCaixa } from '@/lib/format'
import { JUNCAO, NO_ALTURA, NO_LARGURA } from './montarGrafo'

// Pontos de ligação invisíveis: esquerda (entra), direita (sai) e cima/baixo para co-requisitos na mesma coluna
const handleInvisivel = { opacity: 0, width: 1, height: 1, minWidth: 0, minHeight: 0, border: 0, pointerEvents: 'none' }

function Pontos() {
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} style={handleInvisivel} />
      <Handle type="source" position={Position.Right} isConnectable={false} style={handleInvisivel} />
      <Handle id="topo" type="target" position={Position.Top} isConnectable={false} style={handleInvisivel} />
      <Handle id="baixo-t" type="target" position={Position.Bottom} isConnectable={false} style={handleInvisivel} />
      <Handle id="baixo" type="source" position={Position.Bottom} isConnectable={false} style={handleInvisivel} />
      <Handle id="topo-s" type="source" position={Position.Top} isConnectable={false} style={handleInvisivel} />
    </>
  )
}

export const NoDisciplina = memo(function NoDisciplina({ id, data }) {
  const info = infoSituacao(data.situacao)
  const Icone = data.porEquivalencia ? ICONE_EQUIVALENCIA : info.icone
  const nome = tituloCaixa(data.nome)
  const rotulo = `${id} ${nome}, ${info.rotulo}${data.porEquivalencia ? ` por equivalência (${data.porEquivalencia})` : ''}`

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={rotulo}
      aria-pressed={data.selecionado}
      title={rotulo}
      data-testid="no-disciplina"
      data-codigo={id}
      data-situacao={data.situacao}
      data-esmaecido={data.esmaecido ? 'true' : 'false'}
      data-destacado={data.destacado ? 'true' : 'false'}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          data.aoSelecionar?.(id)
        }
      }}
      style={{
        width: NO_LARGURA,
        height: NO_ALTURA,
        ...(data.selecionado ? { borderColor: '#255897', borderWidth: 2, borderStyle: 'solid' } : null),
      }}
      className={cn(
        'flex cursor-pointer flex-col justify-center gap-0.5 rounded-md border px-2.5 transition-shadow',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2',
        info.cartao,
        data.selecionado && 'shadow-md',
      )}
    >
      <Pontos />
      <span className="flex items-center gap-1.5">
        <Icone className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
        <span className="font-mono text-[12px] leading-4 font-medium">{id}</span>
      </span>
      <span className="truncate text-[13px] leading-[18px] font-medium">{nome}</span>
    </div>
  )
})

export const NoJuncao = memo(function NoJuncao({ data }) {
  return (
    <div
      data-testid="no-juncao"
      data-rotulo={data.rotulo}
      aria-hidden="true"
      style={{ width: JUNCAO, height: JUNCAO, borderColor: data.destacado ? '#034EA2' : '#70706F' }}
      className="flex items-center justify-center rounded-full border-[1.5px] bg-card text-[9px] leading-none font-semibold text-muted-foreground"
    >
      <Pontos />
      {data.rotulo}
    </div>
  )
})

export const tiposDeNo = { disciplina: NoDisciplina, juncao: NoJuncao }
