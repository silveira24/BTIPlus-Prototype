// Mapeamento central das situações de disciplina e dos caminhos de foco (DESIGN.md §2).
// Use sempre daqui no painel, no mapa e no planejamento: uma cor, um significado.
import { ArrowLeftRight, CalendarPlus, CircleCheck, CircleX, Clock, Lock, Unlock } from 'lucide-react'

// Chaves: 'aprovada' | 'andamento' | 'liberada' | 'bloqueada' | 'reprovada' | 'planejada'
// - badge:  classes do selo (fundo, texto, borda)
// - cartao: classes para cartão/nó com fundo da situação (grade do painel, mapa)
// - texto/fundo/borda: classes avulsas
// - cor: hex da borda/ícone (útil para SVG/React Flow, que não aceitam classes)
export const SITUACOES = {
  aprovada: {
    rotulo: 'Aprovada',
    icone: CircleCheck,
    texto: 'text-status-aprovada',
    fundo: 'bg-status-aprovada-bg',
    borda: 'border-status-aprovada-border',
    badge: 'bg-status-aprovada-bg text-status-aprovada border-status-aprovada-border',
    cartao: 'bg-status-aprovada-bg text-status-aprovada border-status-aprovada-border',
    cor: '#229272',
  },
  andamento: {
    rotulo: 'Em andamento',
    icone: Clock,
    texto: 'text-status-andamento',
    fundo: 'bg-status-andamento-bg',
    borda: 'border-status-andamento-border',
    badge: 'bg-status-andamento-bg text-status-andamento border-status-andamento-border',
    cartao: 'bg-status-andamento-bg text-status-andamento border-status-andamento-border',
    cor: '#034EA2',
  },
  liberada: {
    rotulo: 'Liberada',
    icone: Unlock,
    texto: 'text-status-liberada',
    fundo: 'bg-status-liberada-bg',
    borda: 'border-status-liberada-border',
    badge: 'bg-status-liberada-bg text-status-liberada border-status-liberada-border',
    cartao: 'bg-status-liberada-bg text-status-liberada border-status-liberada-border',
    cor: '#00A1E4',
  },
  bloqueada: {
    rotulo: 'Bloqueada',
    icone: Lock,
    texto: 'text-status-bloqueada',
    fundo: 'bg-status-bloqueada-bg',
    borda: 'border-status-bloqueada-border',
    badge: 'bg-status-bloqueada-bg text-status-bloqueada border-status-bloqueada-border',
    cartao: 'bg-status-bloqueada-bg text-status-bloqueada border-status-bloqueada-border',
    cor: '#95989A',
  },
  reprovada: {
    rotulo: 'Reprovada',
    icone: CircleX,
    texto: 'text-status-reprovada',
    fundo: 'bg-status-reprovada-bg',
    borda: 'border-status-reprovada-border',
    badge: 'bg-status-reprovada-bg text-status-reprovada border-status-reprovada-border',
    cartao: 'bg-status-reprovada-bg text-status-reprovada border-status-reprovada-border',
    cor: '#CF2E29',
  },
  planejada: {
    rotulo: 'Planejada',
    icone: CalendarPlus,
    texto: 'text-status-planejada',
    fundo: 'bg-status-planejada-bg',
    borda: 'border-status-planejada-border border-dashed',
    badge: 'bg-status-planejada-bg text-status-planejada border-status-planejada-border border-dashed',
    cartao: 'bg-status-planejada-bg text-status-planejada border-status-planejada-border border-dashed',
    cor: '#7A5600',
  },
}

// Ordem sugerida para legendas e filtros
export const ORDEM_SITUACOES = ['aprovada', 'andamento', 'liberada', 'bloqueada', 'reprovada', 'planejada']

// Ícone usado quando a disciplina foi cumprida por equivalência (cor "Aprovada")
export const ICONE_EQUIVALENCIA = ArrowLeftRight

// Devolve as informações da situação (cai em "bloqueada" se a chave for desconhecida)
export function infoSituacao(situacao) {
  return SITUACOES[situacao] ?? SITUACOES.bloqueada
}

// Caminhos de foco: 'es' (ênfase Desenvolvimento de Software), 'cc' (ênfase Computação), 'pes' (certificado do PES)
// - marcador: barra lateral de 3px; chip: fundo + texto do chip; bordaSelecionado: borda de 2px do cartão escolhido
export const CAMINHOS = {
  es: {
    rotulo: 'Desenvolvimento de Software',
    marcador: 'border-l-[3px] border-l-path-es',
    chip: 'bg-path-es-bg text-path-es',
    bordaSelecionado: 'border-2 border-path-es',
    cor: '#2E3192',
  },
  cc: {
    rotulo: 'Computação',
    marcador: 'border-l-[3px] border-l-path-cc-marker',
    chip: 'bg-path-cc-bg text-path-cc',
    bordaSelecionado: 'border-2 border-path-cc-marker',
    cor: '#AFA625',
  },
  pes: {
    rotulo: 'Certificado do PES',
    marcador: 'border-l-[3px] border-l-path-pes',
    chip: 'bg-path-pes-bg text-path-pes',
    bordaSelecionado: 'border-2 border-path-pes',
    cor: '#7F406D',
  },
}

export function infoCaminho(caminho) {
  return CAMINHOS[caminho] ?? null
}
