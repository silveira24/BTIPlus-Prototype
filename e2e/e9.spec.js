// E9 · Administração da matriz (UC 12, UC 13)
// Pronto quando: uma alteração feita como Administrador aparece ao entrar como aluno.
import { test, expect } from '@playwright/test'
import { CELULAR, DESKTOP, capturar, entrarComo, resetarDados } from './helpers'

// Progresso do aluno calculado no navegador com a lib do app (servida pelo Vite)
async function progressoDe(page, alunoId) {
  return page.evaluate(async (id) => {
    const { progressoAluno } = await import('/src/lib/progresso.js')
    const estado = window.btiStore.getState()
    return progressoAluno(estado.alunos[id], estado.catalogo)
  }, alunoId)
}

async function escolherMatriz(page, nome) {
  await page.locator('#filtro-matriz').click()
  await page.getByRole('option', { name: nome }).click()
}

async function abrirAcao(page, codigo, acao) {
  await page.getByTestId(`acoes-${codigo}`).filter({ visible: true }).click()
  await page.getByRole('menuitem', { name: acao }).click()
  await expect(page.getByRole('menu')).toBeHidden()
}

test('administrador edita, inclui, arquiva e muda o limite; o aluno vê as alterações', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)
  const antes = await progressoDe(page, 'bruno')

  await entrarComo(page, 'admin')
  await expect(page).toHaveURL(/\/matriz$/)
  await expect(page.getByRole('heading', { name: 'Administração da matriz' })).toBeVisible()
  await expect(page.getByTestId('tabela-disciplinas')).toBeVisible()
  await escolherMatriz(page, 'Ênfase em Desenvolvimento de Software')
  await expect(page.getByTestId('contagem')).toContainText('de 276 disciplinas')
  await capturar(page, 'e9-tabela-desktop')

  // Busca por nome (sem acento) e por código
  await page.getByLabel('Buscar por código ou nome').fill('banco de dados')
  await expect(page.getByTestId('linha-DIM0125')).toBeVisible()
  await page.getByLabel('Buscar por código ou nome').fill('DIM0125')
  await expect(page.getByTestId('linha-DIM0125')).toBeVisible()
  await expect(page.getByTestId('contagem')).toContainText('1–1 de 1')

  // Edita nome e CH
  await abrirAcao(page, 'DIM0125', 'Editar')
  const form = page.getByTestId('form-disciplina')
  await expect(form.getByLabel('Nome')).toHaveValue('BANCO DE DADOS')
  await form.getByLabel('Nome').fill('BANCO DE DADOS RELACIONAIS')
  await form.getByLabel('Carga horária (h)').fill('60')
  await form.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(form).toBeHidden()
  await expect(page.getByTestId('aviso-sucesso')).toContainText('DIM0125')
  await expect(page.getByTestId('linha-DIM0125')).toContainText('Banco de Dados Relacionais')
  await expect(page.getByTestId('linha-DIM0125')).toContainText('60h')

  // Prévia da expressão: aviso para código fora do catálogo e erro de sintaxe
  await page.getByLabel('Buscar por código ou nome').fill('IMD0029')
  await abrirAcao(page, 'IMD0029', 'Editar')
  const pre = form.getByLabel('Pré-requisitos')
  await expect(pre).toHaveValue('IMD0012 OU DIM0118 OU IMD1012 OU DIM0133 OU DIM0151')
  await pre.fill('IMD0012 E (IMD1004 OU')
  await expect(form.getByTestId('f-pre-erro')).toContainText('Expressão inválida')
  await expect(form.getByRole('button', { name: 'Salvar alterações' })).toBeDisabled()
  await pre.fill('IMD0012 E (IMD1004 OU XYZ0001)')
  await expect(form.getByTestId('f-pre-aviso')).toContainText('XYZ0001')
  await expect(form.getByTestId('f-pre-previa')).toContainText('Cursar todas:')
  await expect(form.getByTestId('f-pre-previa')).toContainText('Introdução às Técnicas de Programação')
  await capturar(page, 'e9-formulario-previa')

  // Ciclo: IMD0039 exige IMD0029; IMD0029 passa a exigir IMD0039
  await pre.fill('IMD0012 OU IMD0039')
  await form.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(form.getByTestId('erro-salvar')).toContainText('Dependência circular')
  await expect(form.getByTestId('erro-salvar')).toContainText('IMD0029 → IMD0039 → IMD0029')
  await capturar(page, 'e9-erro-ciclo')
  await form.getByRole('button', { name: 'Cancelar' }).click()
  await expect(form).toBeHidden()
  const pre29 = await page.evaluate(() => window.btiStore.getState().catalogo.componentes.IMD0029.preRequisitos)
  expect(JSON.stringify(pre29)).not.toContain('IMD0039')

  // Arquivar com confirmação
  await page.getByLabel('Buscar por código ou nome').fill('DIM0516')
  await abrirAcao(page, 'DIM0516', 'Arquivar')
  const dlg = page.getByTestId('dialog-arquivar')
  await expect(dlg).toContainText('Arquivar DIM0516?')
  await capturar(page, 'e9-dialog-arquivar')
  await dlg.getByRole('button', { name: 'Arquivar disciplina' }).click()
  await expect(dlg).toBeHidden()
  await expect(page.getByTestId('linha-DIM0516')).toBeHidden() // arquivadas ficam ocultas por padrão
  await page.getByLabel(/Mostrar arquivadas/).click()
  await expect(page.getByTestId('linha-DIM0516')).toBeVisible()
  await expect(page.getByTestId('linha-DIM0516').getByTestId('selo-arquivada')).toBeVisible()

  // Desarquivar e arquivar de novo (ida e volta)
  await abrirAcao(page, 'DIM0516', 'Desarquivar')
  await expect(page.getByTestId('linha-DIM0516').getByTestId('selo-arquivada')).toBeHidden()
  await abrirAcao(page, 'DIM0516', 'Arquivar')
  await dlg.getByRole('button', { name: 'Arquivar disciplina' }).click()
  await expect(page.getByTestId('linha-DIM0516').getByTestId('selo-arquivada')).toBeVisible()
  await page.getByLabel('Buscar por código ou nome').fill('DIM051')
  await expect(page.getByTestId('aviso-sucesso')).toBeHidden({ timeout: 6000 })
  await capturar(page, 'e9-tabela-arquivada')

  // Incluir disciplina nova (código validado)
  await page.getByRole('button', { name: 'Incluir disciplina' }).click()
  await expect(form.getByRole('heading', { name: 'Incluir disciplina' })).toBeVisible()
  await form.getByLabel('Código').fill('imd0029')
  await expect(form).toContainText('Já existe a disciplina IMD0029')
  await form.getByLabel('Código').fill('IMD99')
  await expect(form).toContainText('Use 3 letras e 4 números')
  await form.getByLabel('Código').fill('IMD9001')
  await form.getByLabel('Nome').fill('TÓPICOS ESPECIAIS EM INTERFACES')
  await form.getByLabel('Carga horária (h)').fill('60')
  await form.getByLabel('Pré-requisitos').fill('DIM0508')
  await form.getByRole('button', { name: 'Incluir disciplina' }).click()
  await expect(form).toBeHidden()
  await expect(page.getByTestId('linha-IMD9001')).toBeVisible()
  await expect(page.getByTestId('linha-IMD9001')).toContainText('Optativa')

  // Limite por período: valida a faixa e salva
  await page.getByLabel(/Horas por período/).fill('900')
  await expect(page.locator('#limite-ch-msg')).toContainText('entre 120h e 720h')
  await expect(page.getByRole('button', { name: 'Salvar limite' })).toBeDisabled()
  await page.getByLabel(/Horas por período/).fill('420')
  await page.getByRole('button', { name: 'Salvar limite' }).click()
  await expect(page.getByTestId('limite-atual')).toHaveText('420h')

  // Celular
  await page.getByLabel('Buscar por código ou nome').fill('')
  await page.setViewportSize(CELULAR)
  await expect(page.getByTestId('lista-disciplinas')).toBeVisible()
  await expect(page.getByTestId('aviso-sucesso')).toBeHidden({ timeout: 6000 })
  await page.locator('#titulo-disciplinas').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80))
  await capturar(page, 'e9-celular', { fullPage: false })
  await page.setViewportSize(DESKTOP)

  // Persistência: recarregar não perde nada
  await page.reload()
  await expect(page.getByTestId('limite-atual')).toHaveText('420h')

  // Troca para o aluno Bruno (matriz ES)
  await entrarComo(page, 'bruno')
  await expect(page).not.toHaveURL(/\/matriz/)
  const cat = await page.evaluate(() => window.btiStore.getState().catalogo)
  expect(cat.componentes.DIM0125).toMatchObject({ nome: 'BANCO DE DADOS RELACIONAIS', ch: 60 })
  expect(cat.componentes.DIM0516.arquivada).toBe(true)
  expect(cat.componentes.IMD9001).toMatchObject({ nome: 'TÓPICOS ESPECIAIS EM INTERFACES', ch: 60, preRequisitos: 'DIM0508' })
  expect(cat.matrizes.es.componentes.find((c) => c.codigo === 'IMD9001')).toMatchObject({ natureza: 'optativa' })
  expect(cat.limiteChPeriodo).toBe(420)

  // Contas do aluno: DIM0125 passou de 90h para 60h e DIM0516 (60h) saiu da matriz
  const depois = await progressoDe(page, 'bruno')
  expect(depois.obrigatoria.total).toBe(antes.obrigatoria.total - 30 - 60)
  expect(depois.chMinima).toBe(antes.chMinima)

  // Reflexo na interface do aluno (quando o painel do E5 mostrar as obrigatórias)
  const nomeNovo = page.getByText('Banco de Dados Relacionais').first()
  if (await nomeNovo.count()) await expect(nomeNovo).toBeVisible()
  await expect(page.getByText(/Métodos Formais de Engenharia de Software/)).toHaveCount(0)
})
