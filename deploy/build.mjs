import {readFile, writeFile, copyFile, mkdir, mkdtemp} from 'node:fs/promises'
import {render} from '../page.js'
import {services} from '../content.js'
import {robots, sitemap, shareImage} from '../seo.js'

// Explicitly package only assets the rendered page references, never the source tree.
await mkdir('dist', {recursive:true})
const dir = await mkdtemp('dist/build-')
const assetPath = 'krinfud-assets/'
const assets = dir + '/' + assetPath
const html = render({assetPath})
  .replace(/[ \t]+$/gm, '')
  .replace('action="/api/inquiries"', 'action="inquiry.php"')
  .replaceAll(/(src|href|srcset|content)="\//g, `$1="${assetPath}`)
const css = (await readFile('public/styles.css','utf8')).replaceAll("url(/","url(").replaceAll("url('/","url('")
// Use the same service names in notification emails and in the form.
const serviceNames = Object.fromEntries(services.map(s => [s.id,s.name]))
serviceNames.other = 'Help me decide'
const handler = (await readFile('deploy/inquiry.php','utf8')).replace('/* SERVICE_NAMES */',
  () => JSON.stringify(serviceNames))
const files = new Set([...html.matchAll(/(?:href|src|srcset|content)="krinfud-assets\/([\w/-]+\.(?:svg|png|jpg|woff2|webp|js))"/g),
  ...css.matchAll(/url\('?([\w/-]+\.(?:svg|woff2))/g)].map(m=>m[1]))
for (const folder of ['fonts','images']) await mkdir(assets+folder, {recursive:true})
// Overwrite the two previous share images for clients that saved their URLs.
const previousPreviews = ['images/krinfud-digitals.jpg', 'images/krinfud-icon.png']
for (const file of [...files,shareImage,...previousPreviews,'fonts/Inter-LICENSE.txt','fonts/JetBrainsMono-LICENSE.txt']) {
  await copyFile('public/'+file,assets+file)
}
await writeFile(dir+'/index.html',html)
await copyFile('public/favicon.ico',dir+'/favicon.ico')
await writeFile(dir+'/robots.txt',robots)
await writeFile(dir+'/sitemap.xml',sitemap)
await writeFile(assets+'styles.css',css)
await writeFile(dir+'/inquiry.php',handler)
console.log(dir)
