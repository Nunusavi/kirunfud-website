import {companies, contact} from './content.js'

const home = 'https://krinfud.com/'
const {name, logo} = companies.digitals
const title = `${name} | Creative Advertising Agency in Ethiopia`
const description = 'Krinfud Digitals is a leading Ethiopian creative, advertising, branding, and integrated marketing communications agency headquartered in Addis Ababa, Ethiopia.'
export const shareImage = 'images/krinfud-digitals.jpg'
const shareAlt = 'Krinfud Digitals, advertising, marketing communications, and brand strategy for Africa, with an Addis Ababa skyline collage'

export const robots = `User-agent: *
Allow: /

Sitemap: ${home}sitemap.xml
`

// Section links are anchors on the homepage, not separate indexable pages.
export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${home}</loc></url>
</urlset>
`

export function searchMetadata(assetPath) {
  const assets = new URL(assetPath, home).href
  const organization = {'@id': home + '#organization'}
  const website = {'@id': home + '#website'}
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', ...organization, name, url: home, description,
        logo: assets + logo,
        email: contact.email, telephone: contact.phone.replaceAll(' ', ''),
        address: {'@type': 'PostalAddress', addressLocality: 'Addis Ababa', addressCountry: 'ET'},
        sameAs: ['https://www.linkedin.com/company/krinfuddigitals/']
      },
      {
        '@type': 'WebSite', ...website, name, url: home, publisher: organization
      },
      {
        '@type': 'WebPage', name: title, url: home, description, inLanguage: 'en',
        isPartOf: website, about: organization, primaryImageOfPage: assets + 'images/addis.webp'
      }
    ]
  }
  return `<title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${home}">
  <meta property="og:site_name" content="${name}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${home}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${assets + shareImage}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${shareAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${assets + shareImage}">
  <meta name="twitter:image:alt" content="${shareAlt}">
  <script type="application/ld+json">${JSON.stringify(graph).replaceAll('<','\\u003c')}</script>`
}
