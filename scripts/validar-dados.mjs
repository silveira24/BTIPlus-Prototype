// Validação dos dados mockados e testes da lógica de requisitos/progresso (E2).
// Uso: node scripts/validar-dados.mjs
// Sai com código 1 se alguma verificação falhar.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { montarEstado } from '../src/data/montarEstado.js'
import { alunosExemplo } from '../src/data/alunos.js'
import { historicoExemplo } from '../src/data/historicosExemplo.js'
import {
  avaliarExpressao, cumpreCodigo, codigosFaltantes, codigosDaExpressao, descreverFaltantes, parsearExpressao,
} from '../src/lib/requisitos.js'
import {
  aprovadasDoAluno, situacaoDisciplina, progressoAluno, progressoCaminho, codigoEquivalenteCursado,
  disciplinasDaMatriz, podePlanejar, PERIODO_ATUAL,
} from '../src/lib/progresso.js'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const lerJson = (nome) => JSON.parse(readFileSync(join(raiz, 'src/data', nome), 'utf8'))
const dados = { matrizes: lerJson('matrizes.json'), componentes: lerJson('componentes.json'), pes: lerJson('pes.json') }
const estado = montarEstado(dados, structuredClone(alunosExemplo))
const { catalogo } = estado
const comps = catalogo.componentes

let falhas = 0
let ok = 0
function verificar(cond, msg) {
  if (cond) ok++
  else { falhas++; console.log(`  FALHOU: ${msg}`) }
}
function igual(obtido, esperado, msg) {
  const a = JSON.stringify(obtido)
  const b = JSON.stringify(esperado)
  verificar(a === b, `${msg} (obtido ${a}, esperado ${b})`)
}
const titulo = (t) => console.log(`\n=== ${t} ===`)

// ---------------------------------------------------------------------------
titulo('Catálogo e matrizes')
console.log(`  ${Object.keys(comps).length} componentes, matrizes: ${Object.keys(catalogo.matrizes).join(', ')}, ${catalogo.pes.length} campos do PES`)
const todosCodigos = new Set(Object.keys(comps))
for (const m of Object.values(catalogo.matrizes)) {
  const ausentes = m.componentes.filter((c) => !comps[c.codigo]).map((c) => c.codigo)
  igual(ausentes, [], `matriz ${m.id}: componentes fora do catálogo`)
  const somaObr = disciplinasDaMatriz(m.id, catalogo).filter((d) => d.natureza === 'obrigatoria').reduce((s, d) => s + d.ch, 0)
  igual(somaObr, m.chObrigatoria, `matriz ${m.id}: soma da CH obrigatória`)
  igual(m.chObrigatoria + m.chOptativaMinima + m.chComplementarMinima, m.chMinima, `matriz ${m.id}: obrig + opt + compl = chMinima`)

  // Critério do roadmap: nenhum pré/co-requisito de obrigatória aponta só para código inexistente.
  for (const d of m.componentes.filter((c) => c.natureza === 'obrigatoria')) {
    for (const campo of ['preRequisitos', 'coRequisitos']) {
      const expr = comps[d.codigo][campo]
      verificar(avaliarExpressao(expr, todosCodigos, comps), `${m.id}/${d.codigo}.${campo} sem alternativa existente no catálogo`)
    }
  }
}
for (const campo of catalogo.pes) {
  const ausentes = campo.componentes.filter((c) => !comps[c.codigo]).map((c) => c.codigo)
  igual(ausentes, [], `PES ${campo.id}: componentes fora do catálogo`)
}
// Expressões bem formadas em todo o catálogo (depois da normalização)
let malformadas = 0
const checarForma = (e) => e == null || typeof e === 'string' || (['E', 'OU'].includes(e.op) && Array.isArray(e.args) && e.args.every(checarForma))
for (const c of Object.values(comps)) for (const f of ['preRequisitos', 'coRequisitos', 'equivalencias']) if (!checarForma(c[f])) malformadas++
igual(malformadas, 0, 'expressões malformadas no catálogo')
// Optativas sem alternativa existente: só aviso (lacunas conhecidas)
const optSemAlternativa = []
for (const c of Object.values(comps)) {
  if (!avaliarExpressao(c.preRequisitos, todosCodigos, comps)) optSemAlternativa.push(c.codigo)
}
console.log(`  aviso: componentes (não obrigatórios) com pré-requisito só fora do catálogo: ${optSemAlternativa.join(', ') || 'nenhum'}`)

