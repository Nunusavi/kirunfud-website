import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {openStore, validate} from './inquiries.js'
import {render} from './page.js'
import {robots, sitemap} from './seo.js'

const types = {
  '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2',
  '.ico':'image/vnd.microsoft.icon', '.js':'text/javascript', '.css':'text/css', '.txt':'text/plain'
}
const headers = {
  'Content-Security-Policy':"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'",
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin'
}

function response(status, body, type='text/plain', cache='no-store') {
  return {status, body, headers:{...headers, 'Content-Type':type, 'Cache-Control':cache}}
}

export function createApp(store) {
  const html = render()
  const recent = new Map()
  const limit = 32 * 1024

  async function submit(request) {
    const type = request.headers['content-type']?.split(';')[0]
    const native = type === 'application/x-www-form-urlencoded'
    function reply(status, result) {
      if (native) {
        const message = result.saved ? 'Your inquiry has been received.' : result.error
        return response(status, `<!doctype html><html lang="en"><meta charset="utf-8">
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <title>Krinfud Digitals</title><link rel="stylesheet" href="/styles.css">
          <main class="section wrap"><h2>${message}</h2><a class="button" href="/#contact">Back to Krinfud</a></main></html>`, 'text/html; charset=utf-8')
      }
      return response(status,JSON.stringify(result),'application/json')
    }
    if (request.headers['sec-fetch-site'] === 'cross-site') return reply(403,{error:'Use our project form to submit your inquiry.'})
    if (!native && type !== 'application/json') return reply(415,{error:'Unsupported request format.'})
    const chunks = []
    let bytes = 0
    for await (const chunk of request) {
      bytes += chunk.length
      if (bytes > limit) return reply(413, {error:'Your inquiry is too large. Please shorten it.'})
      chunks.push(chunk)
    }
    const raw = Buffer.concat(chunks).toString()
    let body
    try {
      body = native ? Object.fromEntries(new URLSearchParams(raw)) : JSON.parse(raw)
    } catch {
      return reply(400,{error:'Invalid request. Please try again.'})
    }
    const result = validate(body)
    if (result.error) return reply(422,result)

    const now = Date.now()
    for (const [key,record] of recent) if (record.until <= now) recent.delete(key)
    const key = request.socket.remoteAddress
    const quota = recent.get(key) ?? {until:now+60000,count:0}
    if (quota.count >= 10) return reply(429,{error:'Too many inquiries. Please wait a minute and try again.'})
    try {
      store.save(result.data)
    } catch (err) {
      console.error('Inquiry storage unavailable',err.code || err.name)
      return reply(503,{error:'We couldn’t save your inquiry. Please try again shortly.'})
    }
    quota.count++
    recent.set(key,quota)
    return reply(201,{saved:true})
  }

  return async request => {
    const path = request.url.split('?')[0]
    if (path === '/api/inquiries' && request.method === 'POST') return submit(request)
    if (!['GET','HEAD'].includes(request.method)) return response(405,'Method not allowed')
    if (path === '/') return response(200,html,'text/html; charset=utf-8','no-cache')
    if (path === '/robots.txt') return response(200,robots,'text/plain; charset=utf-8','no-cache')
    if (path === '/sitemap.xml') return response(200,sitemap,'application/xml; charset=utf-8','no-cache')
    const type = types[extname(path)]
    if (type && /^\/(?:images\/|fonts\/)?[\w-]+\.\w+$/.test(path)) {
      try {
        const asset = await readFile(new URL('./public'+path,import.meta.url))
        return response(200,asset,type,'public, max-age=3600')
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
    return response(404,'Page not found')
  }
}

if (import.meta.main) {
  const app = createApp(openStore())
  const server = createServer(async (req,res) => {
    try {
      const {status,headers,body} = await app(req)
      res.writeHead(status,headers)
      res.end(body)
    } catch (err) {
      console.error('Request failed',err.code || err.name)
      res.writeHead(500)
      res.end('Request failed')
    }
  })
  const port = Number(process.env.PORT || 3000)
  server.listen(port,process.env.HOST || '127.0.0.1',()=>console.log('Krinfud Digitals listening on port '+port))
}
