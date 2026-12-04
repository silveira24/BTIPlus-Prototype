// E8 Planejamento de semestres (UC 09, UC 10, UC 11): semestres, inclusão/remoção com
// validação de pré/co-requisitos e do limite de CH, aviso de dependentes e persistência.
import { expect, test } from '@playwright/test'
import { CELULAR, DESKTOP, capturar as capturarTela, entrarComo, resetarDados } from './helpers'

// Captura a partir do topo da página (a lista de disponíveis rola a página ao clicar no +)
async function capturar(page, nome, opcoes) {
  await page.evaluate(() => window.scrollTo(0, 0))
  await capturarTela(page, nome, opcoes)
}

const semestre = (page, periodo) => page.getByTestId(`semestre-${periodo}`)
const cartao = (page, periodo, codigo) => semestre(page, periodo).locator(`[data-slot="cartao-planejado"][data-codigo="${codigo}"]`)
const mensagem = (page) => page.getByTestId('mensagem-plano')

async function abrirPlanejamento(page, aluno) {
  await entrarComo(page, aluno)
  await page.goto('/planejamento')
  await expect(page.getByRole('heading', { level: 1, name: 'Planejamento de semestres' })).toBeVisible()
}

async function adicionar(page, codigo, periodo) {
  await page.getByRole('button', { name: `Adicionar ${codigo} a ${periodo}`, exact: true }).click()
}

async function planoNaStore(page, aluno) {
  return page.evaluate((id) => window.btiStore.getState().alunos[id].plano, aluno)
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)
})

