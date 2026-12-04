// E7 Caminho de foco (UC 07, UC 08): ênfase, certificados do PES, comparação e reflexo no painel.
import { expect, test } from '@playwright/test'
import { CELULAR, DESKTOP, capturar, entrarComo, resetarDados } from './helpers'

async function progressoNoNavegador(page, alunoId) {
  return page.evaluate(async (id) => {
    const { progressoAluno } = await import('/src/lib/progresso.js')
    const estado = window.btiStore.getState()
    return progressoAluno(estado.alunos[id], estado.catalogo)
  }, alunoId)
}

const alunoNaStore = (page, id) => page.evaluate((id) => window.btiStore.getState().alunos[id], id)

async function irParaCaminho(page) {
  await page.goto('/caminho')
  await expect(page.getByRole('heading', { level: 1, name: 'Caminho de foco' })).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)
  await entrarComo(page, 'bruno')
})

test('Bruno vê ES selecionada, cartões das ênfases e dos 7 certificados com progresso', async ({ page }) => {
  await irParaCaminho(page)
  const es = page.getByTestId('enfase-es')
  await expect(es).toHaveAttribute('data-selecionado', 'true')
  await expect(es).toHaveClass(/border-path-es/)
  await expect(es.getByTestId('selo-selecionado')).toHaveText('Sua ênfase')
  await expect(page.getByTestId('enfase-cc')).toHaveAttribute('data-selecionado', 'false')
  await expect(page.getByTestId('enfase-geral')).toHaveAttribute('data-selecionado', 'false')

  // Percentual e obrigatórias que faltam batem com progressoCaminho
  const p = await page.evaluate(async () => {
    const { progressoCaminho } = await import('/src/lib/progresso.js')
    const e = window.btiStore.getState()
    return progressoCaminho(e.alunos.bruno, { tipo: 'enfase', id: 'cc' }, e.catalogo)
  })
  const cc = page.getByTestId('enfase-cc')
  await expect(cc.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(p.chCumprida))
  await expect(cc).toContainText(`${p.percentual}%`)
  await expect(cc).toContainText(`Obrigatórias que faltam (${p.obrigatoriasFaltando.length})`)
  await expect(cc.getByTestId('enfase-cc-faltam').locator('button[data-codigo]')).toHaveCount(5)
  await expect(cc).toContainText(`e mais ${p.obrigatoriasFaltando.length - 5}`)

  // Certificados: 7 cartões, IA (seguido) primeiro
  const pes = page.getByTestId('secao-pes').locator('article')
  await expect(pes).toHaveCount(7)
  await expect(pes.first()).toHaveAttribute('data-testid', 'pes-inteligência-artificial')
  await expect(pes.first().getByTestId('selo-selecionado')).toHaveText('Seguindo')
  await expect(page.getByTestId('pes-ciência-de-dados')).toContainText('IMD1151')

  // Clicar numa obrigatória que falta abre o detalhe
  await cc.getByTestId('enfase-cc-faltam').locator('button[data-codigo]').first().click()
  await expect(page.getByTestId('detalhe-disciplina')).toBeVisible()
  await page.getByRole('button', { name: 'Fechar detalhe' }).click()

  await capturar(page, 'e7-caminho-bruno', { fullPage: true })
})

