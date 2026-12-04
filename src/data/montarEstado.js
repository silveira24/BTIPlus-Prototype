// Monta o estado inicial da store a partir dos JSON de docs/dados (E2).
// Fica separado de seed.js para poder ser usado também no Node
// (scripts/validar-dados.mjs), onde os JSON são lidos com fs.

import { normalizarExpressao } from '../lib/requisitos.js'

/**
 * Catálogo no formato da store (docs/ARQUITETURA.md):
 * componentes indexados por código (com `arquivada: false`), matrizes
 * indexadas por id, pes = camposDoSaber.
 */
export function montarCatalogo({ matrizes, componentes, pes }) {
  const porCodigo = {}
  for (const c of componentes) {
    porCodigo[c.codigo] = {
      codigo: c.codigo,
      nome: c.nome,
      ch: c.ch,
      tipo: c.tipo ?? null,
      // Normaliza as expressões (há um caso { raw } em componentes.json: FIS0313)
      preRequisitos: normalizarExpressao(c.preRequisitos),
      coRequisitos: normalizarExpressao(c.coRequisitos),
      equivalencias: normalizarExpressao(c.equivalencias),
      idSigaa: c.idSigaa ?? null,
      arquivada: false,
    }
  }
  return {
    componentes: porCodigo,
    matrizes: Object.fromEntries(matrizes.map((m) => [m.id, m])),
    pes: pes.camposDoSaber,
    limiteChPeriodo: 480,
  }
}

/** Estado completo: sessão vazia, catálogo e alunos indexados por id. */
export function montarEstado(dados, alunos) {
  return {
    sessao: { perfilId: null },
    catalogo: montarCatalogo(dados),
    alunos: Object.fromEntries(alunos.map((a) => [a.id, a])),
  }
}