test('Bruno monta dois semestres com validação de requisitos, limite de CH e aviso de dependentes', async ({ page }) => {
  await abrirPlanejamento(page, 'bruno')
  await expect(page.getByText('Nenhum semestre planejado')).toBeVisible()

  // Cria 2027.1: vira o semestre-alvo
  await page.getByRole('button', { name: 'Adicionar semestre', exact: true }).click()
  await expect(semestre(page, '2027.1')).toHaveAttribute('data-alvo', 'true')

  // Caminho de foco primeiro na lista, com chip da ênfase
  const lista = page.getByTestId('lista-disponiveis')
  await expect(lista.getByTestId('grupo-caminho').locator('[data-codigo="DIM0501"]')).toContainText('Ênfase ES')
  await expect(lista.locator('[data-codigo="DIM0501"]')).toHaveAttribute('data-liberada', 'true')
  await expect(lista.locator('[data-codigo="DIM0614"] [data-testid="estado-item"]')).toContainText('Falta IMD0043 antes de 2027.1')

  // Disciplina liberada entra
  await adicionar(page, 'DIM0501', '2027.1')
  await expect(cartao(page, '2027.1', 'DIM0501')).toBeVisible()
  await expect(mensagem(page)).toHaveAttribute('data-tipo', 'sucesso')
  await expect(lista.locator('[data-codigo="DIM0501"]')).toHaveCount(0)

  // Disciplina bloqueada não entra: mensagem com o que falta, em região aria-live
  await adicionar(page, 'DIM0614', '2027.1')
  await expect(mensagem(page)).toHaveAttribute('data-tipo', 'erro')
  await expect(mensagem(page)).toContainText('Falta cursar IMD0043 ou equivalente antes de 2027.1')
  await expect(page.getByTestId('mensagens-plano')).toHaveAttribute('aria-live', 'polite')
  await expect(cartao(page, '2027.1', 'DIM0614')).toHaveCount(0)
  await capturar(page, 'e8-inclusao-invalida')

  // Pré-requisito em 2027.1 e a dependente em 2027.2
  await adicionar(page, 'IMD0043', '2027.1')
  await expect(cartao(page, '2027.1', 'IMD0043')).toBeVisible()
  await page.getByRole('button', { name: 'Adicionar semestre', exact: true }).click()
  await expect(semestre(page, '2027.2')).toHaveAttribute('data-alvo', 'true')
  await adicionar(page, 'DIM0614', '2027.2')
  await expect(cartao(page, '2027.2', 'DIM0614')).toBeVisible()
  await expect(cartao(page, '2027.2', 'DIM0614')).toHaveAttribute('data-valido', 'true')
  await expect(semestre(page, '2027.1').getByTestId('ch-semestre')).toHaveText('90h de 480h')
  await capturar(page, 'e8-bruno-dois-semestres')

  // Volta o alvo para 2027.1 e enche até perto do limite (450h)
  await page.getByRole('button', { name: 'Semestre 2027.1: escolher como semestre-alvo' }).click()
  await expect(semestre(page, '2027.1')).toHaveAttribute('data-alvo', 'true')
  for (const c of ['DIM0508', 'DIM0138', 'DIM0549', 'DIM0547', 'DIM0511', 'DIM0548']) {
    await adicionar(page, c, '2027.1')
    await expect(cartao(page, '2027.1', c)).toBeVisible()
  }
  await expect(semestre(page, '2027.1').getByTestId('ch-semestre')).toHaveText('450h de 480h')
  await expect(semestre(page, '2027.1')).toHaveAttribute('data-carga', 'perto')

  // Passar de 480h é bloqueado
  await adicionar(page, 'DIM0124', '2027.1')
  await expect(mensagem(page)).toHaveAttribute('data-tipo', 'erro')
  await expect(mensagem(page)).toContainText('Limite de 480h por semestre excedido')
  await expect(cartao(page, '2027.1', 'DIM0124')).toHaveCount(0)
  await capturar(page, 'e8-limite-perto')

  // Se o admin baixar o limite, o semestre fica acima dele (destructive com o valor real)
  await page.evaluate(() => window.btiStore.getState().definirLimiteChPeriodo(420))
  await expect(semestre(page, '2027.1')).toHaveAttribute('data-carga', 'excedido')
  await expect(semestre(page, '2027.1').getByTestId('aviso-carga')).toHaveText('Limite de 420h por semestre excedido')
  await capturar(page, 'e8-limite-excedido')
  await page.evaluate(() => window.btiStore.getState().definirLimiteChPeriodo(480))
  await expect(semestre(page, '2027.1')).toHaveAttribute('data-carga', 'perto')

  // Remover o pré-requisito de que outra depende: aviso com as afetadas
  await page.getByRole('button', { name: 'Remover IMD0043 de 2027.1' }).click()
  const dialogo = page.getByTestId('dialogo-remocao')
  await expect(dialogo).toBeVisible()
  await expect(dialogo).toContainText('Outras disciplinas dependem de IMD0043')
  await expect(dialogo.getByTestId('lista-afetadas').locator('[data-codigo="DIM0614"]')).toContainText('2027.2')
  await capturar(page, 'e8-aviso-remocao')

  // Cancelar mantém; "Remover mesmo assim" tira e marca a dependente como inválida
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(cartao(page, '2027.1', 'IMD0043')).toBeVisible()
  await page.getByRole('button', { name: 'Remover IMD0043 de 2027.1' }).click()
  await page.getByTestId('dialogo-remocao').getByRole('button', { name: 'Remover mesmo assim' }).click()
  await expect(cartao(page, '2027.1', 'IMD0043')).toHaveCount(0)
  await expect(cartao(page, '2027.2', 'DIM0614')).toHaveAttribute('data-valido', 'false')
  await expect(cartao(page, '2027.2', 'DIM0614').getByTestId('mensagem-invalido')).toContainText('Falta cursar IMD0043 ou equivalente antes de 2027.2')
  await expect(mensagem(page)).toHaveAttribute('data-tipo', 'aviso')
  await capturar(page, 'e8-dependente-invalida', { fullPage: true })

  // O plano sobrevive ao recarregamento
  const antes = await planoNaStore(page, 'bruno')
  await page.reload()
  await expect(cartao(page, '2027.1', 'DIM0501')).toBeVisible()
  await expect(cartao(page, '2027.1', 'DIM0548')).toBeVisible()
  await expect(cartao(page, '2027.2', 'DIM0614')).toHaveAttribute('data-valido', 'false')
  expect(await planoNaStore(page, 'bruno')).toEqual(antes)
})