test('compara Inteligência Artificial e Ciência de Dados e vê as disciplinas em comum', async ({ page }) => {
  await irParaCaminho(page)
  await page.getByLabel('Comparar Inteligência Artificial').check()
  await expect(page.getByTestId('barra-comparacao')).toContainText('marque mais uma')
  await page.getByLabel('Comparar Ciência de Dados').check()
  await page.getByTestId('barra-comparacao').getByRole('button', { name: 'Comparar' }).click()

  const comp = page.getByTestId('comparacao')
  await expect(comp).toBeVisible()
  await expect(comp.locator('thead th[data-coluna]')).toHaveCount(2)
  const comumIA = comp.getByTestId('comum-pes:inteligência-artificial')
  const comumCD = comp.getByTestId('comum-pes:ciência-de-dados')
  for (const codigo of ['IMD3002', 'IMD3003', 'IMD1112', 'IMD1113']) {
    await expect(comumIA.locator(`[data-codigo="${codigo}"]`)).toHaveAttribute('data-em-comum', 'true')
    await expect(comumCD.locator(`[data-codigo="${codigo}"]`)).toHaveClass(/bg-imd-blue-50/)
  }
  // Exclusivas não repetem as em comum
  await expect(comp.getByTestId('exclusivas-pes:ciência-de-dados').locator('[data-codigo="IMD3002"]')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
  await comp.screenshot({ path: 'e2e/screenshots/e7-comparacao-ia-cd.png', animations: 'disabled' })

  // Seguir Ciência de Dados direto da comparação
  await comp.getByRole('button', { name: 'Seguir o certificado Ciência de Dados' }).click()
  await expect(comp).toContainText('Você segue este certificado')
  expect((await alunoNaStore(page, 'bruno')).certificados).toEqual(['inteligência-artificial', 'ciência-de-dados'])
})

test('seguir Ciência de Dados aparece no painel; deixar de seguir tira', async ({ page }) => {
  await irParaCaminho(page)
  const cd = page.getByTestId('pes-ciência-de-dados')
  await cd.getByRole('button', { name: 'Seguir este certificado' }).click()
  await expect(page.getByTestId('pes-ciência-de-dados')).toHaveAttribute('data-selecionado', 'true')
  // Seguidos vão para o topo
  await expect(page.getByTestId('secao-pes').locator('article').nth(1)).toHaveAttribute('data-testid', /pes-(ciência-de-dados|inteligência-artificial)/)

  await page.getByRole('link', { name: 'Painel' }).first().click()
  await expect(page.getByText('PES · Ciência de Dados')).toBeVisible()
  // IMD1153 (só de Ciência de Dados, optativa da ES) ganha o marcador do PES na lista de optativas
  await page.getByLabel('Buscar optativa').fill('IMD1153')
  await expect(page.getByTestId('lista-optativas').locator('[data-codigo="IMD1153"]')).toHaveClass(/border-l-path-pes/)

  await irParaCaminho(page)
  await page.getByTestId('pes-ciência-de-dados').getByRole('button', { name: 'Deixar de seguir' }).click()
  await page.goto('/')
  await expect(page.getByText('PES · Inteligência Artificial')).toBeVisible()
  await expect(page.getByText('PES · Ciência de Dados')).toHaveCount(0)
})

test('troca de ES para CC com aviso, painel recalculado e persistência após recarregar', async ({ page }) => {
  await irParaCaminho(page)
  await page.getByTestId('enfase-cc').getByRole('button', { name: 'Escolher esta ênfase' }).click()
  const dialog = page.getByTestId('dialog-troca-enfase')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'Trocar para Ênfase em Computação?' })).toBeVisible()
  await expect(dialog.getByTestId('aviso-troca')).toContainText('planejamento será revalidado')

  const sim = await page.evaluate(async () => {
    const { simularTrocaEnfase } = await import('/src/lib/caminhos.js')
    const e = window.btiStore.getState()
    return simularTrocaEnfase(e.alunos.bruno, 'cc', e.catalogo)
  })
  await expect(dialog.getByTestId('impacto-obrigatorias')).toContainText(
    `${sim.antes.obrigatoriasFaltando.length}${sim.depois.obrigatoriasFaltando.length}`,
  )
  await expect(dialog.getByTestId('passam-a-faltar')).toContainText(`(${sim.passamAFaltar.length})`)
  await expect(dialog.getByTestId('deixam-de-faltar')).toContainText(`(${sim.deixamDeFaltar.length})`)
  await capturar(page, 'e7-dialog-troca-enfase')

  // Cancelar não muda nada
  await dialog.getByRole('button', { name: 'Cancelar' }).click()
  expect((await alunoNaStore(page, 'bruno')).matrizId).toBe('es')

  await page.getByTestId('enfase-cc').getByRole('button', { name: 'Escolher esta ênfase' }).click()
  await page.getByTestId('dialog-troca-enfase').getByRole('button', { name: 'Trocar ênfase' }).click()
  await expect(page.getByTestId('dialog-troca-enfase')).toHaveCount(0)
  await expect(page.getByTestId('enfase-cc')).toHaveAttribute('data-selecionado', 'true')
  await expect(page.getByTestId('aviso-caminho')).toContainText('Ênfase alterada para Computação')
  expect((await alunoNaStore(page, 'bruno')).matrizId).toBe('cc')

  // Painel: matriz, chip, marcadores e percentuais coerentes com progressoAluno
  await page.goto('/')
  await expect(page.getByTestId('matriz-aluno')).toContainText('Ênfase em Computação')
  await expect(page.getByText('Ênfase Computação', { exact: true }).first()).toBeVisible()
  const p = await progressoNoNavegador(page, 'bruno')
  await expect(page.getByTestId('indicador-conclusao')).toContainText(`${p.percentual}%`)
  await expect(page.getByTestId('indicador-obrigatorias')).toContainText(`de ${p.obrigatoria.total.toLocaleString('pt-BR')}h`)
  const grade = page.getByTestId('grade-matriz')
  await expect(grade.locator('[class*="border-l-path-cc-marker"]').first()).toBeVisible()
  await expect(grade.locator('[class*="border-l-path-es"]')).toHaveCount(0)

  // Persiste após recarregar
  await page.reload()
  await expect(page.getByTestId('matriz-aluno')).toContainText('Ênfase em Computação')
  await irParaCaminho(page)
  await expect(page.getByTestId('enfase-cc')).toHaveAttribute('data-selecionado', 'true')
  await expect(page.getByTestId('enfase-es')).toHaveAttribute('data-selecionado', 'false')
})

test('no celular os cartões empilham e a comparação rola na horizontal', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await irParaCaminho(page)
  const xs = await page.getByTestId('secao-enfase').locator('article').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x)))
  expect(new Set(xs).size).toBe(1)

  await page.getByLabel('Comparar Inteligência Artificial').check()
  await page.getByLabel('Comparar Ciência de Dados').check()
  await page.getByLabel('Comparar Ênfase em Desenvolvimento de Software').check()
  await page.getByTestId('barra-comparacao').getByRole('button', { name: 'Comparar' }).click()
  await expect(page.getByTestId('comparacao')).toBeVisible()

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(CELULAR.width)
  const rolagem = await page.getByTestId('rolagem-comparacao').evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }))
  expect(rolagem.scroll).toBeGreaterThan(rolagem.client)
  await capturar(page, 'e7-celular-comparacao')

  await page.getByRole('button', { name: 'Fechar comparação' }).click()
  await page.getByTestId('barra-comparacao').getByRole('button', { name: 'Limpar' }).click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await capturar(page, 'e7-celular', { fullPage: true })
})
