import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
const base = process.env.SITE || 'http://127.0.0.1:4317/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || chromium.executablePath(),
})
const temp = await mkdtemp(path.join(tmpdir(), 'caderno-test-'))
const errors = []
async function create(width = 1366, height = 930) {
  const p = await browser.newPage({ viewport: { width, height }, locale: 'pt-BR' })
  p.setDefaultTimeout(9000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (['error', 'warning'].includes(e.type())) console.log(e.type(), e.text().slice(0, 165))
  })
  await p.goto(base)
  await p.locator('.hero').waitFor()
  return p
}
const hasNoOverflow = async (p) =>
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    p.url() + ' excedeu a largura',
  )
try {
  const p = await create()
  assert.equal(await p.locator('.track').count(), 6)
  await p.locator('.tabs button').nth(2).click()
  assert.equal(await p.locator('.track').count(), 4)
  await p.locator('.tabs button').first().click()
  await p.locator('.hero .primary').click()
  await p.locator('.prose').waitFor()
  assert.equal(await p.locator('.route-stops button').count(), 7)
  for (let n = 1; n < 7; n++) await p.locator('.journey .btn').click()
  assert.match(await p.locator('.journey code').textContent(), /200 OK/)
  await p.locator('.glossary-link').click()
  await p.getByLabel('Buscar termo').fill('Reverb')
  await p
    .locator('.definition')
    .getByText(/Servidor de WebSocket/)
    .waitFor()
  await p.keyboard.press('Escape')
  await p.locator('[aria-label="Salvar aula"]').click()
  await p.locator('[aria-label="Anotar"]').click()
  await p.locator('textarea').fill('O middleware vem antes do handler.')
  await p.getByText('Concluir anotação').click()
  await p.locator('.reader-tools .primary').click()
  await p.waitForFunction(() => document.querySelector('audio').currentTime > 0.2)
  await p.locator('.player .skip15').last().click()
  await p.locator('.player select').selectOption('1.5')
  await p.locator('.player .round').click()
  assert.ok(
    await p
      .locator('audio')
      .evaluate((el) => el.paused && el.currentTime >= 15 && el.playbackRate === 1.5),
  )
  await p.locator('.player .close').click()
  await p.locator('.reader-tools .primary').click()
  await p.waitForFunction(() => document.querySelector('audio').currentTime > 15)
  await p.locator('.player .close').click()
  await p.locator('.article-end button').click()
  await p.locator('.brand-wrap .brand').click()
  await p.getByRole('heading', { name: 'Por dentro das pastas' }).waitFor()
  await p.keyboard.press('Control+k')
  await p.locator('.dialog .field').fill('WebSocket')
  await p.locator('.search-results a').first().waitFor()
  await p.keyboard.press('Escape')
  await p.locator('.theme').click()
  await p.locator('.side-config').click()
  const dl = p.waitForEvent('download')
  await p.getByText('Exportar', { exact: true }).click()
  const target = path.join(temp, 'progresso.json')
  await (await dl).saveAs(target)
  await p.keyboard.press('Escape')
  await p.reload()
  await p.locator('.hero').waitFor()
  assert.equal(await p.locator('html').getAttribute('data-theme'), 'light')
  await p.locator('.nav a[href="#/notas"]').click()
  await p.getByText('O middleware vem antes do handler.').waitFor()
  console.log(
    'Leitura, mapa, notas, progresso, busca, tema, retomada e velocidade de áudio passaram.',
  )
  const m = await create(390, 844)
  await m.locator('.mobile-brand button').click()
  await m.locator('.side-config').click()
  m.once('dialog', (d) => d.accept())
  await m.locator('input[type=file]').setInputFiles(target)
  await m.getByText('Progresso importado.').waitFor()
  await m.keyboard.press('Escape')
  await m.locator('.mobile-nav a[href="#/salvos"]').click()
  await m.locator('a.grow[href="#/aula/laravel/arquitetura"]').click()
  await m.locator('.prose').waitFor()
  await m.locator('.reader-tools .primary').click()
  await m.waitForFunction(() => document.querySelector('audio').currentTime > 15)
  await m.locator('.expand').click()
  await m.locator('.player-options select').waitFor()
  await hasNoOverflow(m)
  await m.locator('.player .close').click()
  await m.locator('.mobile-nav a[href="#/plano"]').click()
  await m.locator('.phase a').first().waitFor({ state: 'attached' })
  const n = await m.locator('.phase a').count()
  assert.equal(n, 204)
  console.log('Importação, áudio e plano no celular passaram.')
  for (const width of [320, 390, 680, 768, 900, 1024, 1200, 1440]) {
    await m.setViewportSize({ width, height: 880 })
    for (const [url, sel] of [
      ['inicio', '.hero'],
      ['trilha/laravel', '.track-detail'],
      ['aula/laravel/installation', '.prose'],
      ['podcasts', '.podcast-summary'],
      ['aula/laravel/validation', '.prose'],
    ]) {
      await m.goto(base + '#/' + url)
      await m.locator(sel).waitFor()
      await hasNoOverflow(m)
    }
    console.log('Layout passou em', width, 'px.')
  }
  await p.waitForFunction(() => !!navigator.serviceWorker.controller, {}, { timeout: 60000 })
  await p.context().setOffline(true)
  await p.reload({ waitUntil: 'domcontentloaded' })
  await p.goto(base + '#/aula/laravel/deployment')
  await p.locator('.prose').waitFor()
  await p.locator('.bar-tools .search').click()
  await p.locator('.dialog .field').fill('WebSocket')
  await p.locator('.search-results a').first().waitFor()
  await p.keyboard.press('Escape')
  await p.goto(base + '#/aula/laravel/broadcasting')
  await p.locator('[data-term="WebSocket"]').click()
  await p.locator('.definition h3').getByText('WebSocket').waitFor()
  await p.keyboard.press('Escape')
  await p.goto(base + '#/aula/vue/ambiente')
  await p.locator('.lab summary').click()
  await p.frameLocator('.lab iframe').locator('body').waitFor()
  console.log('Leitor, busca, glossário e laboratório offline passaram.')
  assert.deepEqual(errors, [])
} catch (e) {
  console.error(errors)
  throw e
} finally {
  await browser.close()
  await rm(temp, { recursive: true, force: true })
}
