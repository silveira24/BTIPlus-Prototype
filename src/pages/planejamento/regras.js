// Regras do planejamento de semestres (E8 · UC 09, UC 10, UC 11).
//
// Regras adotadas:
// - O plano começa no período seguinte ao atual (PERIODO_ATUAL = 2026.2 → 2027.1)
//   e os períodos alternam .1/.2.
// - Disciplinas EM ANDAMENTO em 2026.2 contam como "serão concluídas": para
//   qualquer semestre futuro elas cumprem pré-requisitos (se o aluno reprovar,
//   basta enviar o histórico novo e o plano é revalidado).
// - Pré-requisito: aprovado no histórico, em andamento ou planejado em um
//   semestre ANTERIOR ao semestre-alvo.
// - Co-requisito: pode estar também no MESMO semestre (`simultaneas`).
// - Limite de CH por semestre: `catalogo.limiteChPeriodo` (o admin pode mudar).
//   A inclusão que passaria do limite é bloqueada.
// - Disciplina já aprovada, em andamento ou já planejada em outro semestre não
//   entra de novo (para trocar de semestre, use "mover").
// - O plano inteiro é revalidado a cada mudança (e quando o histórico, a ênfase
//   ou a matriz mudam): cartões que deixaram de cumprir as regras ficam marcados
//   como inválidos, com a mensagem do que falta.

import { analisarRequisitos, emAndamentoDoAluno, PERIODO_ATUAL, progressoAluno, situacaoDisciplina } from '@/lib/progresso'
import { descreverFaltantes } from '@/lib/requisitos'

export const LIMITE_PADRAO = 480
export const MARGEM_PERTO_LIMITE = 60

/** '2026.2' → '2027.1'; '2027.1' → '2027.2'. */
export function proximoPeriodo(periodo) {
  const [ano, sem] = String(periodo).split('.').map(Number)
  return sem === 1 ? `${ano}.2` : `${ano + 1}.1`
}

export const PRIMEIRO_PERIODO_PLANO = proximoPeriodo(PERIODO_ATUAL)

/** Semestres ordenados por período. */
export function ordenarPlano(plano) {
  return [...(plano || [])].sort((a, b) => a.periodo.localeCompare(b.periodo))
}

/** Período sugerido para "Adicionar semestre": o seguinte ao último do plano. */
export function periodoParaNovoSemestre(plano) {
  const ordenado = ordenarPlano(plano)
  return ordenado.length ? proximoPeriodo(ordenado[ordenado.length - 1].periodo) : PRIMEIRO_PERIODO_PLANO
}

export function chDe(codigo, catalogo) {
  return Number(catalogo.componentes[codigo]?.ch) || 0
}

export function chDoSemestre(semestre, catalogo) {
  return (semestre?.disciplinas || []).reduce((s, c) => s + chDe(c, catalogo), 0)
}

export function limiteDe(catalogo) {
  return Number(catalogo?.limiteChPeriodo) || LIMITE_PADRAO
}

/** Estado da carga do semestre: 'normal' | 'perto' (> limite − 60h) | 'excedido' (> limite). */
export function estadoCarga(ch, limite) {
  if (ch > limite) return 'excedido'
  if (ch > limite - MARGEM_PERTO_LIMITE) return 'perto'
  return 'normal'
}

// Códigos considerados cumpridos antes do semestre `periodo`: em andamento + planejados antes.
function extrasAntesDe(periodo, plano, aluno, ignorar) {
  const extras = [...emAndamentoDoAluno(aluno)]
  for (const s of plano || []) {
    if (s.periodo >= periodo) continue
    for (const c of s.disciplinas || []) if (c !== ignorar) extras.push(c)
  }
  return extras
}

/**
 * Requisitos do código para o semestre `periodo`, considerando o plano.
 * `ignorar`: código a desconsiderar no plano (ex.: a própria disciplina ao mover).
 */
export function requisitosNoPlano(codigo, periodo, plano, aluno, catalogo, ignorar = codigo) {
  const aprovadasExtras = extrasAntesDe(periodo, plano, aluno, ignorar)
  const mesmo = (plano || []).find((s) => s.periodo === periodo)
  const simultaneas = [...(mesmo?.disciplinas || []).filter((c) => c !== ignorar), codigo]
  const r = analisarRequisitos(codigo, aluno, catalogo, { aprovadasExtras, simultaneas })
  return {
    ...r,
    mensagemPre: r.preOk ? '' : `${descreverFaltantes(r.faltaPre)} antes de ${periodo}`,
    mensagemCo: r.coOk ? '' : `Co-requisito: ${descreverFaltantes(r.faltaCo).replace('Falta cursar', 'falta cursar')} antes de ${periodo} ou no mesmo semestre`,
  }
}

