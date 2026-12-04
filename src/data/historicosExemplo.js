// Históricos acadêmicos de exemplo (E2).
// - Bruno e Carla já começam com o histórico carregado (ver alunos.js).
// - Ana começa sem histórico (primeiro acesso); o dela é o que o upload
//   simulado de PDF do E4 "lê": historicoExemplo('ana').
// Regras respeitadas: só códigos de componentes.json, pré-requisitos aprovados
// em período anterior e no máximo 480h por período (conferido em
// scripts/validar-dados.mjs).

// Média fictícia, estável por código e período (aprovado: 6,5 a 9,9; reprovado: 2,0 a 4,9).
function mediaFicticia(codigo, periodo, situacao) {
  let h = 0
  for (const ch of codigo + periodo) h = (h * 31 + ch.charCodeAt(0)) % 1000
  if (situacao === 'aprovado') return Math.round((6.5 + (h % 35) / 10) * 10) / 10
  if (situacao === 'reprovado') return Math.round((2 + (h % 30) / 10) * 10) / 10
  return undefined
}

// Gera as linhas de um período: periodo('2024.1', 'aprovado', 'IMD0017', ...).
function periodo(per, situacao, ...codigos) {
  return codigos.map((codigo) => {
    const linha = { codigo, periodo: per, situacao }
    const media = mediaFicticia(codigo, per, situacao)
    if (media !== undefined) linha.media = media
    return linha
  })
}

// Ana: entrou em 2026.1 (matriz geral). 1º semestre quase todo aprovado, uma
// reprovação (Pensamento Computacional) e o 2º semestre em andamento.
const historicoAna = [
  ...periodo('2026.1', 'aprovado', 'IMD0017', 'IMD0018', 'IMD0020', 'IMD1001', 'IMD1002', 'IMD1003'),
  ...periodo('2026.1', 'reprovado', 'IMD1004'),
  ...periodo('2026.2', 'andamento', 'IMD1004', 'IMD0024', 'IMD0027', 'IMD0028', 'IMD0034'),
]

// Bruno: entrou em 2024.1, ênfase em Desenvolvimento de Software.
// - Cursou IMD1012 (Introdução às Técnicas de Programação, versão da matriz
//   geral), que cumpre IMD0012 da ênfase por equivalência.
// - Reprovou em Cálculo I (IMD0024) em 2024.2 e foi aprovado em 2025.1.
// - Começou o certificado de Inteligência Artificial (IMD1113; IMD3002 e
//   IMD3003 em andamento).
const historicoBruno = [
  ...periodo('2024.1', 'aprovado', 'IMD0017', 'IMD0018', 'IMD0020', 'IMD1001', 'IMD1002', 'IMD1003', 'IMD1004'),
  ...periodo('2024.2', 'aprovado', 'IMD1012', 'IMD0027', 'IMD0028', 'IMD0034'),
  ...periodo('2024.2', 'reprovado', 'IMD0024'),
  ...periodo('2025.1', 'aprovado', 'IMD0024', 'IMD0029', 'IMD0030', 'IMD0121'),
  ...periodo('2025.2', 'aprovado', 'IMD0039', 'IMD0040', 'IMD0033', 'DIM0504'),
  ...periodo('2026.1', 'aprovado', 'DIM0546', 'IMD1113'),
  ...periodo('2026.2', 'andamento', 'IMD0038', 'DIM0125', 'DIM0507', 'IMD0036', 'IMD3002', 'IMD3003'),
]

// Carla: entrou em 2022.2, ênfase em Computação, perto do fim.
// - Reprovou em Matemática para Engenharia II (MAT0312) em 2024.1 e refez em 2024.2.
// - EST0323 exige MAT0311, cumprida por IMD0024 (Cálculo I) via equivalência.
// - Certificado de Ciência de Dados completo e o de Inteligência Artificial quase.
const historicoCarla = [
  ...periodo('2022.2', 'aprovado', 'IMD0017', 'IMD0018', 'IMD0020', 'IMD1001', 'IMD1002', 'IMD1003', 'IMD1004'),
  ...periodo('2023.1', 'aprovado', 'IMD0024', 'IMD0027', 'IMD0028', 'IMD0034', 'IMD1012'),
  ...periodo('2023.2', 'aprovado', 'IMD0029', 'IMD0030', 'IMD0033', 'IMD0038', 'IMD0121'),
  ...periodo('2024.1', 'aprovado', 'IMD0039', 'IMD0040', 'IMD0120', 'MAT0309'),
  ...periodo('2024.1', 'reprovado', 'MAT0312'),
  ...periodo('2024.2', 'aprovado', 'MAT0312', 'DIM0549', 'DIM0601', 'EST0323', 'IMD0122'),
  ...periodo('2025.1', 'aprovado', 'DIM0404', 'DIM0138', 'IMD0036', 'IMD0401', 'IMD1113', 'IMD1151'),
  ...periodo('2025.2', 'aprovado', 'IMD3002', 'IMD3003', 'IMD1112', 'DIM0613', 'IMD1153'),
  ...periodo('2026.1', 'aprovado', 'IMD1114', 'IMD1154', 'IMD1131'),
  ...periodo('2026.2', 'andamento', 'DIM0437', 'DIM0438', 'DIM0610', 'IMD1107'),
]

const historicos = { ana: historicoAna, bruno: historicoBruno, carla: historicoCarla }

/**
 * Histórico "lido" do PDF no upload simulado (E4). Retorna uma cópia nova, ou
 * [] para aluno sem histórico de exemplo.
 */
export function historicoExemplo(alunoId) {
  return structuredClone(historicos[alunoId] || [])
}