// ---------------------------------------------------------------------------
titulo('Testes de avaliarExpressao / cumpreCodigo / codigosFaltantes')
{
  const fake = {
    A: { codigo: 'A', equivalencias: 'B' },
    B: { codigo: 'B', equivalencias: null },
    C: { codigo: 'C', equivalencias: { op: 'OU', args: ['D', { op: 'E', args: ['E1', 'E2'] }] } },
    D: { codigo: 'D' }, E1: { codigo: 'E1' }, E2: { codigo: 'E2' }, X: { codigo: 'X' },
  }
  const s = (...c) => new Set(c)
  const E = (...args) => ({ op: 'E', args })
  const OU = (...args) => ({ op: 'OU', args })
  igual(avaliarExpressao(null, s(), fake), true, 'null é sempre cumprida')
  igual(avaliarExpressao(E('A', 'D'), s('A', 'D'), fake), true, 'E com os dois')
  igual(avaliarExpressao(E('A', 'D'), s('A'), fake), false, 'E com um só')
  igual(avaliarExpressao(OU('X', 'D'), s('D'), fake), true, 'OU com um')
  igual(avaliarExpressao(OU('X', 'D'), s(), fake), false, 'OU sem nenhum')
  igual(avaliarExpressao(E('X', OU('D', E('E1', 'E2'))), s('X', 'E1', 'E2'), fake), true, 'aninhado (E dentro de OU dentro de E)')
  igual(avaliarExpressao(E('X', OU('D', E('E1', 'E2'))), s('X', 'E1'), fake), false, 'aninhado incompleto')
  igual(cumpreCodigo('A', s('B'), fake), true, 'equivalência direta: B cumpre A (A lista B)')
  igual(cumpreCodigo('B', s('A'), fake), true, 'equivalência inversa: A cumpre B')
  igual(cumpreCodigo('C', s('E1'), fake), false, 'equivalência com E incompleta não cumpre')
  igual(cumpreCodigo('C', s('E1', 'E2'), fake), true, 'equivalência com E completa cumpre')
  igual(cumpreCodigo('D', s('C'), fake), true, 'inversa por alternativa OU: C cumpre D')
  igual(cumpreCodigo('E1', s('C'), fake), false, 'inversa não vale para parte de grupo E')
  igual(avaliarExpressao(E('A', 'C'), s('B', 'D'), fake), true, 'expressão cumprida só por equivalências')

  // Casos reais
  const est0323 = comps.EST0323.preRequisitos
  igual(avaliarExpressao(est0323, s('IMD0024'), comps), true, 'EST0323 cumprida por IMD0024 (via MAT0311)')
  igual(avaliarExpressao(est0323, s('IMD1001'), comps), false, 'EST0323 não cumprida sem Cálculo I')
  igual(cumpreCodigo('IMD0012', s('IMD1012'), comps), true, 'IMD1012 cumpre IMD0012')
  igual(cumpreCodigo('IMD1012', s('IMD0012'), comps), true, 'IMD0012 cumpre IMD1012')
  igual(cumpreCodigo('IMD0043', s('DIM0438'), comps), true, 'DIM0438 cumpre IMD0043 (Redes)')
  igual(cumpreCodigo('IMD0033', s('EST0032', 'EST0033'), comps), true, 'EST0032 E EST0033 cumprem IMD0033')
  igual(cumpreCodigo('IMD0033', s('EST0032'), comps), false, 'só EST0032 não cumpre IMD0033')
  igual(cumpreCodigo('IMD0019', s('IMD1001'), comps), false, 'IMD0019 (antigo, dividido) não é cumprido só por IMD1001')
  igual(cumpreCodigo('IMD0019', s('IMD1001', 'IMD1002', 'IMD1003', 'IMD1004'), comps), true, 'IMD0019 cumprido pelas quatro partes')
  igual(cumpreCodigo('IMD1001', s('IMD0019'), comps), true, 'IMD0019 (histórico antigo) cumpre IMD1001')
  igual(cumpreCodigo('IMD1012', s('DIM0118'), comps), true, 'DIM0118 (código antigo) cumpre IMD1012')
  igual(cumpreCodigo('IMD0012', s('DIM0118'), comps), false, 'equivalência não é transitiva (DIM0118 → IMD1012 → IMD0012)')

  igual(codigosFaltantes(comps.IMD0039.preRequisitos, s(), comps)[0], ['IMD0029'], 'faltante de IMD0039 é IMD0029')
  igual(descreverFaltantes(codigosFaltantes(comps.IMD0039.preRequisitos, s(), comps)), 'Falta cursar IMD0029 ou equivalente', 'mensagem de faltante')
  igual(codigosFaltantes(comps.IMD0033.preRequisitos, s('IMD0024'), comps), [['IMD1002']], 'IMD0033 com Cálculo I: falta IMD1002')
  igual(codigosFaltantes(comps.IMD0033.preRequisitos, s('IMD0024', 'IMD1002'), comps), [], 'nada falta quando cumprida')
  const faltaDim0124 = codigosFaltantes(comps.DIM0124.preRequisitos, s('IMD0040'), comps)
  igual(faltaDim0124[0], ['IMD0036'], 'DIM0124 com IMD0040: falta IMD0036 (primeira alternativa)')
  const faltaPes = codigosFaltantes(comps.IMD1114.preRequisitos, s(), comps, ['IMD3002', 'IMD3003'])
  igual(faltaPes[0], ['IMD3002', 'IMD3003'], 'preferidos vêm primeiro (IMD1114)')
  igual(parsearExpressao('( MAT0001 E MAT0002 ) OU MAT0003 E ( MAT0004 )'), { op: 'OU', args: [{ op: 'E', args: ['MAT0001', 'MAT0002'] }, { op: 'E', args: ['MAT0003', 'MAT0004'] }] }, 'parser de expressão crua')
  igual(comps.FIS0313.preRequisitos?.op, 'OU', 'FIS0313 { raw } normalizada')
  igual(codigosDaExpressao(comps.IMD0033.preRequisitos), ['IMD0024', 'IMD1002', 'IMD0019'], 'codigosDaExpressao')
}