/**
 * Pode incluir `codigo` no semestre `periodo`?
 * @param {{ ignorarNoPlano?: boolean }} opcoes `ignorarNoPlano`: trata a disciplina como fora do plano (mover)
 * @returns {{ ok: boolean, motivo?: 'inexistente'|'arquivada'|'cursada'|'duplicada'|'pre'|'co'|'limite', mensagem: string, titulo?: string }}
 */
export function validarInclusao(codigo, periodo, plano, aluno, catalogo, { ignorarNoPlano = false } = {}) {
  const comp = catalogo.componentes[codigo]
  if (!comp) return { ok: false, motivo: 'inexistente', mensagem: `${codigo} não existe no catálogo.` }
  if (comp.arquivada) return { ok: false, motivo: 'arquivada', mensagem: `${codigo} foi arquivada na matriz e não pode ser planejada.` }

  const situacao = situacaoDisciplina(codigo, aluno, catalogo)
  if (situacao === 'aprovada') return { ok: false, motivo: 'cursada', mensagem: `Você já cumpriu ${codigo}.` }
  if (situacao === 'andamento') return { ok: false, motivo: 'cursada', mensagem: `${codigo} está em andamento em ${PERIODO_ATUAL}.` }

  const planoBase = ignorarNoPlano ? semCodigo(plano, codigo) : plano || []
  const ja = planoBase.find((s) => s.disciplinas?.includes(codigo))
  if (ja) return { ok: false, motivo: 'duplicada', mensagem: `${codigo} já está planejada em ${ja.periodo}.` }

  const r = requisitosNoPlano(codigo, periodo, planoBase, aluno, catalogo)
  if (!r.preOk) return { ok: false, motivo: 'pre', mensagem: r.mensagemPre, faltaPre: r.faltaPre }
  if (!r.coOk) return { ok: false, motivo: 'co', mensagem: r.mensagemCo, faltaCo: r.faltaCo }

  const limite = limiteDe(catalogo)
  const atual = chDoSemestre(planoBase.find((s) => s.periodo === periodo), catalogo)
  const nova = atual + chDe(codigo, catalogo)
  if (nova > limite) {
    return {
      ok: false,
      motivo: 'limite',
      mensagem: `Limite de ${limite}h por semestre excedido: ${periodo} ficaria com ${nova}h (já tem ${atual}h e ${codigo} tem ${chDe(codigo, catalogo)}h).`,
    }
  }
  return { ok: true, mensagem: '' }
}

/** Cópia do plano sem o código. */
export function semCodigo(plano, codigo) {
  return (plano || []).map((s) => ({ ...s, disciplinas: (s.disciplinas || []).filter((c) => c !== codigo) }))
}

/**
 * Revalida o plano inteiro.
 * @returns {{ semestres: { [periodo]: { ch, carga: 'normal'|'perto'|'excedido' } },
 *   cartoes: { [codigo]: { valido: boolean, mensagens: string[] } }, invalidos: string[] }}
 */
export function validarPlano(plano, aluno, catalogo) {
  const limite = limiteDe(catalogo)
  const semestres = {}
  const cartoes = {}
  const invalidos = []
  for (const s of ordenarPlano(plano)) {
    const ch = chDoSemestre(s, catalogo)
    semestres[s.periodo] = { ch, carga: estadoCarga(ch, limite) }
    for (const codigo of s.disciplinas || []) {
      const mensagens = []
      const comp = catalogo.componentes[codigo]
      if (!comp) mensagens.push(`${codigo} não existe mais no catálogo`)
      else {
        if (comp.arquivada) mensagens.push('Disciplina arquivada na matriz')
        const situacao = situacaoDisciplina(codigo, aluno, catalogo)
        if (situacao === 'aprovada') mensagens.push('Você já cumpriu esta disciplina')
        else if (situacao === 'andamento') mensagens.push(`Em andamento em ${PERIODO_ATUAL}`)
        else {
          const r = requisitosNoPlano(codigo, s.periodo, plano, aluno, catalogo)
          if (!r.preOk) mensagens.push(r.mensagemPre)
          if (!r.coOk) mensagens.push(r.mensagemCo)
        }
      }
      cartoes[codigo] = { valido: mensagens.length === 0, mensagens }
      if (mensagens.length) invalidos.push(codigo)
    }
  }
  return { semestres, cartoes, invalidos }
}

