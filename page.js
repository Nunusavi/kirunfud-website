import { contact, keywords, serviceGroups, projectCategories, work, clients, companies, artwork } from './content.js'
import {searchMetadata} from './seo.js'

const arrow = (direction = 'ne') => `<svg aria-hidden="true" class="arrow ${direction}" viewBox="0 0 24 24"><path d="M3 12h18m-8-8 8 8-8 8"/></svg>`
const symbol = '<span class="symbol" aria-hidden="true"></span>'
const globe = `<svg class="globe" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="24" cy="24" r="22"/><ellipse cx="24" cy="24" rx="10" ry="22"/><path d="M2 24h44M6 12q18 7 36 0M6 36q18-7 36 0M24 2v44"/></svg>`
const logo = '<a href="#home" class="logo" aria-label="Krinfud home"><picture><source media="(max-width: 740px)" srcset="/mark.svg"><img src="/krinfud-digitals.svg" width="120" height="57" alt="Krinfud Digitals"></picture></a>'
const start = `<a class="button" href="#contact">Start a Project ${arrow()}</a>`
const label = text => `<div class="label">${symbol} ${text}</div>`

function stamp({image, seal, target, action, logo = 'mark.svg'}, index) {
  const event = target === 'tca'
  const tag = event ? 'button' : 'a'
  const link = event ? 'type="button" aria-haspopup="dialog" aria-controls="tca"' : `href="#${target}"`
  return `<${tag} ${link} class="stamp stamp-${image}" aria-label="${action}" ${index ? 'hidden' : ''}>
    <svg viewBox="0 0 120 120" class="ring" aria-hidden="true">
      <defs><path id="circle-${index}" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs>
      <text><textPath href="#circle-${index}" textLength="281">${seal} </textPath></text>
    </svg>
    <img src="/${logo}" width="52" height="52" alt="">
  </${tag}>`
}

function gallery() {
  return `<div class="art">
    <div class="composition">
      <div class="portraits" id="slides" aria-live="off">
        ${artwork.map(({image, alt, target}, i) => `<div class="slide" ${i ? 'hidden' : ''}>
          <img ${i ? 'fetchpriority="low"' : 'fetchpriority="high"'} width="900" height="900" src="/images/${image}.webp" alt="${alt}">
          ${image === 'addis' ? '<div class="tower"><img src="/images/cbe-tower.webp" width="1080" height="608" fetchpriority="high" alt=""></div>' : ''}
          ${target === 'tca' ? '<img class="trophy" width="610" height="1500" src="/images/trophy.webp" alt="">' : ''}
        </div>`).join('')}
      </div>
      ${artwork.map(stamp).join('')}
    </div>
    <dialog id="tca" class="event" aria-labelledby="award-title">
      <button type="button" class="close round" aria-label="Close event details" autofocus>×</button>
      ${label('Krinfud Events')}
      <img src="/images/trophy.webp" width="610" height="1500" alt="G-Power Creative Awards Ethiopia 2026 trophy">
      <h3 id="award-title">G-Power Creative Awards Ethiopia</h3>
      <p>The 2026 Creative Awards celebrate the creators shaping Ethiopia’s digital culture. For the 2025 TikTok Creative Awards, Krinfud Events coordinated creators, audience voting, social coverage and live production.</p>
      <a class="button" data-service="collaboration" href="#contact">Start Collaborating ${arrow()}</a>
    </dialog>
  </div>`
}

function serviceGroup({name, summary, services}) {
  return `<section class="service-group">
    <div>
      <h3>${name}</h3>
      <p>${summary}</p>
    </div>
    <ul>${services.map(({id, name: title, icon, description, items}) => `<li class="service">
      <button type="button" aria-haspopup="dialog" aria-controls="${id}">
        <svg aria-hidden="true" viewBox="0 0 48 48">${icon}</svg>
        ${title}<span aria-hidden="true" class="more">+</span>
      </button>
      <dialog id="${id}" aria-labelledby="${id}-title">
        <button type="button" class="close round" aria-label="Close service details" autofocus>×</button>
        ${label(name)}
        <h3 id="${id}-title">${title}</h3>
        <p>${description}</p>
        <ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>
        <a class="button" data-service="${id}" href="#contact">Start a Project ${arrow()}</a>
      </dialog>
    </li>`).join('')}</ul>
  </section>`
}

function clientRows() {
  const middle = Math.ceil(clients.length / 2)
  return [clients.slice(0, middle), clients.slice(middle)].map(row => {
    const items = row.map(([name, ...files]) => {
      const logos = files.map((file, i) =>
        `<img alt="${i === 0 ? name : ''}" src="/images/client-${file}" loading="lazy">`).join('')
      return `<li>${logos}</li>`
    }).join('')
    return `<div class="client-track"><ul>${items}</ul><ul aria-hidden="true">${items}</ul></div>`
  }).join('')
}

