// Funções de formatação de texto e números para exibição.

// Palavras que ficam em minúsculas no meio de um título
const MINUSCULAS = new Set([
  'a', 'à', 'ao', 'aos', 'as', 'às', 'com', 'da', 'das', 'de', 'do', 'dos', 'e', 'em',
  'na', 'nas', 'no', 'nos', 'o', 'os', 'ou', 'para', 'pela', 'pelas', 'pelo', 'pelos',
  'por', 'sem', 'sob', 'um', 'uma', 'and', 'to', 'of',
])

// Siglas que mantêm a grafia própria
const SIGLAS = {
  ti: 'TI', bti: 'BTI', imd: 'IMD', ufrn: 'UFRN', ia: 'IA', ai: 'AI', iot: 'IoT', pes: 'PES',
  sql: 'SQL', html: 'HTML', css: 'CSS', api: 'API', uml: 'UML', lgpd: 'LGPD', sigaa: 'SIGAA',
  tcc: 'TCC',
}

const ROMANO = /^(?=[ivxlc]+$)c{0,3}(xc|xl|l?x{0,3})(ix|iv|v?i{0,3})$/i

function capitalizar(parte) {
  return parte.charAt(0).toLocaleUpperCase('pt-BR') + parte.slice(1)
}

// Formata uma palavra (sem espaços); "primeira" indica se é a primeira do título
function formatarPalavra(palavra, primeira) {
  // separa pontuação ao redor (aspas, parênteses, vírgulas)
  const m = palavra.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}][\p{L}\p{N}'’.-]*?)?([^\p{L}\p{N}]*)$/u)
  if (!m || !m[2]) return palavra
  const [, antes, miolo, depois] = m
  const min = miolo.toLocaleLowerCase('pt-BR')

  let resultado
  if (ROMANO.test(min) && min !== 'c' && min !== 'l') resultado = min.toUpperCase()
  else if (SIGLAS[min]) resultado = SIGLAS[min]
  else if (min.length === 1 && (antes || depois) && /["“”'‘’]/.test(antes + depois)) resultado = min.toUpperCase() // “A”
  else if (!primeira && MINUSCULAS.has(min)) resultado = min
  else resultado = min.split('-').map(capitalizar).join('-')

  return antes + resultado + depois
}

// "ESTRUTURA DE DADOS BÁSICAS I" → "Estrutura de Dados Básicas I"
// Preposições/artigos em minúsculas, numerais romanos e siglas em maiúsculas. Não altera o dado original.
export function tituloCaixa(nome) {
  if (!nome) return ''
  return nome
    .trim()
    .split(/\s+/)
    .map((palavra, i) => formatarPalavra(palavra, i === 0))
    .join(' ')
}

// 1380 → "1.380"
export function formatarNumero(n) {
  return Number(n ?? 0).toLocaleString('pt-BR')
}

// 60 → "60h"; 1380 → "1.380h"
export function formatarCH(horas) {
  return `${formatarNumero(horas)}h`
}

// 53.4 → "53%" (valor de 0 a 100)
export function formatarPercentual(valor) {
  return `${Math.round(Number(valor ?? 0))}%`
}

// "Maria Clara Souza" → "MS"
export function iniciais(nome) {
  const partes = (nome ?? '').trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return '?'
  const primeira = partes[0][0]
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : ''
  return (primeira + ultima).toLocaleUpperCase('pt-BR')
}

// 'geral' | 'es' | 'cc' → nome curto da matriz (usado no cabeçalho e no login)
const NOMES_MATRIZ = {
  geral: 'BTI (matriz geral)',
  es: 'Ênfase em Desenvolvimento de Software',
  cc: 'Ênfase em Computação',
}
export function nomeMatriz(matrizId) {
  return NOMES_MATRIZ[matrizId] ?? 'BTI'
}

// 3 → "3º nível"
export function formatarNivel(nivel) {
  return nivel ? `${nivel}º nível` : ''
}
