// E10: roteiro de demonstração (docs/Roteiro de demonstração.md) executado do começo ao fim,
// só pela interface, como na apresentação. Roda no servidor de desenvolvimento junto com a suíte
// e contra a build de produção com PREVIEW=1 (npm run test:roteiro), que também confere o
// fallback de SPA ao recarregar uma rota profunda.
import { expect, test } from '@playwright/test'

const PDF = (nome) => ({ name: nome, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 demonstracao') })

async function foto(page, nome) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: `e2e/screenshots/e10-roteiro-${nome}.png`, animations: 'disabled' })
}

async function trocarPerfil(page, nome) {
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: new RegExp(nome) }).click()
}

const navegar = (page, item) => page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: item }).click()

test('roteiro de demonstração do começo ao fim', async ({ page }) => {
  test.setTimeout(180_000)

  await test.step('Preparação: restaurar os dados de demonstração na tela de entrada', async () => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login$/)
    await page.getByRole('button', { name: 'Restaurar dados de demonstração' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Restaurar dados' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Entrar com conta institucional' })).toBeVisible()
  })

  await test.step('1. Login encenado e primeiro acesso da Ana (vínculo com caso de erro)', async () => {
    await page.getByRole('button', { name: 'Entrar com conta institucional' }).click()
    await expect(page.getByText('Redirecionando para a conta institucional…')).toBeVisible()
    await page.getByRole('button', { name: /Ana Beatriz Souza Lima/ }).click()
    await expect(page).toHaveURL(/\/vinculo$/)

    // Caso de erro: atestado de outro curso
    await page.getByLabel('Atestado de matrícula').setInputFiles(PDF('atestado.pdf'))
    await page.getByLabel('Demonstração: simular atestado de outro curso').check()
    await page.getByRole('button', { name: 'Enviar atestado e verificar' }).click()
    await expect(page.getByRole('alert')).toContainText('O BTI+ é exclusivo para alunos do BTI')
    await foto(page, '01-vinculo-erro')
    await page.getByRole('button', { name: 'Tentar com outro arquivo' }).click()

    // Caminho feliz
    await page.getByLabel('Atestado de matrícula').setInputFiles(PDF('atestado.pdf'))
    await page.getByRole('button', { name: 'Enviar atestado e verificar' }).click()
    await expect(page.getByText('Tudo certo, Ana!')).toBeVisible({ timeout: 10_000 })
    await page.getByRole('button', { name: 'Ir para o painel' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  await test.step('2. Ana: painel vazio, consentimento, histórico de exemplo e painel atualizado', async () => {
    await expect(page.getByText('Envie seu histórico para ver seu progresso')).toBeVisible()
    await foto(page, '02-painel-vazio')
    await page.getByRole('link', { name: 'Enviar histórico' }).click()
    await expect(page).toHaveURL(/\/historico$/)
    await page.getByRole('button', { name: 'Aceitar e continuar' }).click()
    await page.getByRole('button', { name: 'Carregar histórico de exemplo' }).click()
    // Etapas encenadas com o esqueleto do resumo
    await expect(page.getByTestId('resumo-carregando')).toBeVisible()
    await foto(page, '03-historico-etapas')
    await expect(page.getByTestId('resumo-alteracoes')).toBeVisible({ timeout: 10_000 })
    await page.getByRole('button', { name: 'Confirmar sincronização' }).click()
    await expect(page.getByRole('heading', { name: 'Histórico sincronizado' })).toBeVisible()
    await page.getByRole('link', { name: 'Ver painel' }).click()
    await expect(page.getByTestId('indicador-conclusao')).toContainText('8%')
    await expect(page.getByTestId('grade-matriz')).toBeVisible()
    await foto(page, '04-painel-ana')
  })

  await test.step('3. Bruno: aviso de histórico desatualizado e selo por equivalência', async () => {
    await trocarPerfil(page, 'Bruno Henrique Carvalho')
    await expect(page.getByRole('heading', { level: 1, name: 'Olá, Bruno' })).toBeVisible()
    await expect(page.getByTestId('aviso-historico')).toContainText('Seu histórico pode estar desatualizado')
    const imd0012 = page.getByTestId('grade-matriz').locator('[data-codigo="IMD0012"]')
    await expect(imd0012.getByTestId('selo-equivalencia')).toHaveText('por equivalência (IMD1012)')
    await imd0012.click()
    const detalhe = page.getByRole('dialog')
    await expect(detalhe).toContainText('IMD1012')
    await foto(page, '05-detalhe-equivalencia')
    await detalhe.getByRole('button', { name: 'Fechar detalhe' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  await test.step('4. Bruno: mapa mostra o que falta para uma disciplina bloqueada', async () => {
    await navegar(page, 'Mapa')
    const no = page.locator('[data-testid="no-disciplina"][data-codigo="DIM0516"]')
    await expect(no).toHaveAttribute('data-situacao', 'bloqueada')
    await no.click()
    const painel = page.getByTestId('painel-disciplina')
    await expect(painel.getByTestId('falta-item')).toHaveCount(1)
    await expect(painel.getByTestId('falta-item')).toHaveAttribute('data-codigo', 'DIM0505')
    await expect(painel.getByTestId('falta-andamento')).toContainText('IMD0038')
    await foto(page, '06-mapa-falta')
  })

  await test.step('5. Bruno: planejamento com inclusão inválida e limite de 480h', async () => {
    await navegar(page, 'Planejamento')
    await page.getByRole('button', { name: 'Adicionar semestre', exact: true }).click()
    await expect(page.getByTestId('semestre-2027.1')).toHaveAttribute('data-alvo', 'true')
    const mensagem = page.getByTestId('mensagem-plano')

    // Inclusão inválida: falta pré-requisito
    await page.getByRole('button', { name: 'Adicionar DIM0614 a 2027.1', exact: true }).click()
    await expect(mensagem).toHaveAttribute('data-tipo', 'erro')
    await expect(mensagem).toContainText('Falta cursar IMD0043 ou equivalente antes de 2027.1')
    await foto(page, '07-inclusao-invalida')

    // Sugestão enche o semestre; mais uma disciplina passa do limite
    await page.getByRole('button', { name: 'Sugerir próximo semestre' }).click()
    await expect(mensagem).toHaveAttribute('data-tipo', 'sucesso')
    await expect(page.getByTestId('semestre-2027.1').getByTestId('ch-semestre')).toHaveText('480h de 480h')
    await page.getByRole('button', { name: 'Adicionar DIM0548 a 2027.1', exact: true }).click()
    await expect(mensagem).toHaveAttribute('data-tipo', 'erro')
    await expect(mensagem).toContainText('Limite de 480h por semestre excedido')
    await page.evaluate(() => window.scrollTo(0, 0))
    await foto(page, '08-limite')

    // Fallback de SPA: recarregar a rota profunda mantém a tela e o plano
    await page.reload()
    await expect(page).toHaveURL(/\/planejamento$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Planejamento de semestres' })).toBeVisible()
    await expect(page.getByTestId('semestre-2027.1').locator('[data-slot="cartao-planejado"]').first()).toBeVisible()
  })

  await test.step('6. Administrador edita e arquiva uma disciplina', async () => {
    await trocarPerfil(page, 'Administrador')
    await expect(page).toHaveURL(/\/matriz$/)
    // As duas disciplinas são da ênfase em Desenvolvimento de Software (a matriz do Bruno)
    await page.getByLabel('Matriz', { exact: true }).click()
    await page.getByRole('option', { name: 'Ênfase em Desenvolvimento de Software' }).click()
    const busca = page.getByLabel('Buscar por código ou nome')

    await busca.fill('DIM0125')
    await page.getByTestId('acoes-DIM0125').filter({ visible: true }).click()
    await page.getByRole('menuitem', { name: 'Editar' }).click()
    const form = page.getByTestId('form-disciplina')
    await form.getByLabel('Nome').fill('BANCO DE DADOS RELACIONAIS')
    await form.getByRole('button', { name: 'Salvar alterações' }).click()
    await expect(page.getByTestId('linha-DIM0125')).toContainText('Banco de Dados Relacionais')

    await busca.fill('DIM0516')
    await page.getByTestId('acoes-DIM0516').filter({ visible: true }).click()
    await page.getByRole('menuitem', { name: 'Arquivar' }).click()
    await foto(page, '09-admin-arquivar')
    await page.getByTestId('dialog-arquivar').getByRole('button', { name: 'Arquivar disciplina' }).click()
    await expect(page.getByTestId('linha-DIM0516')).toBeHidden()
  })

  await test.step('7. Bruno vê as alterações; compara IA × Ciência de Dados e troca de ênfase', async () => {
    await trocarPerfil(page, 'Bruno Henrique Carvalho')
    const grade = page.getByTestId('grade-matriz')
    await expect(grade.locator('[data-codigo="DIM0125"]')).toContainText('Banco de Dados Relacionais')
    await expect(grade.locator('[data-codigo="DIM0516"]')).toHaveCount(0)

    await navegar(page, 'Caminho de foco')
    await page.getByLabel('Comparar Inteligência Artificial').check()
    await page.getByLabel('Comparar Ciência de Dados').check()
    await page.getByTestId('barra-comparacao').getByRole('button', { name: 'Comparar' }).click()
    const comp = page.getByTestId('comparacao')
    await expect(comp).toBeVisible()
    await expect(comp.getByTestId('comum-pes:inteligência-artificial').locator('[data-codigo="IMD3002"]')).toHaveAttribute('data-em-comum', 'true')
    await foto(page, '10-comparacao')

    await page.getByTestId('enfase-cc').getByRole('button', { name: 'Escolher esta ênfase' }).click()
    const dialogo = page.getByTestId('dialog-troca-enfase')
    await expect(dialogo).toContainText('planejamento será revalidado')
    await foto(page, '11-troca-enfase')
    await dialogo.getByRole('button', { name: 'Trocar ênfase' }).click()
    await expect(page.getByTestId('enfase-cc')).toHaveAttribute('data-selecionado', 'true')

    await navegar(page, 'Painel')
    await expect(page.getByTestId('matriz-aluno')).toContainText('Ênfase em Computação')
    await expect(grade.locator('[class*="border-l-path-cc-marker"]').first()).toBeVisible()
  })

  await test.step('8. Carla: plano que conclui o curso', async () => {
    await trocarPerfil(page, 'Carla Menezes Duarte')
    await expect(page.getByTestId('indicador-conclusao')).toContainText('85%')
    await navegar(page, 'Planejamento')
    await expect(page.getByTestId('conclusao-plano')).toContainText('Plano conclui o curso em 2027.1')
    await foto(page, '12-carla-conclui')
  })
})