function project({name, image, imageAlts, type, category, featured, description, metrics = []}) {
  return `<article class="campaign${featured ? ' featured' : ''}" data-category="${category}">
    <div class="portfolio ${image}">
      ${(featured ? [0,1,2] : [1,0,2]).map(i=>`<button type="button" aria-haspopup="dialog" aria-controls="viewer" aria-label="Enlarge ${imageAlts[i]}">
        <img loading="lazy" alt="${imageAlts[i]}" src="/images/work-${image}-${i}.webp">
      </button>`).join('')}
    </div>
    <div class="campaign-copy">
      <div class="mono">${type}</div>
      <h3>${name}</h3><p>${description}</p>
      ${metrics.length ? `<dl>${metrics.map(([value,title]) => `<div><dt>${title}</dt><dd>${value}</dd></div>`).join('')}</dl>` : ''}
      ${featured ? `<button type="button" class="view-campaign" aria-haspopup="dialog" aria-controls="viewer">View campaign ${arrow('ne')}</button>` : ''}
    </div>
  </article>`
}

function inquiry() {
  return `<section id="contact" class="section dark">
    <div class="wrap split">
      <div>
        ${label('Start a Project')}
        <h2>Let’s build a brand people remember<span>.</span></h2>
        <div class="details">
          <a href="tel:${contact.phone.replaceAll(' ', '')}">${contact.phone} ${arrow()}</a>
          <a href="mailto:${contact.email}">${contact.email} ${arrow()}</a>
          <p>${globe} Addis Ababa, Ethiopia</p>
        </div>
      </div>
      <div>
        <form method="post" action="/api/inquiries">
          <label>Full name<input required autocomplete="name" name="name" minlength="2" maxlength="100" placeholder="Your name"></label>
          <label>Email address<input type="email" required autocomplete="email" name="email" maxlength="254" placeholder="you@company.com"></label>
          <label>Phone number<input type="tel" autocomplete="tel" required name="phone" maxlength="32" placeholder="+251 …"></label>
          <label>Company name <small>(optional)</small><input name="company" autocomplete="organization" maxlength="150" placeholder="Your company"></label>
          <label class="wide">Service of interest<select required name="service">
            <option value="">Select a service</option>
            ${serviceGroups.map(({name,services}) => `<optgroup label="${name}">
              ${services.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
            </optgroup>`).join('')}
            <option value="other">Help me decide</option>
          </select></label>
          <label class="wide">Project description<textarea required name="message" rows="4" minlength="10" maxlength="4000" placeholder="Tell us about your goals, audience and timeline."></textarea></label>
          <div class="wide">
            <p role="alert" class="form-error"></p>
            <button type="submit" class="button">Send Inquiry ${arrow()}</button>
          </div>
        </form>
        <div hidden data-nosnippet class="success" tabindex="-1">
          ${symbol}<h3>Thanks for reaching out.</h3>
          <p>Your project inquiry has been received. Our team will be in touch.</p>
          <button class="button">Send another inquiry ${arrow()}</button>
        </div>
      </div>
    </div>
  </section>`
}

export function render({assetPath = '/'} = {}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${searchMetadata(assetPath)}
  <meta name="theme-color" content="#f9f8f4">
  <link rel="icon" href="/favicon.png" type="image/png" sizes="192x192">
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=3">
  <script defer src="/main.js"></script>
</head>
<body>
  <a class="skip" href="#home">Skip to content</a>
  <header>
    <div class="wrap topbar">
      ${logo}
      <nav aria-label="Main" id="nav">
        <a href="#home" aria-current="location">Home</a>
        <a href="#about">About</a>
        <a href="#services">Services</a>
        <a href="#work">Projects</a>
        <a href="#contact">Contact</a>
      </nav>
      ${start}
      <button class="menu round" aria-expanded="false" aria-label="Toggle navigation" aria-controls="nav"><span></span><span></span></button>
    </div>
  </header>
  <main>
    <section id="home" aria-label="Introduction">
      <div class="wrap hero" role="group" aria-roledescription="carousel" aria-label="Krinfud showcase">
        <div class="hero-copy">
          <div class="location mono">${globe} Addis Ababa, Ethiopia <span aria-hidden="true">•</span> Est. 2019</div>
          <h1>Krinfud<br>Digitals<span>.</span></h1>
          <p>Advertising, <span>Marketing Communications,</span> <span>and Brand Strategy for Africa</span></p>
                 <div class="company-links" role="group" aria-label="Our companies">
            <a href="${companies.events.url}">
              <svg class="company-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4M7 14h1m4 0h1m4 0h1M7 17h1m4 0h1"/></svg>
              <span>Planning an event?</span>
              <strong>Visit Krinfud Events ${arrow()}</strong>
            </a>
            <a href="${companies.sabi.url}">
              <svg class="company-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/></svg>
              <span>Need video production?</span>
              <strong>Visit Sabi Media ${arrow()}</strong>
            </a>
          </div>
        </div>
        ${gallery()}
        <div class="controls">
          <span class="counter mono"><b>01</b> of ${String(artwork.length).padStart(2,'0')}</span>
          <button class="round previous" aria-label="Previous artwork" aria-controls="slides">${arrow('back')}</button>
          <button class="round next" aria-label="Next artwork" aria-controls="slides">${arrow('forward')}</button>
        </div>
      </div>
    </section>
    <div class="ticker dark" data-nosnippet role="region" aria-label="Our approach" tabindex="0">
      <div class="belt">${[0,1].map(i=>`<div ${i?'aria-hidden="true"':''}>${keywords.map(k=>`<span>${symbol} ${k}</span>`).join('')}</div>`).join('')}</div>
    </div>
    <section id="about" class="section wrap split">
      <div class="photo team"><img width="1536" height="1024" src="/images/studio.webp" loading="lazy" alt="Creatives discussing a layout in a design studio"></div>
      <div>
        ${label('Who we are')}
        <h2>Digital marketing in Africa<span>.</span></h2>
        <p>Krinfud Digitals is a digital marketing agency based in Addis Ababa, Ethiopia. Since 2019, we’ve helped brands tell their stories, build distinctive identities and connect with audiences across Africa.</p>
        <p>We work with startups, established companies and international organizations entering Ethiopian and African markets. Our team combines audience research, cultural knowledge and digital design to build campaigns around the people you want to reach.</p>
        <a class="text-link" href="#work">Explore our projects ${arrow('se')}</a>
      </div>
    </section>
    <section class="clients wrap" aria-labelledby="client-heading">
      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="client-white" color-interpolation-filters="sRGB">
            <feColorMatrix values="1 0 0 0 0   0 1 0 0 0   0 0 1 0 0   -2 -2 -2 5.5 0"/>
          </filter>
          <filter id="client-jotun" color-interpolation-filters="sRGB">
            <feColorMatrix values="0 0 0 0 .012   0 0 0 0 .118   0 0 0 0 .271   -1.23 0 0 1.025 0"/>
          </filter>
          <filter id="client-negus" color-interpolation-filters="sRGB">
            <feColorMatrix values="0 0 0 0 .70   0 0 0 0 .47   0 0 0 0 .10   1.85 0 0 -.57 0"/>
          </filter>
        </defs>
      </svg>
      <div class="clients-head">
        <h2 class="label" id="client-heading">${symbol} Companies that we have worked with</h2>
        <button type="button" class="round client-toggle" aria-label="Pause company logos" aria-controls="client-rows">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h3v14H5zM12 3h3v14h-3z"/><path d="M5 2l12 8-12 8z"/></svg>
        </button>
      </div>
      <div id="client-rows">${clientRows()}</div>
    </section>
    <section id="services" class="section wrap">
      ${label('What we do')}
      <h2>Services<span>.</span></h2>
      ${serviceGroups.map(serviceGroup).join('')}
    </section>
    <aside class="statement">
      <div class="wrap">
        ${globe}
        <blockquote>“Creativity that moves<br> culture and markets.”</blockquote>
        <p>We measure the impact of our ideas by what people do next, from joining a conversation to trying a new product.</p>
      </div>
    </aside>
    <section id="work" class="section wrap">
      ${label('Selected work')}
      <div class="project-heading">
        <h2>Marketing projects<span>.</span></h2>
        <div class="filters" role="group" aria-label="Filter projects by marketing service" hidden>
          <button type="button" data-filter="all" aria-pressed="true">All</button>
          ${Object.entries(projectCategories).map(([key,name]) => `<button type="button" data-filter="${key}" aria-pressed="false">${name}</button>`).join('')}
        </div>
      </div>
      <div class="work-grid">${work.map(project).join('')}</div>
      <dialog id="viewer" aria-label="Campaign gallery">
        <button type="button" class="close round" aria-label="Close image" autofocus>×</button>
        <img alt="">
        <div class="viewer-controls">
          <button type="button" class="round" aria-label="Previous campaign image">${arrow('back')}</button>
          <span aria-live="polite" aria-atomic="true"></span>
          <button type="button" class="round" aria-label="Next campaign image">${arrow()}</button>
        </div>
      </dialog>
    </section>
    <section id="creators" class="collab split wrap section">
      <div>
        ${label('Creator network')}
        <h2>Creative collaborations<span>.</span></h2>
        <p>We partner with influencers, photographers, filmmakers and cultural voices to bring campaigns to life. We connect brands with people who understand their communities and give creators room to tell the story in their own way.</p>
        <a class="button" data-service="collaboration" href="#contact">Start Collaborating ${arrow()}</a>
      </div>
      <div class="photo"><img width="623" height="623" loading="lazy" src="/images/collab.webp" alt="A cinematographer framing a shot"></div>
    </section>
    ${inquiry()}
  </main>
  <footer class="dark">
    <div class="wrap"><a href="#home" class="logo" aria-label="Krinfud Digitals home"><img src="/wordmark.svg" width="120" height="57" alt=""></a><small>© ${new Date().getFullYear()} Krinfud Digitals</small><a class="mono" href="#home">Back to top ${arrow('up')}</a></div>
  </footer>
</body>
</html>`
}
