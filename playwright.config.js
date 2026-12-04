import { defineConfig, devices } from '@playwright/test'

// Testes de navegador do BTI+: um arquivo por épico em e2e/ (e1.spec.js, e3.spec.js, ...)
// PORT=5174 npx playwright test e2e/e3.spec.js  → servidor e pasta de resultados próprios (épicos em paralelo)
const PORT = Number(process.env.PORT || 5173)
export default defineConfig({
  testDir: './e2e',
  outputDir: `test-results/${PORT}`,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'pt-BR',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
