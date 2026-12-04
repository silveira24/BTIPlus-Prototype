// E6 Mapa de pré-requisitos (UC 06): grafo da matriz, seleção e "o que falta".
import { expect, test } from '@playwright/test'
import { CELULAR, capturar, entrarComo, resetarDados } from './helpers'

const no = (page, codigo) => page.locator(`[data-testid="no-disciplina"][data-codigo="${codigo}"]`)

// Calcula no navegador, com as funções do app, o que falta para cursar `codigo`
async function faltaNoNavegador(page, codigo) {
  return page.evaluate(async (codigo) => {
    const { analisarRequisitos } = await import('/src/lib/progresso.js')
    const { descreverFaltantes } = await import('/src/lib/requisitos.js')
    const estado = window.btiStore.getState()
    const aluno = estado.alunos[estado.sessao.perfilId]
    const r = analisarRequisitos(codigo, aluno, estado.catalogo)
    return { preOk: r.preOk, grupo: r.faltaPre[0] || [], mensagem: descreverFaltantes(r.faltaPre) }
  }, codigo)
}

async function abrirMapa(page, perfilId) {
  await entrarComo(page, perfilId)
  await page.goto('/mapa')
  await expect(page.getByRole('heading', { level: 1, name: 'Mapa de pré-requisitos' })).toBeVisible()
  await expect(page.getByTestId('no-disciplina').first()).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await resetarDados(page)
})

test('bruno vê o grafo da matriz com nós de várias situações', async ({ page }) => {
  await abrirMapa(page, 'bruno')
  const esperado = await page.evaluate(async () => {
    const { disciplinasDaMatriz } = await import('/src/lib/progresso.js')
    const estado = window.btiStore.getState()
    return disciplinasDaMatriz('es', estado.catalogo).filter((d) => d.natureza === 'obrigatoria').length
  })
  await expect(page.getByTestId('no-disciplina')).toHaveCount(esperado)
  for (const s of ['aprovada', 'andamento', 'liberada', 'bloqueada']) {
    expect(await page.locator(`[data-testid="no-disciplina"][data-situacao="${s}"]`).count()).toBeGreaterThan(0)
  }
  // A situação calculada é a mesma do lib/progresso
  await expect(no(page, 'DIM0516')).toHaveAttribute('data-situacao', 'bloqueada')
  await expect(no(page, 'IMD0038')).toHaveAttribute('data-situacao', 'andamento')
  // Legenda, controles e fundo com pontos
  await expect(page.getByTestId('legenda-mapa')).toBeVisible()
  await expect(page.locator('.react-flow__controls')).toBeVisible()
  await expect(page.locator('.react-flow__background')).toBeVisible()
  // Arestas de pré-requisito (contínuas) e de co-requisito (tracejadas)
  expect(await page.locator('.react-flow__edge').count()).toBeGreaterThan(20)
  const tracejadas = await page.locator('.react-flow__edge-path').evaluateAll((els) =>
    els.filter((e) => (e.style.strokeDasharray || '').length > 0).length,
  )
  expect(tracejadas).toBeGreaterThan(0) // DIM0504 tem co-requisito IMD0040
  await capturar(page, 'e6-mapa-bruno')
})

test('clicar em uma disciplina bloqueada mostra exatamente o que falta', async ({ page }) => {
  await abrirMapa(page, 'bruno')

  // DIM0516 (Métodos Formais) exige DIM0505, que exige IMD0038 (em andamento)
  await no(page, 'DIM0516').click()
  const painel = page.getByTestId('painel-disciplina')
  await expect(painel).toHaveAttribute('data-codigo', 'DIM0516')
  const calculado = await faltaNoNavegador(page, 'DIM0516')
  expect(calculado.preOk).toBe(false)
  await expect(painel.getByTestId('falta-mensagem')).toHaveText(calculado.mensagem)
  const itens = await painel.getByTestId('falta-item').evaluateAll((els) => els.map((e) => e.dataset.codigo))
  expect(itens.sort()).toEqual([...calculado.grupo].sort())
  expect(itens).toEqual(['DIM0505'])
  await expect(painel.getByTestId('cadeia-item').filter({ hasText: 'IMD0038' })).toBeVisible()
  await expect(painel.getByTestId('falta-andamento')).toContainText('IMD0038')
  await expect(no(page, 'DIM0516')).toHaveAttribute('aria-pressed', 'true')
  await capturar(page, 'e6-selecao-bloqueada')

  // DIM0614 (Programação Distribuída): falta IMD0043, que já está liberada
  await no(page, 'DIM0614').click()
  const calc2 = await faltaNoNavegador(page, 'DIM0614')
  await expect(painel.getByTestId('falta-mensagem')).toHaveText(calc2.mensagem)
  expect(await painel.getByTestId('falta-item').evaluateAll((els) => els.map((e) => e.dataset.codigo))).toEqual(calc2.grupo)
  await expect(painel.getByTestId('proximo-semestre')).toContainText('IMD0043')

  // Todas as bloqueadas: o painel bate com analisarRequisitos
  const bloqueadas = await page
    .locator('[data-testid="no-disciplina"][data-situacao="bloqueada"]')
    .evaluateAll((els) => els.map((e) => e.dataset.codigo))
  for (const codigo of bloqueadas) {
    await no(page, codigo).click()
    await expect(painel).toHaveAttribute('data-codigo', codigo)
    const c = await faltaNoNavegador(page, codigo)
    await expect(painel.getByTestId('falta-mensagem')).toHaveText(c.mensagem)
  }
})

