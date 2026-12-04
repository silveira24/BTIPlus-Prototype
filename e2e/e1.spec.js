// E1 Fundação do app: rotas, layout, perfis e persistência da store.
import { expect, test } from '@playwright/test'
import { CELULAR, capturar, entrarComo, listarAlunos, resetarDados } from './helpers'

const ROTAS_ALUNO = [
  { caminho: '/', item: 'Painel', arquivo: 'painel' },
  { caminho: '/mapa', item: 'Mapa', arquivo: 'mapa' },
  { caminho: '/caminho', item: 'Caminho de foco', arquivo: 'caminho' },
  { caminho: '/planejamento', item: 'Planejamento', arquivo: 'planejamento' },
  { caminho: '/historico', item: 'Histórico', arquivo: 'historico' },
]

let aluno

test.beforeEach(async ({ page }) => {
  await resetarDados(page)
  ;[aluno] = await listarAlunos(page)
})

test('sem sessão, qualquer rota leva ao login', async ({ page }) => {
  await page.goto('/planejamento')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText('Entrar como…')).toBeVisible()
  await capturar(page, 'e1-login-desktop')
})

test('aluno navega por todas as rotas pela barra lateral', async ({ page }) => {
  await entrarComo(page, aluno.id)
  await expect(page).toHaveURL(/\/$/)
  const nav = page.getByRole('navigation', { name: 'Navegação principal' })

  for (const rota of ROTAS_ALUNO) {
    await nav.getByRole('link', { name: rota.item, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${rota.caminho}$`))
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(nav.getByRole('link', { name: rota.item, exact: true })).toHaveAttribute('aria-current', 'page')
    if (rota.arquivo === 'painel') await capturar(page, 'e1-painel-desktop', { fullPage: true })
    if (rota.arquivo === 'mapa') await capturar(page, 'e1-mapa-desktop')
  }

  // A fonte Hind está aplicada
  const fonte = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  expect(fonte).toContain('Hind')
  expect(await page.evaluate(() => document.fonts.check('16px Hind'))).toBe(true)
})

test('dado gravado na store sobrevive ao recarregamento', async ({ page }) => {
  await entrarComo(page, aluno.id)
  await page.evaluate((id) => window.btiStore.getState().atualizarAluno(id, { nome: 'Nome Persistido Teste' }), aluno.id)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Nome Persistido Teste')

  await page.reload()
  await expect(page.getByTestId('perfil-ativo')).toContainText('Nome Persistido Teste')
  const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem('btiplus-store')))
  expect(salvo.state.alunos[aluno.id].nome).toBe('Nome Persistido Teste')
  expect(salvo.state.sessao.perfilId).toBe(aluno.id)
})

test('admin vê "Matriz" e o aluno não', async ({ page }) => {
  await entrarComo(page, aluno.id)
  const nav = page.getByRole('navigation', { name: 'Navegação principal' })
  await expect(nav.getByRole('link', { name: 'Painel', exact: true })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Matriz', exact: true })).toHaveCount(0)
  await page.goto('/matriz')
  await expect(page).toHaveURL(/\/$/)

  await entrarComo(page, 'admin')
  await expect(page).toHaveURL(/\/matriz$/)
  await expect(nav.getByRole('link', { name: 'Matriz', exact: true })).toBeVisible()
  await expect(page.getByTestId('perfil-ativo')).toContainText('Administrador')
  await page.goto('/mapa')
  await expect(page).toHaveURL(/\/matriz$/)
  await capturar(page, 'e1-matriz-admin-desktop')
})

test('trocar perfil volta ao login e entra pela lista "Entrar como…"', async ({ page }) => {
  await entrarComo(page, aluno.id)
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: /Administrador/ }).click()
  await expect(page).toHaveURL(/\/matriz$/)
})

test('restaurar dados de demonstração pede confirmação e desfaz alterações', async ({ page }) => {
  await entrarComo(page, aluno.id)
  await page.evaluate((id) => window.btiStore.getState().atualizarAluno(id, { nome: 'Nome Alterado' }), aluno.id)
  await page.getByRole('button', { name: 'Restaurar dados de demonstração' }).click()
  const dialogo = page.getByRole('dialog')
  await expect(dialogo).toBeVisible()
  await capturar(page, 'e1-restaurar-dialog-desktop')
  await dialogo.getByRole('button', { name: 'Restaurar dados' }).click()
  await expect(page).toHaveURL(/\/login$/)
  const [restaurado] = await listarAlunos(page)
  expect(restaurado.nome).toBe(aluno.nome)
})

test('no celular a barra lateral vira gaveta', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, aluno.id)
  await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeHidden()
  await capturar(page, 'e1-painel-celular')

  await page.getByRole('button', { name: 'Abrir menu de navegação' }).click()
  const gaveta = page.getByRole('dialog')
  await expect(gaveta.getByRole('link', { name: 'Planejamento', exact: true })).toBeVisible()
  await capturar(page, 'e1-menu-celular')
  await gaveta.getByRole('link', { name: 'Planejamento', exact: true }).click()
  await expect(page).toHaveURL(/\/planejamento$/)
  await expect(gaveta).toBeHidden()

  await page.goto('/login')
  await capturar(page, 'e1-login-celular')
})
