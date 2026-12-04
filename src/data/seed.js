// Estado inicial da demonstração (E2). Usado na primeira execução e pelo resetDemo().
import matrizes from './matrizes.json'
import componentes from './componentes.json'
import pes from './pes.json'
import { alunosExemplo } from './alunos.js'
import { montarEstado } from './montarEstado.js'

const base = montarEstado({ matrizes, componentes, pes }, alunosExemplo)

/** Retorna um estado novo (cópia profunda) a cada chamada. */
export function criarEstadoInicial() {
  return structuredClone(base)
}
