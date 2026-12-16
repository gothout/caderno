import { buildIndices } from './indices.mjs'
import { terms } from '../src/glossary.js'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/common'
import { icons as logos } from '@iconify-json/logos'
import { icons as devicons } from '@iconify-json/devicon'

const root = 'public/biblioteca'
const catalog = []
const entries = new Map()
const official = new Map()
const origin = (url) =>
  url
    .split('#')[0]
    .replace(/\.html$|\/$/g, '')
    .replace(/\/index$/, '')
    .toLowerCase()
    .replace(/^https:\/\/go\.dev\/tour$/, 'https://go.dev/tour/welcome/1')
    .replace(
      /^https:\/\/go\.dev\/doc\/modules\/pruning$/,
      'https://go.dev/doc/modules/managing-dependencies',
    )
    .replace(/^https:\/\/go\.dev\/doc\/install-source$/, 'https://go.dev/doc/install/source')
const anchorPattern = /^<a (?:name|id)="([-\w.]+)"><\/a>\s*$/gm
const material = new Map()
const search = {}
const tracks = [
  ['laravel', 'Laravel Go', 'Back-end', '#ff655b', logos, 'laravel'],
  ['go', 'Go', 'Back-end', '#42c9ed', logos, 'go'],
  ['html', 'HTML', 'Front-end', '#ff8156', devicons, 'html5'],
  ['css', 'CSS', 'Front-end', '#599bff', devicons, 'css3'],
  ['javascript', 'JavaScript', 'Front-end', '#f7d244', logos, 'javascript'],
  ['vue', 'Vue.js', 'Front-end', '#46cf9d', logos, 'vue'],
]
const questions = Object.create(null)
for (const file of fs.readdirSync('tools/audio').filter((n) => /^perguntas.*[.]txt$/.test(n))) {
  for (const line of fs.readFileSync('tools/audio/' + file, 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue
    const i = line.indexOf(' '),
      slug = line.slice(0, i)
    if (i < 1 || questions[slug] || !line.endsWith('?'))
      throw Error('Pergunta inválida ou repetida em ' + slug)
    questions[slug] = line.slice(i + 1)
  }
}
const hash = (s) => createHash('sha256').update(s).digest('hex')
const read = (file) => fs.readFileSync(file, 'utf8')
const put = (file, data) =>
  fs.writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data))
