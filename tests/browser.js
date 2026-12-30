import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {firefox} from 'playwright-core'
import axe from 'axe-core'
import {createApp} from '../server.js'
import {openStore} from '../inquiries.js'
import {services,serviceGroups,contact,clients,companies,projectCategories,work} from '../content.js'

const dir = mkdtempSync(join(tmpdir(),'krinfud-browser-'))
const store = openStore(dir)
const app = createApp(store)
const issues = []
let browser
try {
  browser = await firefox.launch({
    env:{...process.env, HOME:dir, XDG_CACHE_HOME:dir, MOZ_HEADLESS:"1"},
    firefoxUserPrefs:{'network.proxy.type':0,'browser.startup.page':0,'browser.shell.checkDefaultBrowser':false,'browser.tabs.remote.autostart':false,'fission.autostart':false,'dom.ipc.processPrelaunch.enabled':false,'gfx.webrender.software':true,'network.process.enabled':false}
  })
  const page = await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  page.on('pageerror', error => issues.push(error.message))
  page.on('console', entry => {
    if (['error','warning'].includes(entry.type())) issues.push(entry.text())
  })

  // Use the same application handler as the HTTP listener, with an isolated database.
  let offline = false
  await page.route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url()).pathname
    if (offline && url === '/api/inquiries') return route.abort()
    const res = await app(Object.assign([req.postDataBuffer()],{
      url,method:req.method(),headers:req.headers(),socket:{remoteAddress:'test'}
    }))
    if (res.status >= 400 && url !== '/api/inquiries') issues.push(url+' '+res.status)
    await route.fulfill(res)
  })
  await page.goto('http://krinfud.test/')
  await page.evaluate(() => document.fonts.ready)
  const click = s => page.locator(s).click()
  const value = s => page.locator(s).inputValue()
  const hash = async target => {
    await page.waitForFunction(t=>location.hash === '#'+t, target)
    assert.ok(await page.locator('#'+target).evaluate(el=>el.getBoundingClientRect().top >= 0))
  }
  for (const [width,height] of [[320,680],[375,750],[390,844],[430,920],[540,900],[741,820],[768,1024],[930,850],[1024,768],[1280,800],[1440,900],[1920,1080]]) {
    await page.setViewportSize({width,height})
    const logo = await page.locator('header .logo img').evaluate(async img=>{await img.decode();return new URL(img.currentSrc).pathname})
    assert.equal(logo, width <= 740 ? '/mark.svg' : '/krinfud-digitals.svg')
    assert.equal(await page.locator('header .logo img').evaluate(img=>getComputedStyle(img).filter),'none')
    const overflows = await page.evaluate(()=>[...document.querySelectorAll('body, .wrap:not(.hero),.hero-copy,.service-group,.service,.campaign,form,label,footer,.companies,.controls')].filter(el=>el.scrollWidth > el.clientWidth+1).map(el=>el.className||el.tagName))
    assert.deepEqual(overflows,[],width+'px overflow: '+overflows)
    if ([390,1440].includes(width)) {
      await page.evaluate(async()=>{
        await Promise.all(Array.from(document.querySelectorAll('img[src]'),img=>{img.loading='eager';return img.decode()}))
      })
      if (process.env.SCREENSHOTS) {
        const path = join(process.env.SCREENSHOTS,width === 1440 ? "desktop" : "mobile")
        await page.screenshot({path:path+".jpg",quality:90,fullPage:true})
        await page.screenshot({path:path+"-hero.png"})
        await page.setViewportSize({width,height:1700})
        await page.locator('.clients').evaluate(el=>el.scrollIntoView({block:'center'}))
        await page.locator('.clients').screenshot({path:join(process.env.SCREENSHOTS,width === 1440 ? 'clients.png' : 'clients-mobile.png')})
        await page.setViewportSize({width,height})
        await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
        if (width === 1440) {
          await page.setViewportSize({width,height:1290})
          await page.locator('#services').evaluate(el=>el.scrollIntoView())
          await page.screenshot({path:join(process.env.SCREENSHOTS,'services.png')})
          await page.setViewportSize({width,height})
        }
        await page.locator('#work').evaluate(el=>el.scrollIntoView())
        await page.screenshot({path:join(process.env.SCREENSHOTS,width === 1440 ? 'projects.jpg' : 'projects-mobile.jpg'),quality:92})
        await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
      }
      await page.evaluate(axe.source)
      const violations = await page.evaluate(async ()=>(await window.axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
      if (violations.length) issues.push({width,violations})
    }
  }
  console.log('Checked 12 viewport sizes, decoded all images and scanned mobile and desktop accessibility.')
  await page.setViewportSize({width:1280,height:800})
  assert.ok(await page.locator('.slide:visible .tower img[src="/images/cbe-tower.webp"]').isVisible())
  assert.equal(await page.locator('[name=budget]').count(),0)
  assert.equal(await page.locator('.stamp img[src="/mark.svg"]').count(),3)
  assert.equal(await page.locator('.stamp-bole img').getAttribute('src'),'/sabi-media-production.png')
  assert.equal(await page.locator('.companies [data-company="sabi"] img').getAttribute('alt'),'Sabi Media Production')
  assert.deepEqual(await page.locator('.filters button').allTextContents(),['All',...Object.values(projectCategories)])
  assert.doesNotMatch(await page.locator('#work').innerHTML(),/events|awards|adey|nubia/i)
  assert.equal(await page.locator('h1').innerText(),'Krinfud\nDigitals.')
  assert.equal(await page.locator('#work h2').innerText(),'Marketing projects.')
  assert.equal(await page.locator('.campaign:visible').count(),work.length)
  assert.deepEqual(await page.locator('.clients li:visible').evaluateAll(items =>
    items.map(item => item.querySelector('img').alt)), clients.map(([name]) => name))
  assert.ok(await page.locator('.clients img').evaluateAll(logos => logos.every(logo => {
    const style = getComputedStyle(logo)
    return style.mixBlendMode === 'normal' && !style.filter.includes('grayscale')
  })))
  assert.equal(await page.locator('.client-track').count(),2)
  assert.equal(await page.locator('.client-toggle').isVisible(),false)
  await page.emulateMedia({reducedMotion:'no-preference'})
  const trackStyles = property => page.locator('.client-track').evaluateAll((rows,key) =>
    rows.map(row => getComputedStyle(row)[key]),property)
  assert.deepEqual(await trackStyles('animationDirection'),['reverse','normal'])
  const movement = await page.locator('.client-track').evaluateAll(rows => rows.map(row => {
    const [animation] = row.getAnimations()
    const left = () => row.querySelector('li').getBoundingClientRect().left
    animation.currentTime = 1000
    const start = left()
    animation.currentTime = 2000
    return Math.sign(left() - start)
  }))
  assert.deepEqual(movement,[1,-1])
  if (process.env.SCREENSHOTS) {
    await page.locator('.clients').screenshot({path:join(process.env.SCREENSHOTS,'companies.png')})
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
  }
  await page.locator('.client-toggle').evaluate(button=>button.click())
  assert.deepEqual(await trackStyles('animationPlayState'),['paused','paused'])
  await page.locator('.client-toggle').evaluate(button=>button.click())
  assert.deepEqual(await trackStyles('animationPlayState'),['running','running'])
  await page.waitForFunction(()=>document.querySelector('.counter b').textContent==='02',null,{timeout:10500})
  assert.equal(await page.locator('.rotation,.pause,.place,.scroll,[data-place]').count(),0)
  assert.ok(!(await page.locator('body').innerText()).includes('Scroll to explore'))
  await page.emulateMedia({reducedMotion:'reduce'})
  if (process.env.SCREENSHOTS) await page.screenshot({path:join(process.env.SCREENSHOTS,'tca.png')})
  assert.ok(await page.locator('.slide .trophy').isVisible())
  await click('.stamp-friendship')
  assert.ok(await page.locator('#tca[open]').isVisible())
  await page.keyboard.press('Escape')
  for (const [button,slide] of [['next','03'],['next','04'],['next','01'],['previous','04']]) {
    await click('.controls .'+button)
    assert.equal(await page.textContent('.counter b'),slide)
    assert.equal(await page.locator('.slide:visible').count(),1)
    if (process.env.SCREENSHOTS && button==='next' && ['03','04'].includes(slide)) {
      await page.screenshot({path:join(process.env.SCREENSHOTS,slide==='03'?'museum.png':'bole.png')})
    }
  }
  for (const key of ['events','sabi']) {
    const link = page.locator('.companies [data-company="'+key+'"]')
    assert.equal(await link.getAttribute('href'),'https://'+key+'.kirunfud.com/')
    assert.equal(await link.getAttribute('data-filter'),null)
  }
  await click('.companies [data-company="digitals"]')
  await hash('work')
  assert.equal(await page.locator('.filters [aria-pressed=true]').getAttribute('data-filter'),'all')
  for (const key of Object.keys(projectCategories)) {
    await click('.filters [data-filter="'+key+'"]')
    assert.equal(await page.locator('.filters [aria-pressed=true]').getAttribute('data-filter'),key)
    const expected = work.filter(w=>w.category===key).map(w=>w.name)
    assert.ok(expected.length)
    assert.deepEqual(await page.locator('.campaign:visible h3').allTextContents(),expected)
  }
  await click('.filters [data-filter="all"]')
  assert.equal(await page.locator('.campaign:visible').count(),work.length)
  await click('.view-campaign')
  assert.equal(await page.locator('.viewer-controls span').innerText(),'Holland Dairy · 1 of 3')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await page.locator('#viewer img').getAttribute('src'),'/images/work-holland-2.webp')
  await click('[aria-label="Next campaign image"]')
  assert.equal(await page.locator('#viewer img').getAttribute('src'),'/images/work-holland-0.webp')
  await page.keyboard.press('Escape')
  await click('.sewasew button:first-child')
  await click('[aria-label="Previous campaign image"]')
  assert.equal(await page.locator('#viewer img').getAttribute('src'),'/images/work-sewasew-2.webp')
  await page.keyboard.press('Escape')
  for (const index of [0,1,2]) {
    const tile = page.locator('.portfolio button').nth(index)
    await tile.click()
    assert.equal(await page.locator('#viewer[open] img').getAttribute('src'),await tile.locator('img').getAttribute('src'))
    await click('#viewer .close')
  }
  await page.locator('.ticker').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(()=>document.querySelector('.ticker').scrollLeft > 0)
  await click('nav a[href="#about"]')
  await hash('about')
  await click('.text-link')
  await hash('work')
  await click('.collab a')
  await hash('contact')
  assert.equal(await value('select'),'collaboration')
  await click('footer .mono')
  await hash('home')
  assert.equal(await page.locator('.hero-copy .button').count(),0)
  assert.equal(await page.locator('.hero-copy .companies a').count(),Object.keys(companies).length)
  assert.equal(await page.textContent('nav [href="#services"]'),'Services')
  await click('nav [href="#services"]')
  await hash('services')
  assert.deepEqual(await page.locator('.service-group>div h3').allTextContents(),['360° Marketing','Digital Marketing'])
  assert.deepEqual(serviceGroups.map(g=>g.services.map(s=>s.id)),[
    ['btl','atl','ttl'],['branding','strategy','campaigns','collaboration','community','creative','web']
  ])
  for (const [index,group] of serviceGroups.entries()) {
    const options = page.locator('optgroup').nth(index)
    assert.equal(await options.getAttribute('label'), group.name)
    assert.deepEqual(await options.locator('option').allTextContents(),group.services.map(s=>s.name))
  }
  for (const {id} of services) {
    await click('button[aria-controls="'+id+'"]')
    assert.equal(await page.locator('dialog[open]').getAttribute('id'),id)
    if (id !== 'strategy') {
      await click('dialog[open] a')
      await hash('contact')
      assert.equal(await value('select'),id)
      await click('nav a[href="#services"]')
      await hash('services')
    } else {
      await click('dialog[open] .close')
    }
    assert.equal(await page.locator('dialog[open]').count(),0)
  }
  console.log('Checked automatic rotation, artwork controls, section links, collaborations and all service dialogs.')
  await page.setViewportSize({width:375,height:760})
  await click('.previous')
  await click('.previous')
  await click('.stamp-friendship')
  await click('#tca [data-service]')
  await hash('contact')
  assert.equal(await value('select'),'collaboration')
  await click('.menu')
  await page.keyboard.press('Escape')
  assert.equal(await page.getAttribute('.menu','aria-expanded'),'false')
  for (const target of ['home','about','work','contact','services']) {
    await click('.menu')
    await click('nav a[href="#'+target+'"]')
    await hash(target)
    assert.equal(await page.getAttribute('.menu','aria-expanded'),'false')
    if (target === 'work') {
      await click('[data-filter="social"]')
      await click('.awash button:first-child')
      await click('[aria-label="Next campaign image"]')
      assert.equal(await page.locator('#viewer img').getAttribute('src'),'/images/work-awash-0.webp')
      await click('#viewer .close')
    }
  }
  await click('button[aria-controls="web"]')
  await click('dialog[open] a')
  await hash('contact')
  assert.equal(await value('select'),'web')
  assert.equal(await page.getAttribute('[href^="tel:"]','href'),'tel:'+contact.phone.replaceAll(' ',''))
  assert.equal(await page.getAttribute('[href^="mailto:"]','href'),'mailto:'+contact.email)
  await click('form button')
  assert.ok(await page.locator('form:invalid').count())
  const data = {name:'Sample Customer',phone:'abc',email:'person@example.com',company:'Studio',message:'Please design our website.'}
  for (const [name,text] of Object.entries(data)) await page.fill('[name="'+name+'"]',text)
  await click('form button')
  await page.waitForSelector('#field-error')
  assert.match(await page.textContent('#field-error'),/phone/)
  await page.fill('[name="phone"]','+251 900 000 000')
  assert.ok(await page.locator("form:valid").count())
  offline = true
  await click('form button')
  await page.waitForFunction(()=>document.querySelector('.form-error').textContent.includes('connection'))
  assert.equal(await value('textarea'),data.message)
  assert.equal(store.list().length,0)
  offline = false
  await click('form button')
  await page.waitForSelector('.success:visible')
  assert.equal(store.list().length,1)
  assert.equal(store.list()[0].service,'web')
  await click('.success button')
  assert.equal(await value('textarea'),'')
  await click('header .logo')
  await hash('home')
  await click('header .button')
  await hash('contact')
  console.log('Checked mobile navigation, service selection, validation, failed delivery, retry, storage and reset.')
  assert.deepEqual(issues,[])
} finally {
  await browser?.close()
  store.close()
  rmSync(dir,{recursive:true,force:true})
}
