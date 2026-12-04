// Funções compartilhadas pelos testes Playwright de todos os épicos.
// A store fica exposta em window.btiStore (ver src/store/index.js).

export const DESKTOP = { width: 1440, height: 900 }
export const CELULAR = { width: 390, height: 844 }

// Espera o app carregar e a store existir
export async function esperarStore(page) {
  await page.waitForFunction(() => Boolean(window.btiStore))
}

/**
 * Entra com um perfil ('admin' ou id de aluno) sem passar pela tela de login.
 * Por padrão marca o vínculo do aluno como verificado, para cair direto no painel;
 * use { verificarVinculo: false } para testar o fluxo de primeiro acesso (E3).
 * Termina na página inicial do perfil ('/' para aluno, '/matriz' para admin).
 */
export async function entrarComo(page, perfilId, { verificarVinculo = true } = {}) {
  await page.goto('/login')
  await esperarStore(page)
  await page.evaluate(
    ({ perfilId, verificarVinculo }) => {
      const estado = window.btiStore.getState()
      if (verificarVinculo && estado.alunos[perfilId]) estado.atualizarAluno(perfilId, { vinculoVerificado: true })
      estado.entrar(perfilId)
    },
    { perfilId, verificarVinculo },
  )
  await page.goto(perfilId === 'admin' ? '/matriz' : '/')
}

// Apaga os dados salvos e recarrega: o app volta ao estado inicial de src/data/seed.js
export async function resetarDados(page) {
  await page.goto('/login')
  await page.evaluate(() => window.localStorage.clear())
  await page.reload()
  await esperarStore(page)
}

// Lista os alunos da store: [{ id, nome, ... }]
export async function listarAlunos(page) {
  await esperarStore(page)
  return page.evaluate(() => Object.values(window.btiStore.getState().alunos))
}

// Salva uma captura em e2e/screenshots/<nome>.png, esperando as fontes e as animações (diálogos, gavetas)
export async function capturar(page, nome, opcoes = {}) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(400)
  await page.screenshot({ path: `e2e/screenshots/${nome}.png`, animations: 'disabled', ...opcoes })
}
