// Edição de expressões de requisito em texto ("IMD0029 E (IMD0030 OU DIM0120)") — E9.
// A árvore segue o formato da store: null, 'CODIGO' ou { op: 'E' | 'OU', args }.
import { codigosDaExpressao, normalizarExpressao, parsearExpressao } from '@/lib/requisitos'

const FORMATO_CODIGO = /^[A-Z]{3}\d{4}$/

/** Árvore → texto. Grupos internos ficam entre parênteses. */
export function expressaoParaTexto(expr, interno = false) {
  expr = normalizarExpressao(expr)
  if (expr == null) return ''
  if (typeof expr === 'string') return expr
  const texto = expr.args.map((a) => expressaoParaTexto(a, true)).join(` ${expr.op} `)
  return interno ? `(${texto})` : texto
}

// Divide o texto em tokens, apontando o que não for reconhecido
function tokenizar(texto) {
  const tokens = []
  const re = /\s*(\(|\)|[^\s()]+)/gy
  let m
  while ((m = re.exec(texto)) !== null) {
    if (m[1] === undefined) break
    tokens.push(m[1])
  }
  return tokens
}

/**
 * Valida o texto de uma expressão de forma estrita (o `parsearExpressao` da lib é tolerante).
 * E tem precedência sobre OU; aceita "e"/"ou" em minúsculas e códigos em minúsculas.
 * @param {string} texto
 * @param {object} componentes catálogo indexado por código
 * @returns {{ expr: any, erro: string | null, desconhecidos: string[] }}
 */
export function analisarTextoExpressao(texto, componentes) {
  const limpo = String(texto ?? '').trim()
  if (!limpo) return { expr: null, erro: null, desconhecidos: [] }

  const tokens = tokenizar(limpo).map((t) => t.toUpperCase())
  for (const t of tokens) {
    if (t === '(' || t === ')' || t === 'E' || t === 'OU') continue
    if (!FORMATO_CODIGO.test(t)) {
      return { expr: null, erro: `"${t}" não é um código válido (use 3 letras e 4 números, ex.: IMD0029) nem um operador (E, OU).`, desconhecidos: [] }
    }
  }

  // Verificação da gramática: ou := e (OU e)* ; e := atomo (E atomo)* ; atomo := CODIGO | ( ou )
  let i = 0
  let erro = null
  const falhar = (msg) => { if (!erro) erro = msg; return null }
  function ou() {
    if (!e()) return null
    while (tokens[i] === 'OU') { i++; if (!e()) return null }
    return true
  }
  function e() {
    if (!atomo()) return null
    while (tokens[i] === 'E') { i++; if (!atomo()) return null }
    return true
  }
  function atomo() {
    const t = tokens[i]
    if (t === undefined) return falhar('A expressão termina de forma incompleta: falta um código depois do operador.')
    if (t === '(') {
      i++
      if (!ou()) return null
      if (tokens[i] !== ')') return falhar('Falta fechar um parêntese.')
      i++
      return true
    }
    if (t === ')') return falhar('Parêntese fechado sem um aberto correspondente, ou grupo vazio.')
    if (t === 'E' || t === 'OU') return falhar(`Operador ${t} no lugar de um código.`)
    i++
    return true
  }
  ou()
  if (!erro && i < tokens.length) {
    erro = tokens[i] === ')'
      ? 'Parêntese fechado sem um aberto correspondente.'
      : `Falta um operador (E ou OU) antes de "${tokens[i]}".`
  }
  if (erro) return { expr: null, erro, desconhecidos: [] }

  const expr = normalizarExpressao(parsearExpressao(tokens.join(' ')))
  const desconhecidos = [...new Set(codigosDaExpressao(expr))].filter((c) => !componentes?.[c])
  return { expr, erro: null, desconhecidos }
}

/** Resumo curto para a tabela: "IMD0029 E (IMD0030 OU DIM0120)" ou "—". */
export function resumirExpressao(expr) {
  return expressaoParaTexto(expr) || '—'
}
