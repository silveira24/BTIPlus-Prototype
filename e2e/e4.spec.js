// E4 Histórico acadêmico (UC 03, UC 04): consentimento LGPD, envio simulado do PDF,
// revisão das alterações e sincronização refletida no progresso.
import { expect, test } from '@playwright/test'
import { CELULAR, capturar, entrarComo, resetarDados } from './helpers'

const PDF = { name: 'historico-sigaa.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 historico ficticio') }
const PDF_NAO_AUTENTICADO = { ...PDF, name: 'historico-nao-autenticado.pdf' }
const ERRO =
  'Não encontramos o código de autenticação do SIGAA neste documento. Emita o histórico pelo SIGAA (Ensino → Emitir Histórico) e envie o PDF original.'

const etapa = (page, id) => page.locator(`[data-etapa="${id}"]`)

// Progresso calculado com a mesma função que o painel usa (lib/progresso.js)
async function progressoNaStore(page, alunoId) {
  return page.evaluate(async (id) => {
    const { progressoAluno } = await import('/src/lib/progresso.js')
    const estado = window.btiStore.getState()
    return progressoAluno(estado.alunos[id], estado.catalogo)
  }, alunoId)
}

const aluno = (page, id) => page.evaluate((i) => window.btiStore.getState().alunos[i], id)

test.beforeEach(async ({ page }) => {
  await resetarDados(page)
})

