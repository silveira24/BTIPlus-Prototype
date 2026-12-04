// E3 Acesso e perfis (UC 01, UC 02): login encenado, verificação de vínculo e troca de perfil.
import { expect, test } from '@playwright/test'
import { CELULAR, capturar, entrarComo, resetarDados } from './helpers'

const ATESTADO = { name: 'atestado-matricula.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 atestado ficticio') }
const ATESTADO_OUTRO_CURSO = { ...ATESTADO, name: 'atestado-outro-curso.pdf' }

const etapa = (page, id) => page.locator(`[data-etapa="${id}"]`)

test.beforeEach(async ({ page }) => {
  await resetarDados(page)
})

test('login mostra conta institucional e "Entrar como…" (desktop e celular)', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('button', { name: 'Entrar com conta institucional' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Entrar como…' })).toBeVisible()
  for (const nome of ['Ana Beatriz Souza Lima', 'Bruno Henrique Carvalho', 'Carla Menezes Duarte', 'Administrador']) {
    await expect(page.getByRole('button', { name: new RegExp(nome) })).toBeVisible()
  }
  await expect(page.getByText('Protótipo acadêmico — dados fictícios')).toBeVisible()
  const largura = await page.locator('main').evaluate((el) => el.getBoundingClientRect().width)
  expect(largura).toBe(400)
  await capturar(page, 'e3-login-desktop')

  await page.setViewportSize(CELULAR)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Entrar com conta institucional' })).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflow).toBe(false)
  await capturar(page, 'e3-login-celular', { fullPage: true })
})

for (const { id, nome, destino } of [
  { id: 'bruno', nome: 'Bruno Henrique Carvalho', destino: /\/$/ },
  { id: 'carla', nome: 'Carla Menezes Duarte', destino: /\/$/ },
  { id: 'admin', nome: 'Administrador', destino: /\/matriz$/ },
]) {
  test(`entra como ${nome} pela lista e sai`, async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('button', { name: new RegExp(nome) }).click()
    await expect(page).toHaveURL(destino)
    await expect(page.getByTestId('perfil-ativo')).toContainText(nome)

    await page.getByRole('button', { name: 'Sair', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)
    expect(await page.evaluate(() => window.btiStore.getState().sessao.perfilId)).toBeNull()
    // O último perfil fica destacado no login
    await expect(page.getByRole('button', { name: new RegExp(nome) })).toContainText('Último acesso')
  })
}

test('entrar com conta institucional encena o redirecionamento e mostra as contas', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Entrar com conta institucional' }).click()
  await expect(page.getByText('Redirecionando para a conta institucional…')).toBeVisible()
  await capturar(page, 'e3-login-redirecionando')
  await expect(page.getByRole('heading', { name: 'Escolha a conta institucional' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Escolha a conta institucional' })).toBeFocused()
  await capturar(page, 'e3-login-conta-institucional')
  await page.getByRole('button', { name: /Bruno Henrique Carvalho/ }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('ana passa pela verificação de vínculo no primeiro acesso e chega ao painel', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: /Ana Beatriz Souza Lima/ }).click()
  await expect(page).toHaveURL(/\/vinculo$/)
  await expect(page.getByRole('heading', { name: 'Verificação de vínculo' })).toBeVisible()
  await capturar(page, 'e3-vinculo-inicio')

  // Qualquer outra rota de aluno volta para /vinculo enquanto o vínculo não for verificado
  await page.goto('/mapa')
  await expect(page).toHaveURL(/\/vinculo$/)

  const enviar = page.getByRole('button', { name: 'Enviar atestado e verificar' })
  await expect(enviar).toBeDisabled()
  await page.getByLabel('Atestado de matrícula').setInputFiles(ATESTADO)
  await expect(page.getByTestId('arquivo-escolhido')).toHaveText('atestado-matricula.pdf')
  await enviar.click()

  await expect(etapa(page, 'leitura')).toHaveAttribute('data-estado', 'andamento')
  await expect(page.getByTestId('etapas-encenadas')).toHaveAttribute('aria-live', 'polite')
  await expect(etapa(page, 'leitura')).toHaveAttribute('data-estado', 'concluida')
  await expect(etapa(page, 'sigaa')).toHaveAttribute('data-estado', 'andamento')
  await capturar(page, 'e3-vinculo-etapas')

  await expect(etapa(page, 'confirmado')).toHaveAttribute('data-estado', 'concluida')
  await expect(page.getByText('Tudo certo, Ana!')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ir para o painel' })).toBeFocused()
  expect(await page.evaluate(() => window.btiStore.getState().alunos.ana.vinculoVerificado)).toBe(true)
  await capturar(page, 'e3-vinculo-concluido')

  await page.getByRole('button', { name: 'Ir para o painel' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Ana Beatriz Souza Lima')

  // Depois de verificado, não pede de novo
  await page.reload()
  await expect(page).toHaveURL(/\/$/)
})

test('atestado de outro curso falha na consulta ao SIGAA e permite tentar de novo', async ({ page }) => {
  await entrarComo(page, 'ana', { verificarVinculo: false })
  await expect(page).toHaveURL(/\/vinculo$/)

  // Pela opção de demonstração
  await page.getByLabel('Atestado de matrícula').setInputFiles(ATESTADO)
  await page.getByLabel('Demonstração: simular atestado de outro curso').check()
  await page.getByRole('button', { name: 'Enviar atestado e verificar' }).click()
  await expect(etapa(page, 'sigaa')).toHaveAttribute('data-estado', 'erro')
  await expect(etapa(page, 'confirmado')).toHaveAttribute('data-estado', 'pendente')
  await expect(page.getByRole('alert')).toHaveText(
    'O atestado é de outro curso (Engenharia Civil). O BTI+ é exclusivo para alunos do BTI.',
  )
  expect(await page.evaluate(() => window.btiStore.getState().alunos.ana.vinculoVerificado)).toBe(false)
  await capturar(page, 'e3-vinculo-erro-outro-curso')

  await page.getByRole('button', { name: 'Tentar com outro arquivo' }).click()
  await expect(page.getByRole('button', { name: 'Enviar atestado e verificar' })).toBeDisabled()
  await expect(page.getByLabel('Demonstração: simular atestado de outro curso')).not.toBeChecked()

  // Pelo nome do arquivo
  await page.getByLabel('Atestado de matrícula').setInputFiles(ATESTADO_OUTRO_CURSO)
  await page.getByRole('button', { name: 'Enviar atestado e verificar' }).click()
  await expect(etapa(page, 'sigaa')).toHaveAttribute('data-estado', 'erro')

  // Ainda sem vínculo: rotas de aluno continuam levando a /vinculo
  await page.goto('/')
  await expect(page).toHaveURL(/\/vinculo$/)
})

test('etapas do vínculo no celular sem rolagem horizontal', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, 'ana', { verificarVinculo: false })
  await expect(page).toHaveURL(/\/vinculo$/)
  await capturar(page, 'e3-vinculo-celular', { fullPage: true })
  await page.getByLabel('Atestado de matrícula').setInputFiles(ATESTADO_OUTRO_CURSO)
  await page.getByRole('button', { name: 'Enviar atestado e verificar' }).click()
  await expect(etapa(page, 'sigaa')).toHaveAttribute('data-estado', 'erro')
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
  await capturar(page, 'e3-vinculo-erro-celular', { fullPage: true })
})

test('trocar de perfil preserva os dados de cada aluno', async ({ page }) => {
  await entrarComo(page, 'bruno')
  await page.evaluate(() =>
    window.btiStore.getState().atualizarAluno('bruno', { atividadesComplementares: [{ descricao: 'Atividade de teste E3', ch: 15 }] }),
  )

  // Troca para a Carla pelo cabeçalho
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: /Carla Menezes Duarte/ }).click()
  await expect(page.getByTestId('perfil-ativo')).toContainText('Carla Menezes Duarte')
  await page.evaluate(() => window.btiStore.getState().atualizarAluno('carla', { matrizId: 'es' }))

  // Admin, depois de volta ao Bruno
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await page.getByRole('button', { name: /Administrador/ }).click()
  await expect(page).toHaveURL(/\/matriz$/)
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await page.getByRole('button', { name: /Bruno Henrique Carvalho/ }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.reload()

  const alunos = await page.evaluate(() => window.btiStore.getState().alunos)
  expect(alunos.bruno.atividadesComplementares).toEqual([{ descricao: 'Atividade de teste E3', ch: 15 }])
  expect(alunos.carla.matrizId).toBe('es')
  const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem('btiplus-store')))
  expect(salvo.state.sessao.perfilId).toBe('bruno')
})

test('admin cai em /matriz e não acessa /vinculo', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: /Administrador/ }).click()
  await expect(page).toHaveURL(/\/matriz$/)
  await page.goto('/vinculo')
  await expect(page).toHaveURL(/\/matriz$/)
})
