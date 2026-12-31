import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createApp} from '../server.js'
import {openStore} from '../inquiries.js'

const example = {name:'  Test Person ',email:'test@example.org',phone:'+251 912 000 000', service:'web', message:'A sample landing page.'}
function post(request, body, type='application/json') {
  const data = typeof body === 'string' ? body : JSON.stringify(body)
  return request(Object.assign([Buffer.from(data)], {
    url:'/api/inquiries', method:'POST', socket:{remoteAddress:'local'}, headers:{'content-type':type}
  }))
}

test('save only valid, normalized data, persist after reopening and support native form submissions', async t => {
  const directory = mkdtempSync(join(tmpdir(),'krinfud-test-'))
  t.after(() => rmSync(directory,{recursive:true,force:true}))
  let store = openStore(directory)
  const request = createApp(store)
  assert.equal((await post(request,example)).status,201)
  const native = await post(request,new URLSearchParams({...example,company:'Test & Co'}).toString(),'application/x-www-form-urlencoded')
  assert.equal(native.status,201)
  assert.match(native.body,/received/)
  store.close()
  store = openStore(directory)
  assert.equal(store.list().length,2)
  const [first,second] = store.list()
  assert.equal(first.name,'Test Person')
  assert.ok(!Object.hasOwn(first,'budget'))
  assert.equal(first.company,'Test & Co')
  assert.equal(second.company,'')
  assert.equal(second.message,example.message)
  store.close()
})

test('reject invalid fields, malformed and oversized requests before saving', async () => {
  const request = createApp({save:assert.fail})
  for (const [field,value] of Object.entries({name:'   ',email:'a@',phone:'abc',company:123,service:'fake',message:'Hi'})) {
    const response = await post(request,{...example, [field]:value})
    assert.equal(response.status,422)
    assert.equal(JSON.parse(response.body).field,field)
  }
  assert.equal((await post(request,'{')).status,400)
  assert.equal((await post(request,'a'.repeat(33000))).status,413)
  assert.equal((await post(request,'','text/plain')).status,415)
})

test('do not report successful delivery on storage failure', async () => {
  const response = await post(createApp({save(){throw new Error('test')}}),example)
  assert.equal(response.status,503)
  assert.ok(!JSON.parse(response.body).saved)
})

test('rate limits writes and keeps private files and inquiries inaccessible',async () => {
  const request = createApp({save(){}})
  for (let i=0;i<10;i++) assert.equal((await post(request,example)).status,201)
  assert.equal((await post(request,example)).status,429)
  for (const url of ['/api/inquiries','/data/inquiries.sqlite','/server.js','/../content.js','/images/../inquiries.js']) {
    assert.equal((await request({url,method:'GET'})).status,404)
  }
})

test('serve search metadata and its referenced images without JavaScript', async () => {
  const request = createApp({save:assert.fail})
  const get = url => request({url,method:'GET'})
  const {body:html} = await get('/')
  const home = 'https://krinfud.com/'
  assert.ok(html.includes(`rel="canonical" href="${home}"`))
  assert.ok(html.includes('rel="icon" href="/favicon.png" type="image/png" sizes="192x192"'))
  const icon = await get('/favicon.png')
  assert.equal(icon.headers['Content-Type'],'image/png')
  assert.deepEqual([icon.body.readUInt32BE(16),icon.body.readUInt32BE(20)],[192,192])
  const fallback = await get('/favicon.ico')
  assert.equal(fallback.headers['Content-Type'],'image/vnd.microsoft.icon')
  assert.ok(fallback.body.includes(icon.body))
  assert.ok((await get('/robots.txt')).body.includes(`Sitemap: ${home}sitemap.xml`))
  const map = await get('/sitemap.xml')
  assert.match(map.headers['Content-Type'],/^application\/xml/)
  assert.ok(map.body.includes(`<loc>${home}</loc>`))
  const image = html.match(/property="og:image" content="([^"]+)"/)[1]
  assert.equal(image, home + 'images/krinfud-logo.png')
  assert.ok(html.includes(`rel="image_src" href="${image}"`))
  assert.ok(html.includes(`name="twitter:image" content="${image}"`))
  const preview = await get(new URL(image).pathname)
  assert.equal(preview.headers['Content-Type'],'image/png')
  assert.equal(preview.body.readUInt32BE(0),0x89504e47)
  assert.deepEqual([preview.body.readUInt32BE(16),preview.body.readUInt32BE(20)],[1200,1200])
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  for (const node of schema['@graph']) {
    assert.equal(node.url,home)
    const url = node.logo || node.primaryImageOfPage
    if (url) assert.equal((await get(new URL(url).pathname)).status,200)
  }
})
