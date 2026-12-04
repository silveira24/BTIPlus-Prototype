// E5 Painel de progresso (UC 05): números, grade da matriz, filtros, detalhe da disciplina e estado vazio.
import { expect, test } from '@playwright/test'
import { CELULAR, DESKTOP, capturar, entrarComo, resetarDados } from './helpers'

// Calcula progressoAluno no navegador (módulo servido pelo Vite) com os dados da store
async function progressoNoNavegador(page, alunoId) {
  return page.evaluate(async (id) => {
    const { progressoAluno } = await import('/src/lib/progresso.js')
    const estado = window.btiStore.getState()
    return progressoAluno(estado.alunos[id], estado.catalogo)
  }, alunoId)
}

const ch = (h) => `${h.toLocaleString('pt-BR')}h`

async function conferirIndicadores(page, p) {
  await expect(page.getByTestId('indicador-conclusao')).toContainText(`${p.percentual}%`)
  await expect(page.getByTestId('indicador-conclusao')).toContainText(`${p.chTotal.toLocaleString('pt-BR')} de ${ch(p.chMinima)}`)
  await expect(page.getByTestId('indicador-obrigatorias')).toContainText(ch(p.obrigatoria.cumprida))
  await expect(page.getByTestId('indicador-obrigatorias')).toContainText(`de ${ch(p.obrigatoria.total)}`)
  await expect(page.getByTestId('indicador-optativas')).toContainText(ch(p.optativa.cumprida))
  await expect(page.getByTestId('complementar-concluida')).toHaveText(ch(p.complementar.cumprida))
  await expect(page.getByTestId('complementar-pendente')).toHaveText(ch(Math.max(0, p.complementar.minima - p.complementar.cumprida)))
  await expect(page.getByTestId('em-andamento').locator('[data-slot="course-card"]')).toHaveCount(p.emAndamento.length)
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)
})

test('painel do Bruno: números batem com o histórico, aviso de histórico e selo por equivalência', async ({ page }) => {
  await entrarComo(page, 'bruno')
  await expect(page.getByRole('heading', { level: 1, name: 'Olá, Bruno' })).toBeVisible()
  await expect(page.getByTestId('matriz-aluno')).toContainText('Ênfase em Desenvolvimento de Software')

  const p = await progressoNoNavegador(page, 'bruno')
  expect(p.percentual).toBe(47)
  await conferirIndicadores(page, p)

  // Sincronização de 12/08/2026 (> 90 dias): aviso com link para o histórico
  const aviso = page.getByTestId('aviso-historico')
  await expect(aviso).toContainText('Seu histórico pode estar desatualizado')
  await expect(aviso.getByRole('link', { name: 'Atualizar histórico' })).toHaveAttribute('href', '/historico')

  // Grade com os 7 níveis e as 36 obrigatórias da ênfase
  const grade = page.getByTestId('grade-matriz')
  await expect(grade.locator('[data-nivel]')).toHaveCount(7)
  await expect(grade.locator('[data-slot="course-card"]')).toHaveCount(36)
  await expect(grade.locator('[data-nivel="1"] header')).toContainText('270h')

  // IMD1012 cursada cumpre IMD0012 por equivalência
  const imd0012 = grade.locator('[data-codigo="IMD0012"]')
  await expect(imd0012).toHaveAttribute('data-situacao', 'aprovada')
  await expect(imd0012.getByTestId('selo-equivalencia')).toHaveText('por equivalência (IMD1012)')

  // Caminho de foco: obrigatória da ênfase com marcador ES; IMD3002 (certificado IA) com marcador PES
  await expect(grade.locator('[data-codigo="DIM0501"]')).toHaveClass(/border-l-path-es/)
  await expect(grade.locator('[data-codigo="IMD0029"]')).not.toHaveClass(/border-l-path/)
  await expect(page.getByTestId('lista-optativas').locator('[data-codigo="IMD3002"]')).toHaveClass(/border-l-path-pes/)

  await capturar(page, 'e5-painel-bruno-desktop', { fullPage: true })
})

test('filtros por situação e tipo se aplicam à grade e à lista de optativas', async ({ page }) => {
  await entrarComo(page, 'bruno')
  const grade = page.getByTestId('grade-matriz')
  const filtros = page.getByTestId('filtros-matriz')

  await filtros.getByRole('button', { name: /Bloqueada/ }).click()
  const cartoes = grade.locator('[data-slot="course-card"]')
  await expect(cartoes).toHaveCount(4)
  for (const s of await cartoes.evaluateAll((els) => els.map((e) => e.dataset.situacao))) expect(s).toBe('bloqueada')
  const optativas = page.getByTestId('lista-optativas').locator('[data-slot="course-card"]')
  for (const s of await optativas.evaluateAll((els) => els.map((e) => e.dataset.situacao))) expect(s).toBe('bloqueada')

  // Em andamento + Bloqueada
  await filtros.getByRole('button', { name: /Em andamento/ }).click()
  await expect(cartoes).toHaveCount(8)

  // Só optativas: a grade some, a lista fica
  await filtros.getByRole('button', { name: 'Limpar filtros' }).click()
  await filtros.getByRole('button', { name: 'Optativas', exact: true }).click()
  await expect(grade).toHaveCount(0)
  await expect(page.getByTestId('lista-optativas')).toBeVisible()

  // Só obrigatórias: a lista some
  await filtros.getByRole('button', { name: 'Obrigatórias', exact: true }).click()
  await expect(page.getByTestId('lista-optativas')).toHaveCount(0)
  await expect(grade.locator('[data-slot="course-card"]')).toHaveCount(36)

  // Só do caminho de foco
  await filtros.getByRole('button', { name: 'Todas', exact: true }).click()
  await filtros.getByRole('button', { name: 'Só do meu caminho de foco' }).click()
  const classes = await grade.locator('[data-slot="course-card"]').evaluateAll((els) => els.map((e) => e.className))
  expect(classes.length).toBeGreaterThan(0)
  for (const c of classes) expect(c).toMatch(/border-l-path/)

  // Busca na lista de optativas
  await filtros.getByRole('button', { name: 'Limpar filtros' }).click()
  await page.getByLabel('Buscar optativa').fill('aprendizado de maquina')
  await expect(page.getByTestId('lista-optativas').locator('[data-codigo="IMD3002"]')).toBeVisible()
})

