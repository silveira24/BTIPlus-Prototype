import { defineConfig, devices } from '@playwright/test'

// Testes de navegador do BTI+: um arquivo por épico em e2e/ (e1.spec.js, e3.spec.js, ...)
// - npx playwright test                     → todas as specs contra o servidor de desenvolvimento (porta 5173)
// - PORT=5174 npx playwright test e2e/e3...  → servidor e pasta de resultados próprios (épicos em paralelo)
// - PREVIEW=1 npx playwright test           → build de produção (npm run build + vite preview na porta 4173),
//   só com o roteiro de demonstração (e10-roteiro), como na versão publicada. As outras specs importam
//   módulos de /src no navegador, o que só existe no servidor de desenvolvimento.
// - BASE_URL=https://bti-plus-prototype.vercel.app npx playwright test → roteiro contra a versão publicada
//   (sem servidor local).
const BASE_URL = process.env.BASE_URL
const PREVIEW = Boolean(process.env.PREVIEW) || Boolean(BASE_URL)
const PORT = Number(process.env.PORT || (PREVIEW ? 4173 : 5173))
const COMANDO = PREVIEW
  ? `npm run build && npx vite preview --port ${PORT} --strictPort`
  : `npx vite --port ${PORT} --strictPort --bypass-lock`

export default defineConfig({
  testDir: './e2e',
  testMatch: PREVIEW ? /e10-roteiro\.spec\.js$/ : /.*\.spec\.js$/,
  outputDir: `test-results/${BASE_URL ? 'publicado' : PREVIEW ? 'preview' : PORT}`,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: BASE_URL || `http://localhost:${PORT}`,
    locale: 'pt-BR',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    // Falha rápido em vez de esperar o tempo total do teste quando um elemento não aparece
    actionTimeout: 15_000,
  },
  projects: [{ name: BASE_URL ? 'publicado' : PREVIEW ? 'producao' : 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: BASE_URL ? undefined : {
    command: COMANDO,
    url: `http://localhost:${PORT}`,
    // Na build de produção sempre sobe um servidor novo (garante que a build testada é a atual)
    reuseExistingServer: !PREVIEW,
    timeout: 120_000,
  },
})
