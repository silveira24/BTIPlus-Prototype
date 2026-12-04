// Alunos fictícios da demonstração (E2). Nomes e matrículas são inventados.
// Período atual do protótipo: 2026.2. Formato em docs/ARQUITETURA.md; os campos
// `ingresso` e `fase` são extras, para a tela de login e o painel.
import { historicoExemplo } from './historicosExemplo.js'

export const alunosExemplo = [
  {
    id: 'ana',
    nome: 'Ana Beatriz Souza Lima',
    matricula: '20260012345',
    curso: 'BTI',
    avatar: 'iniciais',
    ingresso: '2026.1',
    fase: 'Início do curso',
    matrizId: 'geral',
    certificados: [],
    // Primeiro acesso: vínculo ainda não verificado e sem consentimento.
    vinculoVerificado: false,
    consentimentoLGPD: false,
    ultimaSincronizacao: null,
    // Vazio até o upload simulado (E4 usa historicoExemplo('ana')).
    historico: [],
    atividadesComplementares: [],
    plano: [],
  },
  {
    id: 'bruno',
    nome: 'Bruno Henrique Carvalho',
    matricula: '20240034567',
    curso: 'BTI',
    avatar: 'iniciais',
    ingresso: '2024.1',
    fase: 'Meio do curso',
    matrizId: 'es',
    certificados: ['inteligência-artificial'],
    vinculoVerificado: true,
    consentimentoLGPD: true,
    // ~200 dias antes de 04/12/2026: aciona o aviso de histórico desatualizado.
    ultimaSincronizacao: '2026-08-12T14:30:00.000Z',
    historico: historicoExemplo('bruno'),
    atividadesComplementares: [
      { descricao: 'Monitoria de Introdução às Técnicas de Programação', ch: 40 },
      { descricao: 'Participação na Semana de Ciência e Tecnologia do IMD', ch: 20 },
    ],
    plano: [],
  },
  {
    id: 'carla',
    nome: 'Carla Menezes Duarte',
    matricula: '20220078901',
    curso: 'BTI',
    avatar: 'iniciais',
    ingresso: '2022.2',
    fase: 'Perto do fim',
    matrizId: 'cc',
    certificados: ['ciência-de-dados', 'inteligência-artificial'],
    vinculoVerificado: true,
    consentimentoLGPD: true,
    ultimaSincronizacao: '2026-11-28T17:30:00.000Z',
    historico: historicoExemplo('carla'),
    atividadesComplementares: [
      { descricao: 'Iniciação científica em aprendizado de máquina', ch: 60 },
      { descricao: 'Maratona de Programação (fase regional)', ch: 20 },
      { descricao: 'Minicurso de Git e GitHub', ch: 10 },
      { descricao: 'Organização do Hackathon IMD', ch: 30 },
    ],
    // Último semestre já esboçado: as obrigatórias que faltam.
    plano: [{ periodo: '2027.1', disciplinas: ['DIM0124', 'DIM0605', 'DIM0606', 'IMD3004'] }],
  },
]