test('mover entre semestres pelo menu e desfazer a remoção', async ({ page }) => {
  await abrirPlanejamento(page, 'bruno')
  await page.evaluate(() =>
    window.btiStore.getState().definirPlano('bruno', [
      { periodo: '2027.1', disciplinas: ['IMD0043', 'DIM0501'] },
      { periodo: '2027.2', disciplinas: ['DIM0614'] },
    ]),
  )
  // Mover o pré-requisito para o mesmo semestre da dependente deixa a dependente inválida (com aviso)
  await page.getByRole('button', { name: 'Mover IMD0043 para outro semestre' }).click()
  await page.getByRole('menuitem', { name: '2027.2' }).click()
  await expect(cartao(page, '2027.2', 'IMD0043')).toBeVisible()
  await expect(cartao(page, '2027.2', 'DIM0614')).toHaveAttribute('data-valido', 'false')
  await expect(mensagem(page)).toHaveAttribute('data-tipo', 'aviso')
  await mensagem(page).getByRole('button', { name: 'Desfazer' }).click()
  await expect(cartao(page, '2027.1', 'IMD0043')).toBeVisible()
  await expect(cartao(page, '2027.2', 'DIM0614')).toHaveAttribute('data-valido', 'true')

  // Mover a dependente para antes do pré-requisito é bloqueado
  await page.getByRole('button', { name: 'Mover DIM0614 para outro semestre' }).click()
  await page.getByRole('menuitem', { name: '2027.1' }).click()
  await expect(mensagem(page)).toHaveAttribute('data-tipo', 'erro')
  await expect(cartao(page, '2027.2', 'DIM0614')).toBeVisible()

  // Arrastar da lista para a coluna também inclui (alternativa ao botão +)
  await page.getByRole('button', { name: 'Semestre 2027.2: escolher como semestre-alvo' }).click()
  const item = page.getByTestId('lista-disponiveis').locator('[data-slot="item-disponivel"][data-codigo="DIM0508"]')
  await item.dragTo(semestre(page, '2027.1'))
  await expect(cartao(page, '2027.1', 'DIM0508')).toBeVisible()
})

test('Carla vê o plano 2027.1 dela e planeja até o fim do curso', async ({ page }) => {
  await abrirPlanejamento(page, 'carla')
  for (const c of ['DIM0124', 'DIM0605', 'DIM0606', 'IMD3004']) await expect(cartao(page, '2027.1', c)).toBeVisible()
  await expect(cartao(page, '2027.1', 'DIM0605')).toHaveClass(/border-dashed/)
  await expect(cartao(page, '2027.1', 'DIM0605')).toContainText('Ênfase CC')
  await expect(page.getByTestId('conclusao-plano')).toContainText('Plano conclui o curso em 2027.1')

  // Recomeça do zero: remover semestre com disciplinas pede confirmação
  await page.getByRole('button', { name: 'Remover semestre 2027.1' }).click()
  await expect(page.getByTestId('dialogo-remocao')).toContainText('Remover o semestre 2027.1?')
  await page.getByTestId('dialogo-remocao').getByRole('button', { name: 'Remover semestre' }).click()
  await expect(semestre(page, '2027.1')).toHaveCount(0)
  await expect(page.getByTestId('conclusao-plano')).toContainText('Faltam 3 obrigatórias não planejadas')

  // Planeja as obrigatórias que faltam, criando semestres quando o atual não comporta
  await page.getByRole('button', { name: 'Adicionar semestre', exact: true }).click()
  let periodo = '2027.1'
  for (let tentativas = 0; tentativas < 20; tentativas++) {
    const conclusao = page.getByTestId('conclusao-plano')
    if ((await conclusao.getAttribute('data-conclui')) === 'true') break
    const faltando = await page.evaluate(async () => {
      const { projetarPlano } = await import('/src/pages/planejamento/regras.js')
      const s = window.btiStore.getState()
      return projetarPlano(s.alunos.carla, s.catalogo).obrigatoriasFaltando
    })
    let incluiu = false
    for (const c of faltando) {
      await adicionar(page, c, periodo)
      await expect(mensagem(page)).toBeVisible()
      if ((await mensagem(page).getAttribute('data-tipo')) === 'sucesso') incluiu = true
    }
    if (!incluiu) {
      await page.getByRole('button', { name: 'Adicionar semestre', exact: true }).click()
      periodo = await page.locator('[data-alvo="true"]').getAttribute('data-periodo')
    }
  }
  await expect(page.getByTestId('conclusao-plano')).toHaveAttribute('data-conclui', 'true')
  await expect(page.getByTestId('conclusao-plano')).toContainText(/Plano conclui o curso em 20\d\d\.[12]/)
  await expect(page.getByTestId('obrigatorias-restantes')).toHaveText('0h')
  await capturar(page, 'e8-carla-plano-completo', { fullPage: true })

  await page.reload()
  await expect(page.getByTestId('conclusao-plano')).toHaveAttribute('data-conclui', 'true')
})

