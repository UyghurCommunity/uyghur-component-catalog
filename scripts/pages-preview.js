import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { join, extname } from 'node:path'

export const prefix = '/uyghur-component-catalog/'
export async function servePages(port=4174, fixtures=new Map()) {
  const folder = fileURLToPath(new URL('../release/pages/', import.meta.url))
  const files = new Set(await readdir(folder,{recursive:true}))
  const types = {'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml',
    '.css':'text/css','.jpg':'image/jpeg','.md':'text/plain'}
  return createServer(async (req,res)=>{
    const url = req.url.split('?')[0]
    if (!url.startsWith(prefix)) return res.writeHead(404).end()
    const name = url.slice(prefix.length) || 'index.html'
    const type = types[extname(name)]
    if (fixtures.has('/'+name)) {
      return res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}).end(fixtures.get('/'+name))
    }
    if (!files.has(name) || !type) return res.writeHead(404).end()
    try {
      const data = await readFile(join(folder,name))
      res.writeHead(200,{'Content-Type':type.startsWith('text/')?type+'; charset=utf-8':type}).end(data)
    } catch { res.writeHead(404).end() }
  }).listen(port, '127.0.0.1')
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await servePages()
  server.on('listening',()=>console.log('Local Pages candidate at http://127.0.0.1:4174'+prefix))
}