test('ana aceita o termo, carrega o histórico de exemplo, revisa e confirma', async ({ page }) => {
  await entrarComo(page, 'ana')
  await page.goto('/historico')

  // Termo LGPD antes de qualquer envio
  await expect(page.getByRole('heading', { name: 'Termo de consentimento (LGPD)' })).toBeVisible()
  await expect(page.getByTestId('ultima-sincronizacao')).toHaveText('Nunca sincronizado')
  await expect(page.getByText('Nenhum histórico enviado')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Carregar histórico de exemplo' })).toHaveCount(0)
  expect((await progressoNaStore(page, 'ana')).percentual).toBe(0)
  await capturar(page, 'e4-termo-lgpd', { fullPage: true })

  await page.getByRole('button', { name: 'Aceitar e continuar' }).click()
  const depoisAceite = await aluno(page, 'ana')
  expect(depoisAceite.consentimentoLGPD).toBe(true)
  expect(depoisAceite.consentimentoEm).toBeTruthy()
  await expect(page.getByTestId('consentimento-data')).toContainText('em ')

  // Envio pelo atalho de exemplo, com as etapas encenadas
  await page.getByRole('button', { name: 'Carregar histórico de exemplo' }).click()
  await expect(etapa(page, 'autenticacao')).toHaveAttribute('data-estado', 'andamento')
  await expect(etapa(page, 'autenticacao')).toHaveAttribute('data-estado', 'concluida')
  await expect(etapa(page, 'sigaa')).toHaveAttribute('data-estado', 'andamento')
  await capturar(page, 'e4-envio-etapas')
  await expect(etapa(page, 'extracao')).toHaveAttribute('data-estado', 'concluida')

  // Revisão: nada foi gravado ainda
  const resumo = page.getByTestId('resumo-alteracoes')
  await expect(resumo).toBeVisible()
  await expect(page.getByTestId('percentual-antes')).toHaveText('0%')
  await expect(page.getByTestId('percentual-depois')).not.toHaveText('0%')
  await expect(page.getByTestId('novas')).toContainText('12')
  await expect(page.getByTestId('novas')).toContainText('IMD0017')
  expect((await aluno(page, 'ana')).historico).toHaveLength(0)
  await capturar(page, 'e4-resumo-alteracoes', { fullPage: true })

  await page.getByRole('button', { name: 'Confirmar sincronização' }).click()
  await expect(page.getByRole('heading', { name: 'Histórico sincronizado' })).toBeVisible()
  const depois = await aluno(page, 'ana')
  expect(depois.historico).toHaveLength(12)
  expect(Date.now() - Date.parse(depois.ultimaSincronizacao)).toBeLessThan(60_000)
  const progresso = await progressoNaStore(page, 'ana')
  expect(progresso.percentual).toBeGreaterThan(0)
  await expect(page.getByTestId('percentual-atual')).toHaveAttribute('data-percentual', String(progresso.percentual))
  await expect(page.getByTestId('tabela-historico').locator('tbody[data-periodo="2026.2"]')).toBeVisible()
  await expect(page.getByTestId('aviso-desatualizado')).toHaveCount(0)
  await capturar(page, 'e4-historico-sincronizado', { fullPage: true })

  // O painel (E5) usa a store: o percentual de conclusão sai de 0%
  await page.getByRole('link', { name: 'Ver painel' }).click()
  await expect(page).toHaveURL(/\/$/)
  const indicador = page.getByTestId('indicador-conclusao')
  if (await indicador.count()) await expect(indicador).toContainText(`${progresso.percentual}%`)
})

test('documento não autenticado falha na leitura do código e permite tentar de novo', async ({ page }) => {
  await entrarComo(page, 'bruno')
  await page.goto('/historico')
  const antes = await aluno(page, 'bruno')

  // Pela opção de demonstração
  await page.getByLabel('Histórico acadêmico (PDF)').setInputFiles(PDF)
  await expect(page.getByTestId('arquivo-escolhido')).toHaveText('historico-sigaa.pdf')
  await page.getByLabel('Demonstração: simular documento sem autenticação').check()
  await page.getByRole('button', { name: 'Enviar e validar' }).click()
  await expect(etapa(page, 'autenticacao')).toHaveAttribute('data-estado', 'erro')
  await expect(etapa(page, 'sigaa')).toHaveAttribute('data-estado', 'pendente')
  await expect(page.getByRole('alert')).toHaveText(ERRO)
  await expect(page.getByRole('button', { name: 'Tentar com outro arquivo' })).toBeFocused()
  await capturar(page, 'e4-erro-nao-autenticado')

  await page.getByRole('button', { name: 'Tentar com outro arquivo' }).click()
  await expect(page.getByRole('button', { name: 'Enviar e validar' })).toBeDisabled()
  await expect(page.getByLabel('Demonstração: simular documento sem autenticação')).not.toBeChecked()

  // Pelo nome do arquivo
  await page.getByLabel('Histórico acadêmico (PDF)').setInputFiles(PDF_NAO_AUTENTICADO)
  await page.getByRole('button', { name: 'Enviar e validar' }).click()
  await expect(etapa(page, 'autenticacao')).toHaveAttribute('data-estado', 'erro')

  const depois = await aluno(page, 'bruno')
  expect(depois.historico).toEqual(antes.historico)
  expect(depois.ultimaSincronizacao).toBe(antes.ultimaSincronizacao)
})

test('bruno sincroniza: disciplinas de 2026.2 passam de andamento para aprovada', async ({ page }) => {
  await entrarComo(page, 'bruno')
  await page.goto('/historico')

  // Sincronização antiga: aviso de desatualizado
  await expect(page.getByTestId('aviso-desatualizado')).toBeVisible()
  await expect(page.getByTestId('qtd-andamento')).toHaveText('6')
  const antes = await progressoNaStore(page, 'bruno')

  await page.getByLabel('Histórico acadêmico (PDF)').setInputFiles(PDF)
  await page.getByRole('button', { name: 'Enviar e validar' }).click()
  await expect(page.getByTestId('resumo-alteracoes')).toBeVisible()

  const mudancas = page.getByTestId('mudancas')
  await expect(mudancas).toContainText('IMD0038')
  await expect(mudancas.getByTestId('mudanca-situacao')).toHaveCount(6)
  const primeira = mudancas.getByTestId('mudanca-situacao').first()
  await expect(primeira.locator('[data-situacao="andamento"]')).toBeVisible()
  await expect(primeira.locator('[data-situacao="aprovada"]')).toBeVisible()
  await expect(page.getByTestId('novas')).toHaveCount(0)
  await expect(page.getByTestId('percentual-antes')).toHaveText(`${antes.percentual}%`)

  await page.getByRole('button', { name: 'Confirmar sincronização' }).click()
  await expect(page.getByRole('heading', { name: 'Histórico sincronizado' })).toBeVisible()
  await expect(page.getByTestId('aviso-desatualizado')).toHaveCount(0)
  await expect(page.getByTestId('qtd-andamento')).toHaveText('0')

  const depois = await progressoNaStore(page, 'bruno')
  expect(depois.chTotal).toBeGreaterThan(antes.chTotal)
  expect(depois.emAndamento).toHaveLength(0)
  const linha = (await aluno(page, 'bruno')).historico.find((h) => h.codigo === 'IMD0038' && h.periodo === '2026.2')
  expect(linha.situacao).toBe('aprovado')
  expect(linha.media).toBeGreaterThanOrEqual(6.5)
})

test('consentimento persiste após recarregar e pode ser revogado', async ({ page }) => {
  await entrarComo(page, 'ana')
  await page.goto('/historico')
  await page.getByRole('button', { name: 'Aceitar e continuar' }).click()
  await expect(page.getByRole('button', { name: 'Carregar histórico de exemplo' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Termo de consentimento (LGPD)' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Carregar histórico de exemplo' })).toBeVisible()
  await expect(page.getByTestId('consentimento')).toContainText('Consentimento LGPD aceito')

  // Revogar: pede confirmação, bloqueia novo envio e mantém o histórico
  await page.getByRole('button', { name: 'Revogar consentimento' }).click()
  await expect(page.getByRole('dialog')).toContainText('o histórico já salvo continua no seu navegador')
  await page.getByRole('button', { name: 'Revogar', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Termo de consentimento (LGPD)' })).toBeVisible()
  await expect(page.getByText('Você revogou o consentimento.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Carregar histórico de exemplo' })).toHaveCount(0)
  expect((await aluno(page, 'ana')).consentimentoLGPD).toBe(false)

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Termo de consentimento (LGPD)' })).toBeVisible()
})

test('histórico no celular sem rolagem horizontal', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, 'bruno')
  await page.goto('/historico')
  await expect(page.getByTestId('tabela-historico')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
  await capturar(page, 'e4-celular', { fullPage: true })

  await page.getByRole('button', { name: 'Carregar histórico de exemplo' }).click()
  await expect(page.getByTestId('resumo-alteracoes')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
  await capturar(page, 'e4-celular-resumo', { fullPage: true })
})
