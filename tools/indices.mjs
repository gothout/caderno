// Catálogos técnicos locais. Os textos das aulas e dos podcasts são mantidos à parte.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const data = require('@mdn/browser-compat-data')
const css = require('mdn-data').css
const read = (p) => readFileSync(p, 'utf8')
const json = (p) => JSON.parse(read(p))
const sourceKey = (url) => url?.replace(/\/([a-z]{2}-[A-Z]{2})\/docs\//, '/docs/').replace(/#.*$/, '')
function support(item) {
  if (!item) return '—'
  const choices = Array.isArray(item) ? item : [item]
  const version = choices.find(
    (s) => s.version_added && !s.version_removed && !s.prefix && !s.alternative_name && !s.flags,
  )
  if (!version) return '—'
  return (
    (version.version_added === true ? 'Sim' : version.version_added) +
    (version.partial_implementation ? ' (parcial)' : '')
  )
}
function compat(c) {
  if (!c) return {}
  const s = c.support
  const marks = []
  if (c.status?.deprecated) marks.push('Obsoleto')
  if (c.status?.experimental) marks.push('Experimental')
  if (c.status?.standard_track === false) marks.push('Fora do padrão')
  return {
    url: c.mdn_url || (Array.isArray(c.spec_url) ? c.spec_url[0] : c.spec_url),
    marks,
    versions: s ? [support(s.chrome), support(s.firefox), support(s.safari)] : undefined,
  }
}
const localJson = (file) => Object.assign(Object.create(null), json(file))
const elements = json('content/html/elementos.json')
const attributes = localJson('content/html/atributos.json')
const properties = localJson('content/css/propriedades.json')
const extras = localJson('content/css/recursos.json')
const jsFeatures = localJson('content/javascript/recursos.json')
const cssTopics = {
  sintaxe: /syntax|extension|namespace|custom-media|import|charset|^@private/,
  variaveis: /custom propert|properties and values|^@property|^@function|^@apply|^@mixin|^@contents/,
  cores: /color|blend|palette/,
  cascata: /cascade|cascading|inherit|^@layer/,
  caixa: /display|box sizing|box model/,
  escopo: /scope|nesting|shadow/,
  posicao: /anchor position|position|z-index|^@position/,
  grid: /grid/,
  flex: /flex|alignment|gap/,
  rolagem: /scroll anchor|scroll snap|cssom/,
  overflow: /overflow|overscroll|scrollbar/,
  fontes: /fonts?|font-face/,
  fluxo: /inline|writing mode|logical|ruby/,
  colunas: /table|fragmentation|column|paged|^@page/,
  efeitos: /filter|mask|shape|composit|svg|vector/,
  responsivo: /contain|conditional|media|supports/,
  listas: /lists|counter|generated content|quotes/,
  vistas: /view.transition/,
  transicoes: /transform|transition|will.change|easing|^@starting-style/,
  animacoes: /animation|motion path|keyframes|^animation/,
  fundos: /images|background|border/,
  texto: /text|highlight|speech/,
  foco: /user interface|pointer events|cursor|appearance/,
  medidas: /units|viewport|environment/,
}
function cssTopic(row) {
  if (row.group === 'Seletores') return 'css-ref-seletores'
  const terms = [
    ...(css.properties[row.name]?.groups || css.functions[row.name]?.groups || []),
    row.name,
  ]
    .join(' ')
    .toLowerCase()
  const group = Object.entries(cssTopics).find(([, pattern]) => pattern.test(terms))
  return 'css-ref-' + (group?.[0] || (row.group === 'Tipos e funções' ? 'medidas' : 'sintaxe'))
}
function jsTopic(r) {
  const group = {
    Classes: 'class',
    Sintaxe: 'lexico',
    Instruções: 'instrucoes',
    Operadores: 'operadores',
    'Expressões regulares': 'regex-sintaxe',
    Funções: 'function',
  }
  if (group[r.group]) return 'js-ref-' + group[r.group]
  const root = r.name.split('.')[0]
  const chapters = {
    Symbol: 'simbolos',
    Boolean: 'simbolos',
    AsyncIterator: 'protocolos',
    Iterator: 'iterator',
    AsyncGenerator: 'generators',
    Generator: 'generators',
    Temporal: 'tempo-ref',
    Reflect: 'reflect',
    Proxy: 'reflect',
    Promise: 'promise',
    Math: 'math',
    Intl: 'intl-formatos',
    DataView: 'buffers',
    ArrayBuffer: 'buffers',
    SharedArrayBuffer: 'buffers',
    FinalizationRegistry: 'referencias-fracas',
    WeakRef: 'referencias-fracas',
    WeakMap: 'map',
    WeakSet: 'set',
    AsyncDisposableStack: 'disposable',
    DisposableStack: 'disposable',
    Atomics: 'atomics',
    JSON: 'json',
    RegExp: 'regexp',
    Date: 'date',
    BigInt: 'number',
    String: 'string',
    Number: 'number',
    parseInt: 'number',
    Array: 'array',
    Object: 'object',
    Set: 'set',
    Map: 'map',
  }
  return (
    'js-ref-' +
    (chapters[root] ||
      (/Error$/.test(root)
        ? 'erros-padrao'
        : /Function/.test(root)
          ? 'function'
          : /Array$/.test(root)
            ? 'typedarray'
            : 'globais'))
  )
}
function enrich(row, id) {
  if (id === 'html') {
    const tag = row.name.match(/^<([a-z0-9]+)/)?.[1]
    const item = elements[tag]
    const key = row.name.split(' · ').at(-1)
    row.text = row.group === 'Elementos' ? item?.text : attributes[row.name] || attributes[key]
    row.slug = item?.slug || 'html-ref-idiomas'
  }
  if (id === 'css')
    row.text = row.group === 'Propriedades' ? properties[row.name] : extras[row.group]?.[row.name]
}
function excerpt(line) {
  if (!line?.match(/^[-|] /) || line.length > 2800) return
  const cleaned = line
    .replace(/\[([^\]\n]+)\]\([^)]+\)/g, '$1')
    .replace(/^[|-]\s*|\s*\|$/g, '')
    .replace(/[`*]/g, '')
    .replace(/\s*\|\s*/g, ' — ')
  if (cleaned.length >= 18 && cleaned.length <= 360) return cleaned
}
function htmlIndex() {
  const rows = []
  for (const [name, e] of Object.entries(data.html.elements)) {
    rows.push({ name: '<' + name + '>', group: 'Elementos', ...compat(e.__compat) })
    for (const [a, v] of Object.entries(e)) {
      if (a === '__compat' || !v.__compat) continue
      rows.push({
        name:
          name === 'input' && a.startsWith('type_')
            ? '<input type="' + a.slice(5) + '">'
            : '<' + name + '> · ' + a,
        group: 'Atributos e recursos',
        ...compat(v.__compat),
      })
    }
  }
  for (const [name, e] of Object.entries(data.html.global_attributes))
    rows.push({
      name: name === 'data_attributes' ? 'data-*' : name,
      group: 'Atributos globais',
      ...compat(e.__compat),
    })
  return rows
}
function cssIndex() {
  const rows = []
  for (const [id, title, key] of [
    ['properties', 'Propriedades', 'properties'],
    ['at-rules', 'Regras @', 'atRules'],
    ['selectors', 'Seletores', 'selectors'],
    ['types', 'Tipos e funções', 'functions'],
  ]) {
    const seen = new Set()
    function add(name, info, mdn) {
      if (seen.has(name)) return
      seen.add(name)
      const example = id === 'selectors' || id === 'types' ? notation(info) : undefined
      const row = {
        name,
        group: title,
        example: example !== name ? example : undefined,
        ...compat(info),
      }
      row.url ||= mdn?.mdn_url
      row.syntax = mdn?.syntax
      if (typeof mdn?.inherited === 'boolean') row.inherited = mdn.inherited
      if (typeof mdn?.initial === 'string' && !/[a-z][A-Z]/.test(mdn.initial))
        row.initial = mdn.initial
      rows.push(row)
    }
    for (const [k, v] of Object.entries(data.css[id])) {
      const c = v.__compat
      const path = c?.mdn_url?.split('/').at(-1)?.split('#')[0]
      const name =
        id === 'at-rules'
          ? '@' + k
          : id === 'selectors' && path?.startsWith(':')
            ? path
            : id === 'types' && css.functions[k + '()']
              ? k + '()'
              : k
      add(name, c, css[key][name] || (id === 'types' ? css.types[k] : undefined))
    }
    for (const [name, entry] of Object.entries(css[key])) if (!seen.has(name)) add(name, null, entry)
  }
  return rows
}
// Os nomes da base de compatibilidade nem sempre coincidem com o código que se escreve.
function notation(c) {
  const code = c?.description?.match(/<code>([^<]+)<\/code>/)?.[1]
  return code?.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
}
function jsIndex() {
  const rows = []
  const groupNames = {
    builtins: 'Objetos integrados',
    classes: 'Classes',
    functions: 'Funções',
    grammar: 'Sintaxe',
    operators: 'Operadores',
    regular_expressions: 'Expressões regulares',
    statements: 'Instruções',
  }
  function visit(group, node, prefix = '') {
    for (const [k, v] of Object.entries(node)) {
      if (k === '__compat') continue
      const name = prefix ? prefix + '.' + k : k
      if (v.__compat) {
        const example = group !== 'builtins' ? notation(v.__compat) : undefined
        rows.push({
          name,
          example: example !== name ? example : undefined,
          group: groupNames[group],
          ...compat(v.__compat),
        })
      }
      if (group === 'builtins') visit(group, v, name)
    }
  }
  for (const [group, v] of Object.entries(data.javascript)) visit(group, v)
  return rows
}
const lg = {
  '': 'projeto',
  auth: 'authentication',
  broadcast: 'broadcasting',
  cookie: 'cookies',
  crypt: 'encryption',
  date: 'time',
  db: 'database',
  event: 'events',
  factory: 'factories',
  feature: 'feature-flags',
  hash: 'hashing',
  httpclient: 'http-client',
  inspiring: 'console',
  laraveltest: 'testing',
  log: 'logging',
  model: 'models',
  notification: 'notifications',
  number: 'strings',
  numeric: 'strings',
  process: 'processes',
  queue: 'queues',
  rate: 'rate-limiting',
  schedule: 'scheduling',
  storage: 'filesystem',
  str: 'strings',
  task: 'tasks',
  view: 'views',
  web: 'responses',
  workflow: 'workflows',
  config: 'configuration',
}
function packages(id) {
  const descriptions = localJson('content/' + id + '/descricoes.json')
  const mapped = id === 'go' ? json('content/go/pacotes.json') : {}
  return Object.entries(json('content/' + id + '/simbolos.json')).map(([name, symbols]) => {
    const short = name.replace(/^go[.]laravel[.]com\/?/, '').split('/')[0]
    const slug =
      id === 'go'
        ? mapped[name]
        : short.endsWith('test')
          ? 'testing'
          : name.endsWith('/social')
            ? 'social-login'
            : lg[short] || short
    return {
      name,
      symbols,
      text: descriptions[name],
      group: id === 'go' ? 'Biblioteca padrão' : 'Laravel Go',
      url: 'https://pkg.go.dev/' + name,
      slug,
    }
  })
}
export function buildIndices(catalog, root) {
  for (const { id, lessons } of catalog) {
    const chapters = lessons
      .filter((l) => l.kind !== 'integral')
      .map((l) => ({ ...l, text: read('content/' + l.key + '.md') }))
    const mapped = new Map(),
      tips = new Map()
    const vue = []
    for (const l of chapters) {
      mapped.set(sourceKey(l.source), l.slug)
      for (const m of l.text.matchAll(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g)) {
        const [, label, url] = m
        if (['vue', 'javascript'].includes(id)) {
          const start = l.text.lastIndexOf('\n', m.index) + 1
          const note = excerpt(l.text.slice(start).split('\n')[0])
          if (note) tips.set(url, note)
        }
        if (
          id === 'vue' &&
          l.kind === 'doc' &&
          url.startsWith('https://vuejs.org/api/') &&
          url.includes('#')
        ) {
          if (!vue.some((row) => row.url === url))
            vue.push({ name: label.replace(/[`*]/g, ''), group: l.title, url, slug: l.slug })
        }
        if (id === 'javascript' && l.kind === 'doc' && url.includes('/Reference/'))
          mapped.set(sourceKey(url), l.slug)
      }
    }
    const rows =
      id === 'html'
        ? htmlIndex()
        : id === 'css'
          ? cssIndex()
          : id === 'javascript'
            ? jsIndex()
            : id === 'vue'
              ? vue
              : packages(id)
    const local = new Map(chapters.map((l) => [l.slug, l]))
    for (const r of rows) {
      enrich(r, id)
      const ref = sourceKey(r.url)
      if (id === 'vue') r.text = tips.get(r.url)
      if (id === 'javascript')
        r.text =
          tips.get(r.url?.replace('mozilla.org/docs/', 'mozilla.org/en-US/docs/')) ||
          jsFeatures[r.name]
      let lesson = local.get(r.slug) || local.get(mapped.get(ref))
      if (
        id === 'javascript' &&
        r.group === 'Objetos integrados' &&
        !r.name.includes('.') &&
        jsTopic(r) !== 'js-ref-globais'
      )
        lesson = local.get(jsTopic(r))
      if (!lesson && id === 'javascript' && ref)
        lesson = local.get(mapped.get(ref.slice(0, ref.lastIndexOf('/'))))
      if (id === 'css' && r.group === 'Seletores') lesson = local.get('css-ref-seletores')
      if (id === 'css' && r.group === 'Propriedades') lesson = local.get(cssTopic(r))
      if (!lesson && ['html', 'css'].includes(id)) {
        const term = r.name.match(/^<([a-z0-9]+)/)?.[1] || r.name
        lesson = chapters.find(
          (l) =>
            l.kind === 'doc' &&
            (l.text.includes('`' + term + '`') ||
              l.text.includes('<' + term + '>') ||
              l.text.includes(' ' + term + ':')),
        )
      }
      if (!lesson && id === 'css') lesson = local.get(cssTopic(r))
      if (!lesson && id === 'javascript') lesson = local.get(jsTopic(r))
      delete r.slug
      if (lesson) r.key = lesson.key
      if (r.url && !r.url.startsWith('https://')) delete r.url
    }
    const table = {
      rows,
      version: ['go', 'laravel', 'vue'].includes(id)
        ? { go: 'Go 1.27.4', laravel: 'Laravel Go v0.4.0', vue: 'Vue 3' }[id]
        : 'MDN Browser Compat Data ' + data.__meta.version,
    }
    writeFileSync(root + '/' + id + '/indice-tecnico.json', JSON.stringify(table))
    console.log(
      id,
      rows.length,
      'entradas no índice,',
      rows.filter((r) => r.key).length,
      'com capítulo associado.',
    )
  }
}