test('detalhe de disciplina bloqueada mostra o que falta, requisitos, o que libera e caminho', async ({ page }) => {
  await entrarComo(page, 'bruno')
  // Mensagem esperada calculada com as funções da lib
  const esperado = await page.evaluate(async () => {
    const { analisarRequisitos } = await import('/src/lib/progresso.js')
    const { descreverFaltantes } = await import('/src/lib/requisitos.js')
    const estado = window.btiStore.getState()
    return descreverFaltantes(analisarRequisitos('DIM0124', estado.alunos.bruno, estado.catalogo).faltaPre)
  })
  expect(esperado).toMatch(/^Falta cursar /)

  await page.getByTestId('grade-matriz').locator('[data-codigo="DIM0124"]').click()
  const detalhe = page.getByTestId('detalhe-disciplina')
  await expect(detalhe).toBeVisible()
  await expect(detalhe.getByRole('heading', { name: /DIM0124|Banco/ }).or(detalhe.getByText('DIM0124').first())).toBeVisible()
  await expect(detalhe.getByTestId('resumo-situacao')).toHaveAttribute('data-situacao', 'bloqueada')
  await expect(detalhe.getByTestId('resumo-situacao')).toContainText(esperado)
  await expect(detalhe.getByRole('heading', { name: 'Pré-requisitos' })).toBeVisible()
  await expect(detalhe.getByRole('heading', { name: 'Libera' })).toBeVisible()
  await expect(detalhe.getByTestId('caminhos-disciplina')).toContainText('Desenvolvimento de Software')
  await capturar(page, 'e5-detalhe-desktop')

  // Navega para um pré-requisito e volta
  const pre = detalhe.locator('button[data-codigo]').first()
  const codigoPre = await pre.getAttribute('data-codigo')
  await pre.click()
  await expect(detalhe.getByText(codigoPre).first()).toBeVisible()
  await detalhe.getByRole('button', { name: 'Voltar' }).click()
  await expect(detalhe.getByTestId('resumo-situacao')).toHaveAttribute('data-situacao', 'bloqueada')

  // IMD0012 por equivalência: tentativa aparece como IMD1012
  await detalhe.getByRole('button', { name: 'Fechar detalhe' }).click()
  await expect(detalhe).toHaveCount(0)
  await page.getByTestId('grade-matriz').locator('[data-codigo="IMD0012"]').click()
  await expect(detalhe.getByTestId('resumo-situacao')).toContainText('Cumprida por equivalência (IMD1012)')
  await expect(detalhe.getByTestId('tentativas')).toContainText('IMD1012')
})

test('painel da Carla: números diferentes, sem aviso de histórico, planejadas e em andamento', async ({ page }) => {
  await entrarComo(page, 'carla')
  await expect(page.getByRole('heading', { level: 1, name: 'Olá, Carla' })).toBeVisible()
  const p = await progressoNoNavegador(page, 'carla')
  expect(p.percentual).toBe(85)
  await conferirIndicadores(page, p)
  await expect(page.getByTestId('aviso-historico')).toHaveCount(0)

  const grade = page.getByTestId('grade-matriz')
  await expect(grade.locator('[data-codigo="DIM0605"]')).toHaveAttribute('data-situacao', 'planejada')
  await expect(grade.locator('[data-codigo="DIM0437"]')).toHaveAttribute('data-situacao', 'andamento')
  await expect(grade.locator('[data-codigo="DIM0605"]')).toHaveClass(/border-l-path-cc-marker/)
  // Optativas cursadas aparecem por padrão
  await expect(page.getByTestId('lista-optativas').locator('[data-codigo="IMD3003"]')).toHaveAttribute('data-situacao', 'aprovada')

  await capturar(page, 'e5-painel-carla-desktop', { fullPage: true })
})

test('no celular os indicadores empilham e a página não rola na horizontal', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, 'bruno')
  await expect(page.getByTestId('grade-matriz')).toBeVisible()
  const larguraPagina = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(larguraPagina).toBeLessThanOrEqual(CELULAR.width)

  const caixas = await page.locator('[data-slot="stat-card"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().x))
  expect(new Set(caixas.map(Math.round)).size).toBe(1) // todos na mesma coluna
  await capturar(page, 'e5-painel-celular', { fullPage: true })
})

test('aluna sem histórico vê o estado vazio com link para enviar o histórico', async ({ page }) => {
  await entrarComo(page, 'ana')
  await expect(page.getByRole('heading', { level: 1, name: 'Olá, Ana' })).toBeVisible()
  const vazio = page.locator('[data-slot="empty-state"]')
  await expect(vazio).toContainText('Envie seu histórico para ver seu progresso')
  await expect(vazio.getByRole('link', { name: 'Enviar histórico' })).toHaveAttribute('href', '/historico')
  await expect(page.getByTestId('grade-matriz')).toHaveCount(0)
  await expect(page.getByTestId('aviso-historico')).toHaveCount(0)
  await capturar(page, 'e5-vazio-desktop')
})
