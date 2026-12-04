// E10: verificação final dos critérios de pronto que cruzam épicos e não tinham teste próprio.
// E4: depois do envio do histórico, painel, mapa e planejamento mostram o histórico novo.
// E7: trocar a ênfase ou o certificado muda o que o painel e o planejamento destacam.
import { expect, test } from '@playwright/test'
import { DESKTOP, entrarComo, resetarDados } from './helpers'

const no = (page, codigo) => page.locator(`[data-testid="no-disciplina"][data-codigo="${codigo}"]`)

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)
})

test('E4: o histórico enviado aparece no painel, no mapa e no planejamento', async ({ page }) => {
  await entrarComo(page, 'ana')

  // Antes: nada cursado
  await page.goto('/mapa')
  await expect(no(page, 'IMD0017')).toHaveAttribute('data-situacao', 'liberada')
  await expect(no(page, 'IMD1004')).toHaveAttribute('data-situacao', 'liberada')
  await page.goto('/planejamento')
  await expect(page.getByTestId('nota-andamento')).toHaveCount(0)
  await expect(page.getByTestId('lista-disponiveis').locator('[data-codigo="IMD0017"]')).toHaveCount(1)

  // Envio do histórico de exemplo
  await page.goto('/historico')
  await page.getByRole('button', { name: 'Aceitar e continuar' }).click()
  await page.getByRole('button', { name: 'Carregar histórico de exemplo' }).click()
  await page.getByRole('button', { name: 'Confirmar sincronização' }).click()
  await expect(page.getByRole('heading', { name: 'Histórico sincronizado' })).toBeVisible()

  // Painel
  await page.goto('/')
  await expect(page.getByTestId('indicador-conclusao')).toContainText('8%')
  await expect(page.getByTestId('grade-matriz').locator('[data-codigo="IMD0017"]')).toHaveAttribute('data-situacao', 'aprovada')

  // Mapa: aprovada e em andamento vêm do histórico novo
  await page.goto('/mapa')
  await expect(no(page, 'IMD0017')).toHaveAttribute('data-situacao', 'aprovada')
  await expect(no(page, 'IMD1004')).toHaveAttribute('data-situacao', 'andamento')
  await expect(page.getByTestId('aviso-sem-historico')).toHaveCount(0)

  // Planejamento: aprovadas saem da lista e as em andamento contam como concluídas
  await page.goto('/planejamento')
  await expect(page.getByTestId('lista-disponiveis').locator('[data-codigo="IMD0017"]')).toHaveCount(0)
  await expect(page.getByTestId('nota-andamento')).toContainText('IMD1004')
})

test('E7: certificado e ênfase mudam os destaques do painel e do planejamento', async ({ page }) => {
  await entrarComo(page, 'bruno')
  const grupoCaminho = page.getByTestId('lista-disponiveis').getByTestId('grupo-caminho')

  // Antes: IMD1151 (só de Ciência de Dados) não é do caminho do Bruno
  await page.goto('/planejamento')
  await expect(grupoCaminho.locator('[data-codigo="IMD1151"]')).toHaveCount(0)
  await expect(grupoCaminho.locator('[data-codigo="DIM0501"]')).toContainText('Ênfase ES')

  // Seguir Ciência de Dados
  await page.goto('/caminho')
  await page.getByTestId('pes-ciência-de-dados').getByRole('button', { name: 'Seguir este certificado' }).click()
  await page.goto('/planejamento')
  await expect(grupoCaminho.locator('[data-codigo="IMD1151"]')).toContainText('Ciência de Dados')
  await page.goto('/')
  await expect(page.getByText('PES · Ciência de Dados')).toBeVisible()

  // Trocar para a ênfase em Computação
  await page.goto('/caminho')
  await page.getByTestId('enfase-cc').getByRole('button', { name: 'Escolher esta ênfase' }).click()
  await page.getByTestId('dialog-troca-enfase').getByRole('button', { name: 'Trocar ênfase' }).click()
  await expect(page.getByTestId('enfase-cc')).toHaveAttribute('data-selecionado', 'true')

  await page.goto('/')
  const grade = page.getByTestId('grade-matriz')
  await expect(grade.locator('[class*="border-l-path-cc-marker"]').first()).toBeVisible()
  await expect(grade.locator('[class*="border-l-path-es"]')).toHaveCount(0)

  await page.goto('/planejamento')
  await expect(grupoCaminho.getByText('Ênfase CC').first()).toBeVisible()
  await expect(grupoCaminho.getByText('Ênfase ES')).toHaveCount(0)
})