test('selecionar destaca a cadeia e esmaece o resto; clicar no fundo limpa', async ({ page }) => {
  await abrirMapa(page, 'bruno')
  await no(page, 'IMD0039').click()
  await expect(no(page, 'IMD0039')).toHaveAttribute('aria-pressed', 'true')
  // Pré-requisitos, recursivamente: IMD0029 ← IMD0012 ← IMD1004
  for (const c of ['IMD0029', 'IMD0012', 'IMD1004']) await expect(no(page, c)).toHaveAttribute('data-esmaecido', 'false')
  // O que ela libera
  await expect(no(page, 'DIM0549')).toHaveAttribute('data-esmaecido', 'false')
  // Não relacionadas
  for (const c of ['IMD0017', 'IMD0018', 'DIM0125']) {
    await expect(no(page, c)).toHaveAttribute('data-esmaecido', 'true')
    // A opacidade tem transição: espera ela terminar
    await expect
      .poll(async () => Number(await no(page, c).evaluate((e) => getComputedStyle(e.closest('.react-flow__node')).opacity)))
      .toBeCloseTo(0.3, 1)
  }
  // Arestas destacadas em imd-blue
  const azuis = await page.locator('.react-flow__edge-path').evaluateAll((els) =>
    els.filter((e) => e.style.stroke === 'rgb(3, 78, 162)' || e.style.stroke === '#034EA2').length,
  )
  expect(azuis).toBeGreaterThanOrEqual(3)
  await expect(page.getByTestId('painel-disciplina').getByTestId('libera-item').filter({ hasText: 'DIM0549' })).toBeVisible()

  await page.locator('.react-flow__pane').click({ position: { x: 10, y: 10 } })
  await expect(page.getByTestId('painel-disciplina')).toHaveCount(0)
  await expect(page.locator('[data-testid="no-disciplina"][data-esmaecido="true"]')).toHaveCount(0)
})

test('teclado: Tab chega aos nós e Enter seleciona', async ({ page }) => {
  await abrirMapa(page, 'bruno')
  const alvo = no(page, 'DIM0505')
  await expect(alvo).toHaveAttribute('tabindex', '0')
  await expect(alvo).toHaveAttribute('aria-label', /DIM0505 .+, Bloqueada/)
  await alvo.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('painel-disciplina')).toHaveAttribute('data-codigo', 'DIM0505')
})

test('carla vê a matriz de Computação, com nó "ou" e o que falta', async ({ page }) => {
  await abrirMapa(page, 'carla')
  await expect(no(page, 'DIM0606')).toBeVisible()
  for (const s of ['aprovada', 'andamento', 'planejada']) {
    expect(await page.locator(`[data-testid="no-disciplina"][data-situacao="${s}"]`).count()).toBeGreaterThan(0)
  }
  // EST0323 exige MAT0311 (cumprida por IMD0024) ou MAT0005 etc.: as alternativas se juntam num nó "ou"
  await expect(page.locator('[data-testid="no-juncao"][data-rotulo="ou"]')).toHaveCount(1)
  await capturar(page, 'e6-mapa-carla')

  await no(page, 'DIM0605').click()
  const painel = page.getByTestId('painel-disciplina')
  await expect(painel).toHaveAttribute('data-codigo', 'DIM0605')
  await expect(painel.getByTestId('requisito-item').filter({ hasText: 'DIM0549' })).toBeVisible()
})

test('ana (matriz geral) também tem mapa', async ({ page }) => {
  await abrirMapa(page, 'ana')
  expect(await page.getByTestId('no-disciplina').count()).toBeGreaterThan(15)
  await no(page, 'IMD0029').click()
  const c = await faltaNoNavegador(page, 'IMD0029')
  await expect(page.getByTestId('falta-mensagem')).toHaveText(c.mensagem)
})

test('no celular o detalhe abre em gaveta', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await abrirMapa(page, 'bruno')
  await expect(page.getByTestId('legenda-mapa')).toBeVisible()
  await capturar(page, 'e6-mapa-celular')
  await no(page, 'IMD1003').click()
  const gaveta = page.getByRole('dialog')
  await expect(gaveta.getByTestId('painel-disciplina')).toBeVisible()
  await capturar(page, 'e6-painel-celular')
})
