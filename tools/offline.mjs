import fs from 'node:fs'
import { createHash } from 'node:crypto'

// Inclua o leitor e os textos. Os MP3 são grandes e ficam disponíveis para download individual.
const files = fs
  .readdirSync('dist', { recursive: true })
  .filter(
    (n) =>
      n !== 'sw.js' &&
      !n.endsWith('.mp3') &&
      (!n.startsWith('audio/') || n === 'audio/index.json') &&
      fs.statSync('dist/' + n).isFile(),
  )
  .sort()
const id = createHash('sha256')
for (const name of files) id.update(name).update(fs.readFileSync('dist/' + name))
const version = id.digest('hex').slice(0, 16)
const template = fs.readFileSync('tools/worker.js', 'utf8')
fs.writeFileSync(
  'dist/sw.js',
  template.replace('__CACHE_VERSION__', version).replace('__FILE_LIST__', JSON.stringify(files)),
)
console.log('Leitura offline', version, files.length, 'arquivos')