const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
fs.mkdirSync('public/marcas', { recursive: true })
for (const [id, title, area, color, lib, icon] of tracks) {
  const logo = lib.icons[icon]
  put(
    'public/marcas/' + id + '.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      (logo.width ?? lib.width) +
      ' ' +
      (logo.height ?? lib.height) +
      '">' +
      logo.body +
      '</svg>',
  )
  const dir = 'content/' + id
  fs.mkdirSync(root + '/' + id, { recursive: true })
  const records = JSON.parse(read(dir + '/index.json'))
  const volumes = fs
    .readdirSync(dir)
    .filter((name) => /^traducoes-.+[.]json$/.test(name))
    .sort()
  for (const file of fs.readdirSync(dir, { recursive: true })) {
    if (!/\.(png|jpe?g|webp|gif)$/i.test(file)) continue
    const dst = path.join(root, id, file)
    fs.mkdirSync(path.dirname(dst), { recursive: true })
    fs.copyFileSync(path.join(dir, file), dst)
  }
  const pages = volumes.flatMap((file) => JSON.parse(read(dir + '/' + file)))
  const indexFile = dir + '/fontes.json'
  const sources = fs.existsSync(indexFile) ? JSON.parse(read(indexFile)) : null
  const urls = Object.values(sources?.sections || {}).flat()
  if (id === 'javascript') pages.sort((a, b) => urls.indexOf(a.source) - urls.indexOf(b.source))
  let group = 'Guia de JavaScript'
  pages.forEach((entry, i) => {
    if (!urls.includes(entry.source) || entry.revision !== sources.revision)
      throw Error('Página fora do mapa desta edição ' + entry.source)

    const canonical = origin(entry.source)
    if (
      official.has(canonical) ||
      !entry.question.endsWith('?') ||
      !entry.slug.startsWith('integra-') ||
      !/^[a-f0-9]{40}$/.test(entry.revision)
    )
      throw Error('Página inválida ou repetida ' + entry.slug)
    const key = id + '/' + entry.slug
    const raw = read('content/' + key + '.md')
    const anchors = new Set([...raw.matchAll(anchorPattern)].map((m) => m[1]))
    official.set(canonical, { key, anchors })
    // Separe capítulos contíguos sem alterar a sequência do guia ou do audiobook.
    if (id === 'javascript' && entry.source.includes('/Guide')) {
      const topic = entry.source.split('/Guide/')[1]?.split('/')[0]
      const beginnings = {
        Introduction: 'Fundamentos',
        Representing_dates_times: 'Datas e horários',
        Regular_expressions: 'Expressões regulares',
        Indexed_collections: 'Coleções, objetos e classes',
        Using_promises: 'Promises, tipos e recursos',
        Internationalization: 'Internacionalização e módulos',
        Language_overview: 'Assuntos avançados',
      }
      if (beginnings[topic]) group = 'Guia de JavaScript · ' + beginnings[topic]
      entry.group = group
    }
    records.push({ ...entry, kind: 'integral', page: i + 1, pages: pages.length })
  })
  const lessons = records.map((e, number) => {
    const key = id + '/' + e.slug
    if (entries.has(key) || !/^[-a-z0-9]+$/.test(e.slug) || !/^https:\/\//.test(e.source))
      throw Error('Entrada inválida ' + key)
    const item = { ...e, key, id, number: number + 1, question: e.question || questions[e.slug] }
    entries.set(key, item)
    return item
  })
  for (const f of ['LICENSE.txt', 'CREDITS.txt', 'fontes.json']) {
    if (fs.existsSync(dir + '/' + f)) fs.copyFileSync(dir + '/' + f, root + '/' + id + '/' + f)
  }
  catalog.push({ id, title, area, color, lessons })
}
for (const item of entries.values()) {
  if (item.kind === 'integral') continue
  const page = official.get(origin(item.source))
  if (page) item.translation = page.key
}
const referenceRoot = 'content/laravel/consulta'
const references = JSON.parse(read(referenceRoot + '/index.json'))
// As tabelas de consulta complementam a explicação narrada de cada seção.
function withReferences({ id, slug }, raw) {
  if (id !== 'laravel' || !references[slug]) return raw
  const tables = JSON.parse(read(referenceRoot + '/' + slug + '.json'))
  const anchors = references[slug]
  if (tables.length !== anchors.length) throw Error('Tabelas incompletas em ' + slug)
  const parts = raw.split(/(?=^<a name=")/m)
  for (const [n, anchor] of anchors.entries()) {
    const pos = parts.findIndex((part) => part.startsWith('<a name="' + anchor + '">'))
    if (pos < 0) throw Error('Seção inexistente em ' + slug + ' #' + anchor)
    parts[pos] = parts[pos].trimEnd() + '\n\n' + tables[n].trim() + '\n\n'
  }
  return parts.join('')
}
const hrefs = []
const md = new MarkdownIt({ html: false, linkify: false, typographer: false })
const esc = md.utils.escapeHtml
// Marque apenas a primeira ocorrência em um parágrafo, preservando links e código.
const glossary = new Map(terms.map(([name]) => [name.toLowerCase(), name]))
const pattern = new RegExp(
  '(?<![\\p{L}\\p{N}_./])(' + [...glossary.keys()].join('|') + ')(?![\\p{L}\\p{N}_/])',
  'giu',
)
md.core.ruler.push('glossary', (state) => {
  const seen = new Set()
  for (const [i, t] of state.tokens.entries()) {
    if (t.type !== 'inline' || state.tokens[i - 1]?.type !== 'paragraph_open') continue
    let linked = false
    for (const c of t.children) {
      if (c.type === 'link_open') linked = true
      if (c.type === 'link_close') linked = false
      if (c.type !== 'text' || linked) continue
      c.type = 'glossary_text'
      c.content = esc(c.content).replace(pattern, (v) => {
        const term = glossary.get(v.toLowerCase())
        if (!term || seen.has(term)) return v
        seen.add(term)
        return (
          '<button type="button" class="term" data-term="' +
          esc(term) +
          '" aria-label="Consultar ' +
          esc(term) +
          ' no glossário">' +
          v +
          '</button>'
        )
      })
    }
  }
})
md.renderer.rules.glossary_text = (tokens, i) => tokens[i].content
md.renderer.rules.fence = md.renderer.rules.code_block = (tokens, i) => {
  const t = tokens[i],
    lang = t.info.split(/\s+/)[0].toLowerCase()
  const raw = t.content.replace(/\n$/, '')
  const html = hljs.getLanguage(lang)
    ? hljs.highlight(raw, { language: lang, ignoreIllegals: true }).value
    : esc(raw)
  return (
    '<div class="example"><div class="example-head"><span>' +
    esc(lang || 'Exemplo') +
    '</span><button type="button" data-copy>Copiar</button></div><pre tabindex="0"><code>' +
    html +
    '</code></pre></div>\n'
  )
}
md.renderer.rules.link_open = (tokens, i, opts, env, self) => {
  const token = tokens[i]
  const href = token.attrGet('href')
  const page = official.get(origin(href))
  const fragment = href === 'https://go.dev/doc/#articles' ? 'codewalks' : href.split('#')[1]
  // Certos exemplos interativos só rodam na página de origem.
  const externalDemo = /na MDN|página original/i.test(tokens[i + 1]?.content || '')
  if (
    !externalDemo &&
    page &&
    (fragment || page.key !== env.key) &&
    (!fragment || page.anchors.has(fragment))
  ) {
    token.attrSet('href', '#/aula/' + page.key + (fragment ? '/' + fragment : ''))
    hrefs.push([env.key, page.key, fragment])
  } else if (/^(https?:|mailto:)/i.test(href)) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  } else {
    const [file, anchor] = href.split('#')
    const key = file ? path.posix.normalize(env.id + '/' + file.replace(/\.md$/, '')) : env.key
    if (entries.has(key)) {
      token.attrSet('href', '#/aula/' + key + (anchor ? '/' + anchor : ''))
      hrefs.push([env.key, key, anchor])
    } else {
      console.warn('Link relativo externo', env.key, href)
      token.attrSet('href', new URL(href, env.source).href)
    }
  }
  return self.renderToken(tokens, i, opts)
}
const renderImage = md.renderer.rules.image
md.renderer.rules.image = (tokens, i, opts, env, self) => {
  const token = tokens[i]
  if (!env.integral) return renderImage(tokens, i, opts, env, self)
  const src = token.attrGet('src')
  if (!src?.startsWith('./biblioteca/' + env.id + '/') || !fs.existsSync(path.join('public', src)))
    throw Error('Ilustração ausente em ' + env.key + ': ' + src)
  const image = renderImage(tokens, i, opts, env, self)
  return (
    '<button type="button" class="figure-preview" aria-haspopup="dialog">' +
    image +
    '<span>Ampliar imagem</span></button>'
  )
}
md.renderer.rules.table_open = () => '<div class="table-scroll" tabindex="0"><table>'
md.renderer.rules.table_close = () => '</table></div>'
const targets = new Map()
for (const item of entries.values()) {
  const { id, key } = item
  const file = 'content/' + key + '.md'
  const raw = read(file)
  if (!raw.trim()) throw Error('Aula sem conteúdo ' + key)
  const originalAnchors = {}
  const integral = item.kind === 'integral'
  const script = /<!--\s*fala:\s*([\s\S]+?)\s*-->/g
  const spoken = integral ? [...raw.matchAll(script)].length : 0
  const body = withReferences(item, integral ? raw.replace(script, '') : raw)
    .split('\n')
    .map((line, i) => {
      const m = line.match(/^<a (?:name|id)="([-\w.]+)"><\/a>\s*$/)
      if (m) {
        originalAnchors[i + 1] = m[1]
        return ''
      }
      return line.replace(
        /^> \[!(NOTE|WARNING|TIP|CAUTION|IMPORTANT)\]\s*$/,
        (_, v) =>
          '> **' +
          {
            NOTE: 'Nota',
            TIP: 'Dica',
            WARNING: 'Atenção',
            CAUTION: 'Cuidado',
            IMPORTANT: 'Importante',
          }[v] +
          '**',
      )
    })
    .join('\n')
  const env = { key, id, source: item.source, integral }
  const tokens = md.parse(body, env)
  const headings = [],
    ids = new Set(),
    plain = []
  for (const [i, t] of tokens.entries()) {
    if (t.type === 'heading_open') {
      const title = tokens[i + 1].content.replace(/[`*]/g, '').replace(/\[(.*?)\]\([^)]+\)/g, '$1')
      let anchor = originalAnchors[t.map[0]] ?? (slugify(title) || 'secao')
      while (ids.has(anchor)) anchor += '-2'
      ids.add(anchor)
      if (+t.tag[1] < 4) headings.push({ anchor, title, level: +t.tag[1] })
      t.attrSet('id', 'parte-' + anchor)
    }
    if (t.type === 'inline')
      plain.push(
        t.children
          .map((c) =>
            c.type === 'glossary_text'
              ? md.utils.unescapeAll(c.content.replace(/<[^>]*>/g, ''))
              : c.content,
          )
          .join(''),
      )
  }
  if (integral) {
    const count = (type) => tokens.filter((t) => t.type === type).length
    const examples = count('code_block') + count('fence')
    if (spoken !== examples)
      throw Error(key + ' possui ' + examples + ' exemplos e ' + spoken + ' descrições narradas')
    if (body.includes('<!-- fala:') || body.includes('{{jsxref('))
      throw Error('Marcação não resolvida em ' + key)
    material.set(key, {
      examples,
      spoken,
      sections: count('heading_open'),
      tables: count('table_open'),
      paragraphs: count('paragraph_open'),
      items: count('list_item_open'),
    })
  }
  targets.set(key, ids)
  const text = plain.join(' ').replace(/\s+/g, ' ')
  item.minutes = Math.max(1, Math.ceil(text.split(' ').length / 195))
  item.sha256 = hash(raw)
  search[key] = text
  const html = md.renderer.render(tokens, md.options, env)
  put(root + '/' + key + '.json', { html, headings, coverage: material.get(key) })
}
const broken = hrefs.filter(([, key, anchor]) => anchor && !targets.get(key).has(anchor))
if (broken.length > 0) console.warn('Verifique âncoras', broken.slice(0, 15), broken.length)
put('src/catalog.json', catalog)
put(root + '/busca.json', search)
console.log(
  entries.size,
  'aulas,',
  hrefs.length,
  'links internos,',
  broken.length,
  'âncoras a revisar.',
)
console.log(
  material.size,
  'páginas integrais com',
  [...material.values()].reduce((n, m) => n + m.examples, 0),
  'exemplos narrados.',
)
buildIndices(catalog, root)