// ---------------------------------------------------------------------------
titulo('Históricos dos alunos (pré-requisitos, 480h por período)')
const limite = catalogo.limiteChPeriodo
function validarHistorico(rotulo, historico, aluno) {
  const periodos = [...new Set(historico.map((h) => h.periodo))].sort()
  for (const h of historico) verificar(!!comps[h.codigo], `${rotulo}: ${h.codigo} não existe no catálogo`)
  for (const p of periodos) {
    const doPeriodo = historico.filter((h) => h.periodo === p)
    const antes = new Set(historico.filter((h) => h.periodo < p && h.situacao === 'aprovado').map((h) => h.codigo))
    const simultaneas = new Set([...antes, ...doPeriodo.map((h) => h.codigo)])
    const ch = doPeriodo.reduce((s, h) => s + (comps[h.codigo]?.ch || 0), 0)
    verificar(ch <= limite, `${rotulo} ${p}: ${ch}h passa de ${limite}h`)
    verificar(p <= PERIODO_ATUAL, `${rotulo} ${p}: período futuro`)
    for (const h of doPeriodo) {
      verificar(avaliarExpressao(comps[h.codigo]?.preRequisitos, antes, comps), `${rotulo} ${p}: ${h.codigo} sem pré-requisito (${descreverFaltantes(codigosFaltantes(comps[h.codigo]?.preRequisitos, antes, comps))})`)
      verificar(avaliarExpressao(comps[h.codigo]?.coRequisitos, simultaneas, comps), `${rotulo} ${p}: ${h.codigo} sem co-requisito`)
      verificar(!antes.has(h.codigo), `${rotulo} ${p}: ${h.codigo} cursada de novo depois de aprovada`)
      verificar(h.situacao !== 'andamento' || p === PERIODO_ATUAL, `${rotulo} ${p}: ${h.codigo} em andamento fora do período atual`)
    }
    console.log(`  ${rotulo} ${p}: ${ch}h (${doPeriodo.map((h) => h.codigo + (h.situacao === 'aprovado' ? '' : h.situacao === 'reprovado' ? '(R)' : '(and)')).join(' ')})`)
  }
  // Plano: cada semestre exige pré-requisitos aprovados, em andamento ou planejados antes.
  const base = new Set([...aprovadasDoAluno({ historico }), ...historico.filter((h) => h.situacao === 'andamento').map((h) => h.codigo)])
  for (const p of [...(aluno.plano || [])].sort((a, b) => a.periodo.localeCompare(b.periodo))) {
    const ch = p.disciplinas.reduce((s, c) => s + (comps[c]?.ch || 0), 0)
    verificar(ch <= limite, `${rotulo} plano ${p.periodo}: ${ch}h`)
    verificar(p.periodo > PERIODO_ATUAL, `${rotulo} plano ${p.periodo}: não é futuro`)
    for (const c of p.disciplinas) verificar(avaliarExpressao(comps[c]?.preRequisitos, base, comps), `${rotulo} plano ${p.periodo}: ${c} sem pré-requisito`)
    p.disciplinas.forEach((c) => base.add(c))
    console.log(`  ${rotulo} plano ${p.periodo}: ${ch}h (${p.disciplinas.join(' ')})`)
  }
}
for (const a of Object.values(estado.alunos)) {
  validarHistorico(a.id, a.historico, a)
  for (const cert of a.certificados) verificar(catalogo.pes.some((p) => p.id === cert), `${a.id}: certificado ${cert} inexistente`)
  verificar(!!catalogo.matrizes[a.matrizId], `${a.id}: matriz ${a.matrizId} inexistente`)
}
validarHistorico('ana (exemplo p/ upload)', historicoExemplo('ana'), { plano: [] })
igual(estado.alunos.ana.historico, [], 'ana começa sem histórico')
igual([estado.alunos.ana.vinculoVerificado, estado.alunos.ana.consentimentoLGPD], [false, false], 'ana: primeiro acesso')