/**
 * Disciplinas planejadas que ficariam inválidas se o plano mudasse para `planoNovo`
 * (ex.: ao remover uma disciplina de que outras dependem).
 */
export function afetadasPelaMudanca(planoAtual, planoNovo, aluno, catalogo) {
  const antes = validarPlano(planoAtual, aluno, catalogo).cartoes
  const depois = validarPlano(planoNovo, aluno, catalogo)
  return depois.invalidos
    .filter((c) => antes[c]?.valido)
    .map((c) => ({ codigo: c, periodo: (planoNovo || []).find((s) => s.disciplinas?.includes(c))?.periodo, mensagens: depois.cartoes[c].mensagens }))
}

/**
 * Projeção do curso com o plano: trata em andamento e planejadas como aprovadas e
 * recalcula o progresso com a lib (mesmas regras do painel).
 */
export function projetarPlano(aluno, catalogo) {
  const plano = ordenarPlano(aluno?.plano)
  const atual = progressoAluno(aluno, catalogo)
  const extras = []
  for (const c of emAndamentoDoAluno(aluno)) extras.push({ codigo: c, periodo: PERIODO_ATUAL, situacao: 'aprovado' })
  for (const s of plano) for (const c of s.disciplinas || []) extras.push({ codigo: c, periodo: s.periodo, situacao: 'aprovado' })
  const semAndamento = (aluno?.historico || []).filter((h) => h.situacao !== 'andamento')
  const projetado = progressoAluno({ ...aluno, historico: [...semAndamento, ...extras] }, catalogo)
  const comAndamento = progressoAluno(
    { ...aluno, historico: [...semAndamento, ...extras.filter((e) => e.periodo === PERIODO_ATUAL)] },
    catalogo,
  )

  const chPlanejada = plano.reduce((s, sem) => s + chDoSemestre(sem, catalogo), 0)
  const optativaFalta = Math.max(0, projetado.optativa.minima - projetado.optativa.cumprida)
  const complementarFalta = Math.max(0, projetado.complementar.minima - projetado.complementar.cumprida)
  const comDisciplinas = plano.filter((s) => s.disciplinas?.length)
  const ultimo = comDisciplinas.length ? comDisciplinas[comDisciplinas.length - 1].periodo : PERIODO_ATUAL
  const conclui = projetado.obrigatoria.faltando.length === 0 && optativaFalta === 0

  return {
    atual,
    projetado,
    chPlanejada,
    chEmAndamento: atual.chEmAndamento,
    chAcumulada: projetado.chTotal,
    chComAndamento: comAndamento.chTotal,
    chRestante: Math.max(0, projetado.chMinima - projetado.chTotal),
    obrigatoriasFaltando: projetado.obrigatoria.faltando,
    chObrigatoriaRestante: projetado.obrigatoria.total - projetado.obrigatoria.cumprida,
    optativaFalta,
    complementarFalta,
    conclui,
    periodoConclusao: conclui ? ultimo : null,
  }
}

/**
 * Preenche o semestre-alvo com obrigatórias liberadas (caminho de foco primeiro,
 * depois por nível) até o limite de CH. Retorna os códigos escolhidos.
 */
export function sugerirSemestre(periodo, plano, aluno, catalogo, disponiveis) {
  let atual = plano.map((s) => ({ ...s, disciplinas: [...(s.disciplinas || [])] }))
  const escolhidos = []
  const candidatos = disponiveis.filter((d) => d.natureza === 'obrigatoria' || d.caminho)
  for (const d of candidatos) {
    const v = validarInclusao(d.codigo, periodo, atual, aluno, catalogo)
    if (!v.ok) continue
    atual = atual.map((s) => (s.periodo === periodo ? { ...s, disciplinas: [...s.disciplinas, d.codigo] } : s))
    escolhidos.push(d.codigo)
  }
  return escolhidos
}
