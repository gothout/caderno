import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makePlan, pending, suggestion, isDoc } from '../src/sequence.js'
const read = (f) => readFileSync(f, 'utf8')
const tracks = Object.fromEntries(JSON.parse(read('src/catalog.json')).map((t) => [t.id, t]))
const plan = makePlan(tracks)
const path = plan.flatMap((p) => p.items)
test('linha do tempo livre, com Go, fundamentos de front-end e os frameworks', () => {
  assert.deepEqual(
    plan.map((p) => p.id),
    ['go', 'html', 'css', 'javascript', 'laravel', 'vue'],
  )
  assert.equal(new Set(path.map((l) => l.key)).size, path.length)
  assert.equal(path[0].key, 'go/instalacao')
  const first = plan[3].items[0]
  assert.equal(pending(path, {}, first.key)[0], first)
  const done = Object.fromEntries(plan[3].items.map((l) => [l.key, true]))
  assert.equal(pending(path, done, first.key)[0].key, 'laravel/arquitetura')
  assert.equal(pending(path, { [path.at(-1).key]: true }, path.at(-1).key)[0], path[0])
  assert.equal(suggestion(path, 0).items.length, 0)
  assert.equal(suggestion(path, 1).items.length, 1)
  for (const t of Object.values(tracks)) {
    assert.ok(t.lessons.some(isDoc), t.id + ' sem documentação')
    assert.ok(
      t.lessons.some((l) => !isDoc(l)),
      t.id + ' sem aulas',
    )
  }
})
test('todos os imports do Laravel Go apontam para os pacotes públicos da versão instalada', () => {
  const api = JSON.parse(read('content/laravel/simbolos.json'))
  const imported = new Set()
  for (const t of Object.values(tracks)) {
    for (const l of t.lessons) {
      const text = read('content/' + l.key + '.md')
      assert.doesNotMatch(text, /(?:go get\s+|["`])github\.com\/laravel\/go-framework/, l.key)
      assert.doesNotMatch(
        text,
        /session\.Value\[|rate\.TooManyAttempts\b|middleware\.EnsureFeatureIsActive|laraveltest\.FakeFeature/,
        l.key,
      )
      for (const [, p] of text.matchAll(/"(go\.laravel\.com(?:\/[a-z0-9/-]+)?)"/g)) {
        assert.ok(Object.hasOwn(api, p), l.key + ' importou ' + p)
        imported.add(p)
      }
    }
  }
  for (const p of ['routing', 'config', 'web']) assert.ok(imported.has('go.laravel.com/' + p))
})
test('índices locais trazem descrições e levam ao próprio material de cada trilha', () => {
  const counts = { go: 185, html: 649, css: 1180, javascript: 1346, laravel: 73, vue: 207 }
  for (const [id, n] of Object.entries(counts)) {
    const { rows, version } = JSON.parse(read('public/biblioteca/' + id + '/indice-tecnico.json'))
    assert.equal(rows.length, n, id)
    assert.ok(version)
    assert.ok(read('public/biblioteca/' + id + '/CREDITS.txt').length > 200)
    const keys = new Set(tracks[id].lessons.map((l) => l.key))
    const missing = []
    for (const r of rows) {
      if (typeof r.text !== 'string' || r.text.trim().length < 9) missing.push(r.name)
      assert.ok(keys.has(r.key), id + ' → ' + r.name + ' → ' + r.key)
      if (r.url) assert.match(r.url, /^https:\/\//)
      if (r.versions) assert.equal(r.versions.length, 3)
      if (['go', 'laravel'].includes(id)) assert.ok(Array.isArray(r.symbols), r.name)
    }
    assert.deepEqual(missing, [], id + ' com entradas sem explicação')
    if (id === 'html') assert.equal(rows.filter((r) => r.group === 'Elementos').length, 138)
    if (id === 'css') assert.equal(rows.filter((r) => r.group === 'Propriedades').length, 792)
    if (id === 'laravel') {
      for (const [name, slug] of [
        ['config', 'configuration'],
        ['routing', 'routing'],
        ['web', 'responses'],
      ]) {
        assert.equal(rows.find((r) => r.name === 'go.laravel.com/' + name).key, 'laravel/' + slug)
      }
    }
  }
})
test('os identificadores qualificados nos exemplos com import existem no módulo do servidor', () => {
  const packages = JSON.parse(read('content/laravel/simbolos.json'))
  const known = new Map(
    Object.entries(packages).map(([pkg, entries]) => [
      pkg,
      new Set(entries.map((s) => s.match(/^(?:func|type|var|const) (\w+)/)?.[1]).filter(Boolean)),
    ]),
  )
  let checked = 0
  for (const t of Object.values(tracks))
    for (const l of t.lessons) {
      const source = read('content/' + l.key + '.md')
      for (const [, block] of source.matchAll(/```go\s+([\s\S]*?)```/g)) {
        for (const [, alias, pkg] of block.matchAll(
          /^\s*(?:(\w+)\s+)?"(go\.laravel\.com[\w/-]*)"/gm,
        )) {
          const name = alias || (pkg === 'go.laravel.com' ? 'laravel' : pkg.split('/').at(-1))
          for (const [, prefix, symbol] of block.matchAll(/(?<![.\w])(\w+)\.([A-Z]\w*)/g)) {
            if (name !== prefix) continue
            assert.ok(known.get(pkg)?.has(symbol), l.key + ' → ' + pkg + '.' + symbol)
            checked++
          }
        }
      }
    }
  assert.ok(checked > 500)
})