// ---------------------------------------------------------------------------
titulo('Situações')
{
  const anaCarregada = { ...estado.alunos.ana, historico: historicoExemplo('ana') }
  const anaSo2026_1 = { ...anaCarregada, historico: anaCarregada.historico.filter((h) => h.periodo === '2026.1') }
  const { bruno, carla } = estado.alunos
  igual(situacaoDisciplina('IMD0017', anaCarregada, catalogo), 'aprovada', 'ana IMD0017')
  igual(situacaoDisciplina('IMD1004', anaCarregada, catalogo), 'andamento', 'ana IMD1004 refazendo')
  igual(situacaoDisciplina('IMD1004', anaSo2026_1, catalogo), 'reprovada', 'ana IMD1004 reprovada')
  igual(podePlanejar('IMD1004', anaSo2026_1, catalogo), true, 'reprovada pode ser planejada')
  igual(situacaoDisciplina('IMD1012', anaCarregada, catalogo), 'bloqueada', 'ana IMD1012 bloqueada')
  igual(situacaoDisciplina('IMD0024', anaSo2026_1, catalogo), 'liberada', 'ana IMD0024 liberada')
  igual(situacaoDisciplina('IMD0017', estado.alunos.ana, catalogo), 'liberada', 'ana sem histórico: sem pré-requisito = liberada')
  igual(situacaoDisciplina('IMD0012', bruno, catalogo), 'aprovada', 'bruno IMD0012 por equivalência')
  igual(codigoEquivalenteCursado('IMD0012', bruno, catalogo), 'IMD1012', 'bruno: selo "por equivalência (IMD1012)"')
  igual(codigoEquivalenteCursado('IMD0024', bruno, catalogo), null, 'aprovação direta não tem selo de equivalência')
  igual(situacaoDisciplina('IMD0024', bruno, catalogo), 'aprovada', 'bruno IMD0024 refeita')
  igual(situacaoDisciplina('DIM0125', bruno, catalogo), 'andamento', 'bruno DIM0125')
  igual(situacaoDisciplina('DIM0549', bruno, catalogo), 'liberada', 'bruno DIM0549')
  igual(situacaoDisciplina('DIM0124', bruno, catalogo), 'bloqueada', 'bruno DIM0124 (IMD0036 em andamento)')
  igual(situacaoDisciplina('DIM0511', bruno, catalogo), 'liberada', 'bruno DIM0511 (DIM0504)')
  igual(situacaoDisciplina('DIM0124', carla, catalogo), 'planejada', 'carla DIM0124 planejada')
  igual(situacaoDisciplina('EST0323', carla, catalogo), 'aprovada', 'carla EST0323')
  igual(codigoEquivalenteCursado('MAT0311', carla, catalogo), 'IMD0024', 'carla MAT0311 por IMD0024')
}

