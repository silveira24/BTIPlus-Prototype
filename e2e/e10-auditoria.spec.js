// E10 Polimento: auditoria visual e de acessibilidade de todas as telas.
// Captura cada tela no desktop (1440×900) e no celular (390×844) para os três alunos
// (ana antes e depois do histórico, bruno, carla) e o Administrador, em e2e/screenshots/e10-*.png.
// Em cada tela confere: fonte Hind, código de disciplina em mono, selos com ícone + texto,
// sem rolagem horizontal no celular, alvos de toque de 44px no celular e o axe (violações sérias/críticas).
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, entrarComo, resetarDados } from './helpers'

const TELAS_ALUNO = [
  { rota: '/', nome: 'painel', titulo: /^Olá, / },
  { rota: '/mapa', nome: 'mapa', titulo: 'Mapa de pré-requisitos' },
  { rota: '/caminho', nome: 'caminho', titulo: 'Caminho de foco' },
  { rota: '/planejamento', nome: 'planejamento', titulo: 'Planejamento de semestres' },
  { rota: '/historico', nome: 'historico', titulo: 'Histórico acadêmico' },
]

const VIEWPORTS = [
  { nome: 'desktop', tamanho: DESKTOP },
  { nome: 'celular', tamanho: CELULAR },
]

// Violações do axe com impacto sério ou crítico (as que o RNF de acessibilidade exige corrigir)
async function violacoesGraves(page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    // O React Flow desenha o mapa em SVG/transform; a região rolável dele não é conteúdo de leitura
    .exclude('.react-flow__renderer')
    .analyze()
  return resultado.violations
    .filter((v) => ['serious', 'critical'].includes(v.impact))
    .map((v) => ({ id: v.id, impacto: v.impact, alvos: v.nodes.slice(0, 5).map((n) => n.target.join(' ')) }))
}

// Conferências do DESIGN.md que dá para medir no DOM
async function conferirDesign(page, { celular }) {
  const r = await page.evaluate((celular) => {
    const visivel = (el) => {
      const b = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'
    }
    // 1. Hind em todo texto que não é código
    const semHind = []
    for (const el of document.querySelectorAll('body *')) {
      if (!visivel(el) || el.closest('svg')) continue
      const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
      if (!temTexto) continue
      const fonte = getComputedStyle(el).fontFamily
      const mono = /monospace/.test(fonte)
      if (!mono && !/Hind/.test(fonte)) semHind.push(`${el.tagName}.${el.className}`.slice(0, 80))
    }
    // 2. Selos de situação sempre com ícone e texto
    const selosSemIcone = [...document.querySelectorAll('[data-slot="status-badge"]')]
      .filter(visivel)
      .filter((s) => !s.querySelector('svg') || !s.textContent.trim()).length
    // 3. Códigos de disciplina (ex.: IMD0029) em fonte mono nos cartões
    const codigosSemMono = [...document.querySelectorAll('[data-slot="course-card"] [data-slot="codigo"], [data-slot="course-card"] .font-mono')]
      .filter(visivel)
      .filter((el) => !/monospace/.test(getComputedStyle(el).fontFamily)).length
    // 4. Rolagem horizontal
    const rolagem = document.documentElement.scrollWidth - document.documentElement.clientWidth
    // 5. Alvos de toque (celular): elementos interativos visíveis menores que 44px.
    //    Ignora links de texto dentro de parágrafos (alvo inline, critério de exceção do WCAG 2.5.8)
    //    e os controles do React Flow (alternativa: botões e lista do painel lateral)
    const pequenos = []
    if (celular) {
      for (const el of document.querySelectorAll('button, a[href], [role="button"], [role="checkbox"], [role="switch"], [role="tab"], input, select, [role="combobox"]')) {
        if (!visivel(el) || el.closest('.react-flow__controls') || el.closest('.react-flow__node')) continue
        if (el.tagName === 'A' && el.closest('p') && getComputedStyle(el).display === 'inline') continue
        // Campos com <label> (checkbox, arquivo, switch): o alvo é o rótulo clicável
        const rotulo = el.closest('label') || (el.id && document.querySelector(`label[for="${el.id}"]`))
        const alvo = rotulo && el.matches('input[type="checkbox"], input[type="file"], [role="switch"]') ? rotulo : el
        const b = alvo.getBoundingClientRect()
        if (b.height < 43.5 || b.width < 43.5) pequenos.push(`${el.tagName} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40)}" ${Math.round(b.width)}×${Math.round(b.height)}`)
      }
    }
    // 6. Título da página: um único h1 com o estilo do PageHeader (28/34 700)
    const h1s = [...document.querySelectorAll('h1')].filter(visivel)
    const h1 = h1s[0] && getComputedStyle(h1s[0])
    return {
      semHind: semHind.slice(0, 10),
      selosSemIcone,
      codigosSemMono,
      rolagem,
      pequenos,
      h1: h1s.length,
      h1Estilo: h1 ? `${h1.fontSize}/${h1.lineHeight}/${h1.fontWeight}` : null,
    }
  }, celular)
  return r
}

async function auditar(page, nome, { celular, axe = true, h1 = true }) {
  await page.evaluate(() => document.fonts.ready)
  const d = await conferirDesign(page, { celular })
  expect.soft(d.semHind, `${nome}: texto sem Hind`).toEqual([])
  expect.soft(d.selosSemIcone, `${nome}: selo sem ícone ou texto`).toBe(0)
  expect.soft(d.codigosSemMono, `${nome}: código sem mono`).toBe(0)
  expect.soft(d.rolagem, `${nome}: rolagem horizontal`).toBeLessThanOrEqual(0)
  if (celular) expect.soft(d.pequenos, `${nome}: alvos menores que 44px`).toEqual([])
  if (h1) {
    expect.soft(d.h1, `${nome}: um único h1`).toBe(1)
    expect.soft(d.h1Estilo, `${nome}: h1 no padrão do PageHeader`).toBe('28px/34px/700')
  }
  if (axe) expect.soft(await violacoesGraves(page), `${nome}: axe`).toEqual([])
}

