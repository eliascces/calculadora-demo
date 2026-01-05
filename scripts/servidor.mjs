import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2' }
const port = Number(process.env.PORT || 8140)
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path))
    const type = types[extname(file)]
    if (!file.startsWith(resolve(root) + sep) || !type) {
      response.writeHead(404).end()
      return
    }
    const content = await readFile(file)
    response.writeHead(200, { 'Content-Type':type, 'Cache-Control':'no-store' })
    response.end(content)
  } catch {
    response.writeHead(404).end()
  }
})
server.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port + '/'))
