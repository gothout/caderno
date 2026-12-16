// O percurso básico é finito. As referências podem crescer sem deslocar o aluno.
export const itinerary = [
  [
    'go',
    'Go',
    'Escreva os primeiros programas e entenda tipos, funções, erros e concorrência.',
    'respostas-tour',
  ],
  [
    'html',
    'HTML',
    'Organize o conteúdo de uma estante de livros com títulos, links e formulários.',
    'estante',
  ],
  ['css', 'CSS', 'Ajuste o layout para leitura no computador e no celular.', 'estante-visual'],
  [
    'javascript',
    'JavaScript',
    'Faça a busca funcionar, salve preferências e consulte uma API.',
    'estante-interativa',
  ],
  [
    'laravel',
    'Laravel Go',
    'Acompanhe uma requisição e prepare o servidor, as rotas e as respostas.',
    'templates',
  ],
  [
    'vue',
    'Vue.js',
    'Transforme a estante em componentes e conecte a interface ao Laravel Go.',
    'publicacao',
  ],
]
export const order = itinerary.map(([id]) => id)
export const isDoc = (l) =>
  l.kind !== 'integral' &&
  (l.kind === 'doc' || (l.id === 'laravel' && l.number > 5) || (l.id === 'go' && l.number > 40))
export const shelf = (l) => (l.kind === 'integral' ? 'integra' : isDoc(l) ? 'docs' : '')
export function makePlan(tracks) {
  return itinerary.map(([id, name, hint, end]) => {
    const all = tracks[id].lessons
    const pos = all.findIndex((l) => l.slug === end)
    if (pos < 0) throw Error('Etapa sem destino: ' + id)
    return {
      id,
      name,
      hint,
      items: all.slice(0, pos + 1),
      extra: all.length - pos - 1,
      integral: all.some((l) => l.kind === 'integral'),
    }
  })
}
export function pending(list, done, start) {
  const index = Math.max(
    0,
    list.findIndex((l) => l.key === start),
  )
  return [...list.slice(index), ...list.slice(0, index)].filter((l) => !done[l.key])
}
export function suggestion(list, budget) {
  const items = []
  let minutes = 0
  if (budget > 0)
    for (const l of list) {
      if (items.length && minutes + l.minutes > budget) break
      items.push(l)
      minutes += l.minutes
    }
  return { items, minutes }
}