async function abrirTela(page, { rota, titulo }) {
  await page.goto(rota)
  await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible()
  if (rota === '/mapa') await page.waitForTimeout(600) // enquadramento do React Flow
}

// Ana carrega o histórico de exemplo pelo fluxo real (termo + envio + confirmação)
async function sincronizarAna(page) {
  await page.goto('/historico')
  await page.getByRole('button', { name: 'Aceitar e continuar' }).click()
  await page.getByRole('button', { name: 'Carregar histórico de exemplo' }).click()
  await page.getByRole('button', { name: 'Confirmar sincronização' }).click({ timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'Histórico sincronizado' })).toBeVisible()
}

for (const vp of VIEWPORTS) {
  const celular = vp.nome === 'celular'

  test.describe(`auditoria ${vp.nome}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(vp.tamanho)
      await resetarDados(page)
    })

    test(`login e vínculo (${vp.nome})`, async ({ page }) => {
      await expect(page.getByRole('button', { name: 'Entrar com conta institucional' })).toBeVisible()
      await auditar(page, 'login', { celular, h1: false })
      await capturar(page, `e10-login-${vp.nome}`, { fullPage: true })

      await entrarComo(page, 'ana', { verificarVinculo: false })
      await expect(page.getByRole('heading', { name: 'Verificação de vínculo' })).toBeVisible()
      await auditar(page, 'vínculo', { celular, h1: false })
      await capturar(page, `e10-vinculo-${vp.nome}`, { fullPage: true })
    })

    test(`ana antes e depois do histórico (${vp.nome})`, async ({ page }) => {
      await entrarComo(page, 'ana')
      for (const tela of TELAS_ALUNO) {
        await abrirTela(page, tela)
        await auditar(page, `ana-antes ${tela.nome}`, { celular })
        await capturar(page, `e10-ana-antes-${tela.nome}-${vp.nome}`, { fullPage: tela.nome !== 'mapa' })
      }
      await sincronizarAna(page)
      for (const tela of TELAS_ALUNO) {
        await abrirTela(page, tela)
        await auditar(page, `ana-depois ${tela.nome}`, { celular })
        await capturar(page, `e10-ana-depois-${tela.nome}-${vp.nome}`, { fullPage: tela.nome !== 'mapa' })
      }
    })

    for (const aluno of ['bruno', 'carla']) {
      test(`${aluno} (${vp.nome})`, async ({ page }) => {
        await entrarComo(page, aluno)
        for (const tela of TELAS_ALUNO) {
          await abrirTela(page, tela)
          await auditar(page, `${aluno} ${tela.nome}`, { celular })
          await capturar(page, `e10-${aluno}-${tela.nome}-${vp.nome}`, { fullPage: tela.nome !== 'mapa' })
        }
      })
    }

    test(`admin matriz (${vp.nome})`, async ({ page }) => {
      await entrarComo(page, 'admin')
      await expect(page.getByRole('heading', { level: 1, name: 'Administração da matriz' })).toBeVisible()
      await auditar(page, 'matriz', { celular })
      await capturar(page, `e10-admin-matriz-${vp.nome}`, { fullPage: true })
    })
  })
}

test('menu e diálogos: axe, botão "Fechar" em português e foco visível', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await resetarDados(page)
  await entrarComo(page, 'bruno')

  // Gaveta de navegação no celular
  await page.getByRole('button', { name: 'Abrir menu de navegação' }).click()
  const fechar = page.getByRole('button', { name: 'Fechar', exact: true })
  await expect(fechar).toBeVisible()
  await page.waitForTimeout(400)
  const caixa = await fechar.boundingBox()
  expect(caixa.width).toBeGreaterThanOrEqual(44)
  expect(await violacoesGraves(page)).toEqual([])
  await capturar(page, 'e10-menu-celular')

  // Diálogo de restaurar dados
  await page.getByRole('button', { name: 'Restaurar dados de demonstração' }).click()
  await expect(page.getByRole('dialog', { name: 'Restaurar dados de demonstração?' })).toBeVisible()
  await page.waitForTimeout(400) // fim da animação de entrada (o axe mede o contraste com a opacidade do momento)
  expect(await violacoesGraves(page)).toEqual([])
  await capturar(page, 'e10-restaurar-celular')
  await page.getByRole('button', { name: 'Cancelar' }).click()
})

test('navegação por teclado no fluxo principal mostra o anel de foco', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)

  // Login só com teclado: Tab até "Bruno" e Enter
  const bruno = page.getByRole('button', { name: /Bruno Henrique Carvalho/ })
  for (let i = 0; i < 15 && !(await bruno.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab')
  await expect(bruno).toBeFocused()
  const anel = await bruno.evaluate((el) => getComputedStyle(el).boxShadow)
  expect(anel).not.toBe('none')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/$/)

  // Barra lateral: Tab chega aos itens de navegação, com anel de foco visível
  const planejamento = page.getByRole('link', { name: 'Planejamento' })
  for (let i = 0; i < 10 && !(await planejamento.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab')
  await expect(planejamento).toBeFocused()
  expect(await planejamento.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none')
  await capturar(page, 'e10-foco-navegacao')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/planejamento$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Planejamento de semestres' })).toBeVisible()

  // Cartões do painel abrem o detalhe pelo teclado
  await page.goto('/')
  const cartao = page.getByTestId('grade-matriz').locator('[data-codigo="IMD0012"]')
  await cartao.focus()
  expect(await cartao.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
