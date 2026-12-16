import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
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
  p.setDefaultTimeout(process.env.SITE ? 30000 : 9000)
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
async function lookup(p, id, term, expected, inside) {
  await p.goto(base + '#/trilha/' + id + '/docs')
  await p.locator('.reference>summary').click()
  await p.getByLabel('Consultar índice técnico').fill(term)
  const entry = p.locator('.reference .entry').first()
  await entry.locator('summary code').getByText(expected, { exact: true }).waitFor()
  await entry.locator('summary').click()
  if (inside) assert.match(await entry.locator('.answer').textContent(), inside)
  await hasNoOverflow(p)
  await entry.locator('.answer a[href^="#/aula/"]').click()
  await p.locator('.prose').waitFor()
  assert.ok(p.url().includes('#/aula/' + id + '/'))
}
try {
  const p = await create()
  assert.equal(await p.locator('.track').count(), 6)
  await p.locator('.tabs button').nth(2).click()
  assert.equal(await p.locator('.track').count(), 4)
  await p.locator('.tabs button').first().click()
  assert.match(await p.locator('.hero .primary').getAttribute('href'), /go\/instalacao$/)
  await p.goto(base + '#/aula/laravel/arquitetura')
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
  await m.locator('.road').waitFor()
  assert.deepEqual(await m.locator('.road>li').evaluateAll((rows) => rows.map((r) => r.dataset.id)), [
    'go',
    'html',
    'css',
    'javascript',
    'laravel',
    'vue',
  ])
  assert.equal(await m.locator('.road .here').getAttribute('data-id'), 'laravel')
  await m.locator('[data-id="javascript"] .step-head').click()
  await m.locator('[data-id="javascript"] .steps a').first().click()
  await m.locator('.prose').waitFor()
  await m.goto(base + '#/plano')
  await m.locator('.road .here[data-id="javascript"]').waitFor()
  await m.locator('.road .here .step-actions a:last-child').click()
  await m.locator('.library-tabs a[aria-current=page]').filter({ hasText: 'Na íntegra' }).waitFor()
  await m.locator('.lesson-list .row-link').first().click()
  await m.locator('.prose').waitFor()
  assert.match(m.url(), /integra-js-inicio$/)
  await m.goto(base + '#/plano')
  await m.locator('.road .here[data-id="javascript"]').waitFor()
  console.log('Importação, áudio e plano no celular passaram.')
  await m.setViewportSize({ width: 320, height: 820 })
  for (const args of [
    ['javascript', 'Array.prototype.map()', 'Array.map', /Transformam/i],
    ['laravel', 'go.laravel.com/web', 'go.laravel.com/web', /func Text/],
    ['go', 'net/http.ListenAndServe', 'net/http', /func ListenAndServe/],
    ['vue', 'computed()', 'computed()', /cache/],
    ['html', 'input', '<input>'],
    ['css', 'display', 'display', /display-outside/],
  ])
    await lookup(m, ...args)
  console.log('Consultas técnicas e links para as seis trilhas passaram no celular.')
  await m.goto(base + '#/trilha/javascript/integra')
  await m.locator('.source-list summary').click()
  const filterGuide = m.locator('.source-filters button').filter({ hasText: 'Guia de JavaScript' })
  await filterGuide.click()
  await m.getByLabel('Buscar páginas mapeadas').fill('Introduction')
  const pt = m.locator('.source-list li a').first()
  assert.match(await pt.getAttribute('href'), /integra-js-introducao$/)
  await pt.click()
  await m.locator('.translation-note strong').getByText('Tradução integral').waitFor()
  await m.locator('.prose').waitFor()
  await m.locator('.reader-tools .primary').click()
  await m.waitForFunction(() => {
    const a = document.querySelector('audio')
    return a.src.endsWith('/javascript/integra-js-introducao.mp3') && a.currentTime > 0.1
  })
  assert.equal(await m.locator('.player .now small').innerText(), 'JavaScript · Página 3')
  await m.locator('.player .close').click()
  await m.locator('.article-end button').click()
  await m.goto(base + '#/trilha/javascript/integra')
  await m
    .locator('.track-info p')
    .filter({ hasText: /1 de .* páginas lidas/ })
    .waitFor()
  await m.locator('.track-info button').click()
  const book = m.locator('.podcast-summary a')
  assert.match(await book.getAttribute('href'), /audios-v3\/documentacao-javascript.mp3$/)
  await m.locator('[aria-label="Edição do audiobook"] button').first().click()
  await m.locator('.podcast-summary a[href*="caderno-javascript.mp3"]').waitFor()
  assert.match(await book.getAttribute('href'), /audios-v2\/caderno-javascript.mp3$/)
  await m.goto(base + '#/podcasts/go/integra')
  await m.reload()
  await m.locator('.podcast-summary a[href*="documentacao-go.mp3"]').waitFor()
  await m.goto(base + '#/trilha/go/integra')
  await m.locator('.source-list summary').click()
  await m.locator('.source-filters button').filter({ hasText: '103 / 103' }).click()
  await m.locator('.source-list li a').first().click()
  await m.locator('.prose').waitFor()
  assert.match(m.url(), /integra-tour-welcome-1$/)
  await m.locator('.pager a').last().click()
  await m.locator('.prose').waitFor()
  assert.match(m.url(), /integra-tour-welcome-2$/)
  console.log('Mapa, tradução, conclusão, áudio da página, livros e sequência do Tour passaram.')
  for (const width of [320, 390, 680, 768, 900, 1024, 1200, 1440]) {
    await m.setViewportSize({ width, height: 880 })
    for (const [url, sel] of [
      ['inicio', '.hero'],
      ['plano', '.road'],
      ['trilha/go/docs', '.library-tabs'],
      ['trilha/javascript/integra', '.source-list'],
      ['aula/javascript/integra-js-internacionalizacao', '.prose .table-scroll'],
      ['aula/javascript/integra-js-modulos', '.prose img'],
      ['aula/go/integra-go-fonte', '.prose .table-scroll'],
      ['trilha/laravel', '.track-detail'],
      ['aula/laravel/installation', '.prose'],
      ['podcasts', '.podcast-summary'],
      ['aula/laravel/validation', '.prose'],
    ]) {
      await m.goto(base + '#/' + url)
      await m.locator(sel).first().waitFor()
      await hasNoOverflow(m)
    }
    console.log('Layout passou em', width, 'px.')
  }
  await p.waitForFunction(() => !!navigator.serviceWorker.controller, {}, { timeout: 120000 })
  await p.context().setOffline(true)
  await p.reload({ waitUntil: 'domcontentloaded' })
  await p.goto(base + '#/trilha/go/integra')
  await p.locator('.source-list summary').click()
  await p.locator('.source-filters button').first().waitFor()
  await p.goto(base + '#/aula/javascript/integra-js-modulos')
  await p.locator('.prose img').first().waitFor()
  await p.waitForFunction(() => document.querySelector('.prose img')?.naturalWidth > 0)
  await p.locator('.figure-preview').first().click()
  await p.locator('dialog.image-viewer[open] .image-stage.large').waitFor()
  await p.getByText('Ajustar à tela', { exact: true }).click()
  await p.keyboard.press('Escape')
  await p.locator('dialog.image-viewer').waitFor({ state: 'detached' })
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
  await lookup(p, 'laravel', 'routing', 'go.laravel.com/routing', /type Router/)
  console.log('Leitor, busca, glossário e laboratório offline passaram.')
  const catalog = JSON.parse(await readFile(new URL('../src/catalog.json', import.meta.url), 'utf8'))
  const translations = catalog.flatMap((t) => t.lessons.filter((l) => l.kind === 'integral'))
  await p.setViewportSize({ width: 320, height: 740 })
  for (const l of translations) {
    await p.goto(base + '#/aula/' + l.key)
    await p.locator('.translation-note a[href="' + l.source + '"]').waitFor()
    await p.locator('.prose').waitFor()
    const images = await p.locator('.prose img').evaluateAll(async (imgs) => {
      return Promise.all(
        imgs.map(async (img) => {
          img.loading = 'eager'
          await img.decode()
          return img.naturalWidth
        }),
      )
    })
    assert.ok(
      images.every((width) => width > 0),
      l.key,
    )
    await hasNoOverflow(p)
  }
  console.log(translations.length, 'páginas integrais e suas figuras abriram offline em 320 px.')
  assert.deepEqual(errors, [])
} catch (e) {
  console.error(errors)
  throw e
} finally {
  await browser.close()
  await rm(temp, { recursive: true, force: true })
}
