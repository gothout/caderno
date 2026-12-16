import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { shelf, isDoc } from '../src/sequence.js'

const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
const catalog = json('src/catalog.json')
const book = (l) => json('public/biblioteca/' + l.key + '.json')
const sources = (id) => json('content/' + id + '/fontes.json')
const pages = (id) => catalog.find((t) => t.id === id).lessons.filter((l) => l.kind === 'integral')

for (const id of ['javascript', 'go']) {
  test(id + ' · cada tradução corresponde a uma página, sem misturar os guias de consulta', () => {
    const { revision, sections } = sources(id)
    const original = Object.values(sections).flat()
    assert.equal(new Set(original).size, original.length)
    const volume = pages(id)
    const translated = volume.map((l) => l.source)
    assert.equal(new Set(translated).size, volume.length)
    const ordered = Map.groupBy(volume, (l) => l.group)
    assert.deepEqual(Array.from(ordered.values()).flat(), volume)
    if (id === 'javascript')
      assert.deepEqual(
        original.filter((url) => translated.includes(url)),
        translated,
      )
    for (const [i, page] of volume.entries()) {
      assert.equal(shelf(page), 'integra')
      assert.equal(isDoc(page), false)
      assert.equal(page.page, i + 1)
      assert.equal(page.pages, volume.length)
      assert.ok(original.includes(page.source))
      assert.equal(page.revision, revision)
      assert.ok(page.file && !page.file.startsWith('/') && !page.file.includes('..'))
      const { html, coverage } = book(page)
      assert.doesNotMatch(
        html,
        /<!--\s*fala:|&lt;!--\s*fala:|{{(?:jsxref|domxref|EmbedLiveSample|Compat|PreviousNext|Specifications|raw|code)\b/,
        page.key,
      )
      assert.equal(coverage.examples, coverage.spoken, page.key)
      assert.equal(coverage.examples, (html.match(/class="example"/g) || []).length, page.key)
      for (const [, src] of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
        assert.ok(src.startsWith('./biblioteca/' + id + '/') && existsSync('public/' + src), src)
      }
    }
  })
}

test('os volumes completos cobrem todos os endereços e os exemplos da revisão', () => {
  // Contagens dos exemplos e saídas preservados nas páginas publicadas nesta edição.
  for (const [id, group, size, examples] of [
    ['go', 'Introdução e instalação', 4, 22],
    ['go', 'Tour de Go', 103, 164],
    ['go', 'Tutoriais', 18, 219],
    ['go', 'Bancos de dados', 9, 19],
    ['go', 'Módulos', 9, 102],
    ['javascript', 'Guia de JavaScript', 38, 951],
  ]) {
    const originals = sources(id).sections[group]
    const volume = pages(id).filter((p) => originals.includes(p.source))
    assert.equal(originals.length, size, group)
    assert.deepEqual(new Set(volume.map((l) => l.source)), new Set(originals), group)
    assert.equal(
      volume.reduce((n, l) => n + book(l).coverage.examples, 0),
      examples,
      group,
    )
  }
  const classes = pages('javascript').filter((l) => l.source.includes('/Reference/Classes'))
  assert.equal(classes.length, 7)
  assert.equal(
    classes.reduce((n, l) => n + book(l).coverage.examples, 0),
    86,
  )
  assert.equal(book({ key: 'go/integra-go-effective' }).coverage.examples, 153)
  assert.equal(book({ key: 'go/integra-web-wiki' }).coverage.examples, 44)
})
test('a navegação usa a biblioteca local e mantém o acesso às demonstrações da MDN', () => {
  const guide = book({ key: 'javascript/integra-js-guia' }).html
  assert.match(guide, /href="#\/aula\/javascript\/integra-js-introducao"/)
  assert.match(guide, /href="#\/aula\/javascript\/integra-js-referencia"/)
  const cookbook = book({ key: 'javascript/integra-js-datas-receitas' }).html
  assert.match(
    cookbook,
    /https:\/\/developer\.mozilla\.org\/[^"]*Cookbook#calendar_input_element" target="_blank"/,
  )
  const go = book({ key: 'go/integra-go-inicio' }).html
  assert.match(go, /href="#\/aula\/go\/integra-tour-welcome-1"/)
  assert.match(go, /href="#\/aula\/go\/integra-web-wiki"/)
})
