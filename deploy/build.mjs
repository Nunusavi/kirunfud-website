import {readFile, writeFile, copyFile, mkdir, mkdtemp} from 'node:fs/promises'
import {render} from '../page.js'
import {services} from '../content.js'

// Explicitly package only assets the rendered page references, never the source tree.
await mkdir('dist', {recursive:true})
const dir = await mkdtemp('dist/build-')
const assets = dir + '/krinfud-assets'
const html = render({showContactLinks:false})
  .replace('action="/api/inquiries"', 'action="inquiry.php"')
  .replaceAll(/(src|href|srcset|content)="\//g, '$1="krinfud-assets/')
const css = (await readFile('public/styles.css','utf8')).replaceAll("url(/","url(").replaceAll("url('/","url('")
const handler = (await readFile('deploy/inquiry.php','utf8')).replace('/* SERVICE_IDS */ []',
  JSON.stringify([...services.map(s=>s.id),'other']))
const files = new Set([...html.matchAll(/(?:href|src|srcset|content)="krinfud-assets\/([\w/-]+\.(?:svg|woff2|webp|js))"/g),
  ...css.matchAll(/url\('?([\w/-]+\.(?:svg|woff2))/g)].map(m=>m[1]))
for (const folder of ['fonts','images']) await mkdir(assets+'/'+folder, {recursive:true})
for (const file of [...files,'fonts/Inter-LICENSE.txt','fonts/JetBrainsMono-LICENSE.txt']) {
  await copyFile('public/'+file,assets+'/'+file)
}
await writeFile(dir+'/index.html',html)
await writeFile(assets+'/styles.css',css)
await writeFile(dir+'/inquiry.php',handler)
console.log(dir)
