import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', jpg: 'image/jpeg' }
export function serve(port = 4173, fixtures = new Map()) {
  const server = createServer(async (request, response) => {
    const file = request.url.split('?')[0].replace(/^\/$/, '/index.html')
    if (fixtures.has(file)) {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(fixtures.get(file))
      return
    }
    if (!/^\/(?:index\.html|catalog\/kashgari-map\.jpg|(?:catalog|src)\/[\w-]+\.(?:css|js|svg))$/.test(file)) {
      response.writeHead(404).end()
      return
    }
    try {
      const type = types[file.split('.').pop()]
      const body = await readFile(new URL('..' + file, import.meta.url))
      response.writeHead(200, {
        'Content-Type': type === 'image/jpeg' ? type : type + '; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
      }).end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  return server.listen(port, '127.0.0.1')
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = serve(Number(process.env.PORT || 4173))
  server.on('listening', () => console.log('Catalog at http://127.0.0.1:' + server.address().port))
}