test('sugerir próximo semestre preenche o alvo com obrigatórias liberadas até o limite', async ({ page }) => {
  await abrirPlanejamento(page, 'bruno')
  await page.getByRole('button', { name: 'Adicionar semestre', exact: true }).click()
  await page.getByRole('button', { name: 'Sugerir próximo semestre' }).click()
  await expect(mensagem(page)).toHaveAttribute('data-tipo', 'sucesso')
  const plano = await planoNaStore(page, 'bruno')
  expect(plano[0].disciplinas.length).toBeGreaterThan(3)
  const ch = await page.evaluate((codigos) => codigos.reduce((s, c) => s + window.btiStore.getState().catalogo.componentes[c].ch, 0), plano[0].disciplinas)
  expect(ch).toBeLessThanOrEqual(480)
  await expect(semestre(page, '2027.1').locator('[data-valido="false"]')).toHaveCount(0)
})

test('no celular: semestres com rolagem por snap e disponíveis em aba, sem rolagem da página', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await abrirPlanejamento(page, 'bruno')
  await page.evaluate(() =>
    window.btiStore.getState().definirPlano('bruno', [
      { periodo: '2027.1', disciplinas: ['IMD0043', 'DIM0501', 'DIM0508', 'DIM0138'] },
      { periodo: '2027.2', disciplinas: ['DIM0614', 'DIM0549'] },
    ]),
  )
  await expect(semestre(page, '2027.1')).toBeVisible()
  const larguraPagina = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(larguraPagina).toBeLessThanOrEqual(CELULAR.width)
  await expect(page.getByTestId('lista-disponiveis')).toBeHidden()
  await capturar(page, 'e8-celular-topo')
  await page.getByRole('tablist').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 72))
  await capturarTela(page, 'e8-celular-semestres')

  // Botões com pelo menos 44px
  const remover = page.getByRole('button', { name: 'Remover DIM0501 de 2027.1' })
  const caixa = await remover.boundingBox()
  expect(caixa.width).toBeGreaterThanOrEqual(44)
  expect(caixa.height).toBeGreaterThanOrEqual(44)

  await page.getByRole('tab', { name: /Disponíveis/ }).click()
  await expect(page.getByTestId('lista-disponiveis')).toBeVisible()
  const mais = page.getByRole('button', { name: 'Adicionar DIM0547 a 2027.1', exact: true })
  expect((await mais.boundingBox()).height).toBeGreaterThanOrEqual(44)
  await mais.click()
  await expect(mensagem(page)).toContainText('DIM0547 incluída em 2027.1')
  await capturarTela(page, 'e8-celular-disponiveis')
})
