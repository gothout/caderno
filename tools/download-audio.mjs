import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const url = 'https://github.com/gothout/caderno/releases/download/audios-v1/episodios.tar.gz'
const sha = (await readFile('tools/audio/episodios.sha256', 'utf8')).trim().split(/\s+/)[0]
const tmp = await mkdtemp(path.join(tmpdir(), 'caderno-'))
const archive = path.join(tmp, 'episodios.tar.gz')
try {
  execFileSync(
    'curl',
    ['--fail', '--show-error', '--silent', '--location', '--retry', '3', '--output', archive, url],
    { stdio: 'inherit' },
  )
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(archive)) hash.update(chunk)
  if (hash.digest('hex') !== sha)
    throw Error('O pacote de episódios não corresponde à edição selecionada.')
  execFileSync('tar', ['-xzf', archive, '-C', 'public'], { stdio: 'inherit' })
  console.log('Episódios conferidos e instalados em public/audio.')
} finally {
  await rm(tmp, { recursive: true, force: true })
}
