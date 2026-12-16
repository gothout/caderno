import { terms } from '../src/glossary.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const catalog = json('src/catalog.json')
const all = catalog.flatMap((t) => t.lessons)
const book = (l) => json('public/biblioteca/' + l.key + '.json')
const keys = new Set(all.map((l) => l.key))
const ids = Object.fromEntries(
  all.map((l) => [
    l.key,
    new Set([...book(l).html.matchAll(/ id="parte-([^"]+)"/g)].map((m) => m[1])),
  ]),
)
test('glossário tem definições e aulas correspondentes', () => {
  for (const [name, meaning, key] of terms) assert.ok(name && meaning && keys.has(key), key)
  assert.match(book({ key: 'laravel/broadcasting' }).html, /data-term="WebSocket"/)
})
test('catálogo, roteiros e fontes', () => {
  assert.deepEqual(
    catalog.map((t) => t.id),
    ['laravel', 'go', 'html', 'css', 'javascript', 'vue'],
  )
  assert.equal(keys.size, all.length)
  assert.equal(catalog[0].lessons.length, 74)
  assert.deepEqual(
    catalog[0].lessons.slice(68).map((l) => l.slug),
    ['development', 'upgrading', 'services', 'websockets', 'upgrade', 'search'],
  )
  for (const l of all) {
    assert.match(l.source, /^https:\/\//)
    assert.ok(l.question?.endsWith('?'), l.key + ' sem pergunta de revisão')
    assert.ok(book(l).html.length >= 250, l.key + ' sem texto')
    assert.ok(l.minutes >= 1, l.key)
  }
})
test('a edição de Laravel Go cobre as seções, os exemplos e as tabelas da edição main', () => {
  const html = catalog[0].lessons
    .slice(5, 68)
    .map((l) => book(l).html)
    .join('')
  assert.equal((html.match(/<table>/g) || []).length, 115)
  assert.equal((html.match(/class="example"/g) || []).length, 1663)
  assert.ok((html.match(/ id="parte-/g) || []).length >= 1134)
})
test('os links internos e o sumário apontam para seções existentes', () => {
  for (const l of all) {
    const { html, headings } = book(l)
    for (const { anchor } of headings) assert.ok(ids[l.key].has(anchor), l.key + ' #' + anchor)
    for (const [, k, anchor] of html.matchAll(
      /href="#\/aula\/([-a-z0-9]+\/[-a-z0-9]+)(?:\/([^"]+))?"/g,
    )) {
      assert.ok(keys.has(k), l.key + ' → ' + k)
      if (anchor) assert.ok(ids[k].has(anchor), l.key + ' → ' + k + ' #' + anchor)
    }
    assert.doesNotMatch(
      html,
      /<(?:script|iframe|object|embed|style|link|form|video|audio)\b|<(?:a|img) [^>]*(?:href|src)="(?:javascript|data):/i,
    )
  }
})
test(
  'arquivos de áudio correspondem aos capítulos e à voz Santa',
  { skip: !process.env.AUDIO_COMPLETO },
  () => {
    const manifest = json('public/audio/index.json')
    assert.equal(Object.keys(manifest).length, all.length)
    for (const l of all) {
      const a = manifest[l.key]
      assert.ok(a && a.duration > 5, l.key)
      assert.equal(a.voice, 'pm_santa')
      assert.equal(a.sha256, l.sha256, l.key)
      const raw = fs.readFileSync('public/audio/' + l.key + '.mp3')
      assert.equal(raw.byteLength, a.bytes)
      assert.equal(createHash('sha256').update(raw).digest('hex'), a.mp3sha256)
    }
  },
)
