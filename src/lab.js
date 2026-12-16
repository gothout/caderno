const heading = '<h1>Minha estante</h1>'
const shelf = heading + '\n<p>Hoje vou estudar <strong>HTML</strong>.</p>'

export const examples = {
  html: {
    label: 'HTML',
    hint: 'Troque o título e adicione outro parágrafo com a tag <p>. Este espaço aceita tags de texto sem atributos.',
    code: shelf,
  },
  css: {
    label: 'CSS',
    hint: 'O título da estante usa a tag h1. Mude a cor para #08775b e experimente aumentar o tamanho da letra.',
    code: 'h1 {\n  color: #2359bd;\n  font-size: 1.5rem;\n}\np { color: #415470; }',
  },
  javascript: {
    label: 'JavaScript',
    hint: 'Troque 5 por 7. Quantos minutos por semana você terá? Confira com console.log. O código roda por até um segundo, sem acesso à página.',
    code: 'const minutos = 15;\nconst dias = 5;\nconst total = minutos * dias;\nconsole.log("Minutos por semana", total);',
  },
  vue: {
    label: 'Vue',
    hint: 'O Vue já fornece titulo e minutos. Troque 5 por 10 no template, execute e toque no botão da prévia. Observe o valor entre chaves mudar.',
    code: '<h1>{{ titulo }}</h1>\n<p>Meta de {{ minutos }} minutos</p>\n<button @click="minutos += 5">\n  Aumentar meta\n</button>',
  },
}

// Um iframe sandbox ainda pode navegar a si mesmo. Aceite apenas marcação
// de texto, sem URLs, atributos de evento arbitrários ou HTML ativo.
const tag =
  /^<\/?(?:h[1-6]|p|strong|em|b|i|s|u|small|mark|span|div|main|header|footer|section|article|ul|ol|li|pre|code|blockquote)\s*>$|^<br\s*\/?>$/i
function markup(code, vue) {
  return (code.match(/<[^<>]*>|[^<]+|</g) || [])
    .map((part) => {
      if (part.startsWith('<')) {
        if (tag.test(part)) return part
        if (vue && part === '</button>') return part
        const click =
          vue && part.match(/^<button\s+@click=(["'])minutos\s*([+-]?=)\s*(\d{1,4})\1\s*>$/)
        if (click) return '<button @click="minutos ' + click[2] + ' ' + Number(click[3]) + '">'
        throw new Error(
          vue
            ? 'Use tags de texto e o botão do exemplo. Você pode trocar o número ou usar +=, -= e =.'
            : 'Use tags como <h1>, <p>, <strong>, <em>, <ul> e <li> sem atributos. Confira se fechou os sinais < e >.',
        )
      }
      if (vue && /[{}]/.test(part.replace(/{{\s*(?:titulo|minutos)\s*}}/g, ''))) {
        throw new Error('Este template aceita apenas {{ titulo }} e {{ minutos }} entre chaves.')
      }
      return part.replaceAll('&', '&amp;')
    })
    .join('')
}

// O programa editável roda em um Worker criado dentro do iframe de origem
// opaca. O frame só escreve texto na tela e encerra o Worker pelo relógio.
function consoleScript(code) {
  const worker =
    `{
    let lines = 0
    const send = self.postMessage.bind(self)
    const show = value => typeof value === 'object' ? JSON.stringify(value) : String(value)
    console.log = console.warn = console.error = (...args) => {
      if (lines++ < 100) send(args.map(show).join(' ').slice(0, 3000))
    }
  }\n` + code
  const literal = JSON.stringify(worker).replaceAll('<', '\\u003c')
  return `
    const output = document.querySelector('pre')
    const url = URL.createObjectURL(new Blob([${literal}], {type:'text/javascript'}))
    const task = new Worker(url)
    let lines = 0
    task.onmessage = event => {
      if (typeof event.data !== 'string' || lines >= 100) return
      if (!lines++) output.textContent = ''
      output.textContent += event.data.slice(0, 3000) + '\\n'
    }
    task.onerror = event => {
      output.textContent = event.message || 'Confira a sintaxe do código.'
      event.preventDefault()
    }
    setTimeout(() => {
      task.terminate()
      URL.revokeObjectURL(url)
      if (!lines && output.textContent === 'Executando…') output.textContent = 'Sem saída em um segundo. Use console.log e confira se o programa termina.'
    }, 1000)`
}

export async function preview(id, code) {
  let body = ''
  let style = ''
  let script = ''
  let permissions = ''
  switch (id) {
    case 'html':
      body = markup(code, false)
      break
    case 'css':
      if (/@import|(?:url|image-set|image)\s*\(/i.test(code)) {
        throw new Error(
          'Esta prévia funciona sem arquivos externos. Experimente uma cor ou um gradiente no fundo.',
        )
      }
      body = heading + '<p>Hoje vou estudar CSS.</p>'
      // Uma regra digitada nunca pode fechar o elemento style.
      style = code.replaceAll('<', '\\3c ')
      break
    case 'javascript':
      body = '<h1 class="hidden">Console JavaScript</h1><pre role="status">Executando…</pre>'
      permissions = "script-src 'unsafe-inline'; worker-src blob:;"
      script = consoleScript(code)
      break
    case 'vue': {
      const template = markup(code, true)
      const { default: vue } = await import('vue/dist/vue.global.prod.js?raw')
      body = '<div id="app"></div>'
      // O compilador local só recebe o subconjunto validado em markup().
      permissions = "script-src 'unsafe-inline' 'unsafe-eval';"
      script =
        vue +
        '\nVue.createApp({data:()=>({titulo:"Minha estante",minutos:20}),template:' +
        JSON.stringify(template).replaceAll('<', '\\u003c') +
        '}).mount("#app")'
      break
    }
  }
  if (!/<main\s*>/i.test(body)) body = '<main>' + body + '</main>'
  return `<!doctype html><html lang="pt-BR"><head>
    <meta charset="utf-8">
    <title>Prática de ${examples[id].label}</title>
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'; ${permissions}">
    <meta name="referrer" content="no-referrer">
    <style>
      body {margin: 16px; font: 16px/1.45 system-ui, sans-serif; color: #16233d; overflow-wrap: anywhere}
      h1,h2,h3,p,pre {margin: 0 0 8px}
      h1 {font-size: 1.5rem}
      .hidden {position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)}
      pre {font: 15px/1.55 monospace; white-space: pre-wrap}
      button {background: #2157b1; color: white; padding: 10px 14px; border: 0; border-radius: 8px; min-height: 44px; font: inherit; cursor: pointer}
      ${style}
    </style>
    </head><body>${body}${script ? '<script>' + script + '</script>' : ''}</body></html>`
}
