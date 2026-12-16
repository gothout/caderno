const prefix = 'caderno-leitura-' + self.registration.scope + '-'
const name = prefix + '__CACHE_VERSION__'
const files = __FILE_LIST__
const scope = self.registration.scope
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name)
      try {
        for (let i = 0; i < files.length; i += 12) {
          await cache.addAll(
            files.slice(i, i + 12).map((f) => new Request(new URL(f, scope), { cache: 'reload' })),
          )
        }
      } catch (error) {
        await caches.delete(name)
        throw error
      }
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(scope) || request.headers.has('range'))
    return
  const file = new URL(request.url).pathname.slice(new URL(scope).pathname.length) || 'index.html'
  if (!files.includes(file)) return
  event.respondWith(
    caches.open(name).then(async (c) => (await c.match(new URL(file, scope))) || fetch(request)),
  )
})