// ---------------------------------------------------------------------------
titulo('Progresso')
const fmt = (p) => `${String(p.percentual).padStart(3)}% | total ${p.chTotal}/${p.chMinima}h | obrig ${p.obrigatoria.cumprida}/${p.obrigatoria.total}h | opt ${p.optativa.cumprida}/${p.optativa.minima}h (eletivas ${p.optativa.eletivas}h) | compl ${p.complementar.cumprida}/${p.complementar.minima}h | andamento ${p.emAndamento.length} (${p.chEmAndamento}h)`
const caminhos = [
  ...['geral', 'es', 'cc'].map((id) => ({ tipo: 'enfase', id })),
  ...catalogo.pes.map((p) => ({ tipo: 'pes', id: p.id })),
]
const percentuais = {}
function imprimirProgresso(rotulo, aluno) {
  const p = progressoAluno(aluno, catalogo)
  percentuais[rotulo] = p.percentual
  console.log(`\n  ${rotulo} [${aluno.matrizId}] ${fmt(p)}`)
  for (const c of caminhos) {
    const r = progressoCaminho(aluno, c, catalogo)
    if (r.chCumprida === 0 && c.tipo === 'pes') continue
    const marca = c.tipo === 'pes' && aluno.certificados.includes(c.id) ? ' *' : ''
    console.log(`    ${c.tipo} ${c.id}${marca}: ${r.percentual}% (${r.chCumprida}/${r.chMinima}h)${r.concluido ? ' CONCLUÍDO' : ''} faltam obrig: ${r.obrigatoriasFaltando.join(' ') || '-'}`)
  }
  return p
}
imprimirProgresso('ana (store)', estado.alunos.ana)
const pAna = imprimirProgresso('ana (após upload)', { ...estado.alunos.ana, historico: historicoExemplo('ana') })
const pBruno = imprimirProgresso('bruno', estado.alunos.bruno)
const pCarla = imprimirProgresso('carla', estado.alunos.carla)
verificar(pAna.percentual < pBruno.percentual && pBruno.percentual < pCarla.percentual, 'percentuais crescentes ana < bruno < carla')
verificar(pAna.percentual >= 5 && pAna.percentual <= 15, 'ana perto de 10%')
verificar(pBruno.percentual >= 35 && pBruno.percentual <= 55, 'bruno perto de 45%')
verificar(pCarla.percentual >= 78 && pCarla.percentual <= 92, 'carla perto de 85%')
igual(progressoAluno(estado.alunos.ana, catalogo).percentual, 0, 'ana sem histórico = 0%')
igual(progressoCaminho(estado.alunos.carla, { tipo: 'pes', id: 'ciência-de-dados' }, catalogo).concluido, true, 'carla concluiu Ciência de Dados')
verificar(progressoCaminho(estado.alunos.bruno, { tipo: 'pes', id: 'inteligência-artificial' }, catalogo).chCumprida > 0, 'bruno tem progresso em IA')

// ---------------------------------------------------------------------------
console.log(`\n${ok} verificações ok, ${falhas} falha(s).`)
process.exit(falhas ? 1 : 0)
