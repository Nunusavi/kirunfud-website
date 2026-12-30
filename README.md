# Krinfud Digitals

## Publish from GitHub

The `main` branch contains a working PHP website at its root. The published files are `index.html`, `favicon.ico`, `inquiry.php`, `robots.txt`, `sitemap.xml` and `krinfud-assets/`. The server needs PHP 8 or newer, private storage beside the document root and outgoing mail. A fresh checkout needs no build, npm install or ZIP extraction on the host.

### cPanel Git Version Control

1. Back up the existing site. Check **Domains** for the document root of `krinfud.com`. The included [deployment file](.cpanel.yml) targets `$HOME/public_html/`. If the domain uses another folder, update the destination before deploying.
2. In **Git Version Control**, create a clone of `https://github.com/Nunusavi/kirunfud-website.git` in an empty folder outside the web root, such as `repositories/kirunfud-website`. For private repositories, use an authorized SSH deploy key and the SSH clone URL. Select `main`.
3. Open **Manage → Pull or Deploy**, then **Update from Remote** and **Deploy HEAD Commit**. Repeat these two steps for later GitHub updates. [cPanel's pull deployment guide](https://docs.cpanel.net/knowledge-base/web-services/guide-to-git-deployment/) explains the separate update and deploy steps.
4. Check the homepage, project filters and inquiry form over HTTPS. Deployment copies the site files listed above and leaves unrelated files, host settings and private inquiry records alone. If the old homepage still appears, check for a competing `index.php`.

### Direct checkout

If the host serves the checkout itself on Apache, the included `.htaccess` requires directory index and rewrite overrides. It allows only the site files and certificate validation paths. Use a dedicated document root and check that `/.git/config` and `/README.md` are inaccessible. Keep the checkout outside the web root and use the deployment method above on hosts that ignore `.htaccess`. Once configured for a direct checkout, `git pull --ff-only origin main` updates the site immediately.

The hero links to [Krinfud Events](https://events.kirunfud.com/) and [Sabi Media Production](https://sabi.kirunfud.com/). Each subdomain needs its own DNS, HTTPS and hosting. The main site and email use `krinfud.com`. The Digitals logo opens the marketing portfolio. Visitors can browse all projects or filter them by Advertising, Social media, or Brand & web.

## Manual ZIP upload

Use **[krinfud-cpanel.zip](dist/krinfud-cpanel.zip)**. The website is already built. The inquiry form needs PHP 8.0 or newer and permission to create a private folder beside `public_html`. Email notifications use the host’s PHP mail service. No Node.js, database or terminal commands are required on the host.

1. Open **cPanel → File Manager** and select the domain’s document root, usually `public_html`. Back up an existing site first. For a trial run, create an empty `preview` folder there and open it.
2. Choose **Upload** and select only `krinfud-cpanel.zip`. Return to File Manager, select the ZIP and choose **Extract** into that same folder. You should see `index.html`, `favicon.ico`, `inquiry.php`, `krinfud-assets/`, `robots.txt` and `sitemap.xml` together. Remove the uploaded ZIP after extraction.
3. Visit your domain over HTTPS, adding `/preview/` if you used the preview folder. Submit a test inquiry and check both the inbox and the saved entry.

If the old homepage appears, check the domain’s document root and look for a competing homepage such as `index.php`. Test in an empty preview folder before replacing an existing site. If the form fails, check the PHP version in [MultiPHP Manager](https://docs.cpanel.net/cpanel/software/multiphp-manager-for-cpanel/) and confirm the host permits private file storage.

The contact section links to [contact@krinfud.com](mailto:contact@krinfud.com) and [+251 932 263 940](tel:+251932263940).

### Search and link previews

The preferred homepage is `https://krinfud.com/`. Both the Node server and the cPanel build use `seo.js` for the page title, description, canonical URL, structured data, social cards, sitemap and robots file. The sitemap lists only the homepage because the other sections use anchors. A copy in a preview folder still points search engines to the production URL.

After publishing in the domain root, open [the sitemap](https://krinfud.com/sitemap.xml) and [the share image](https://krinfud.com/krinfud-assets/images/krinfud-digitals.jpg). In [Google Search Console](https://search.google.com/search-console), select the verified site, submit `sitemap.xml` under **Sitemaps**, then inspect the homepage URL and choose **Request indexing**. Google [chooses snippets](https://developers.google.com/search/docs/appearance/snippet) and [preview images](https://developers.google.com/search/docs/appearance/google-images) automatically.

The homepage links to a [192 × 192 burgundy favicon](krinfud-assets/favicon.png) for browser tabs and Google Search. The root [favicon.ico](favicon.ico) provides the same mark in five sizes. [Google updates favicons after recrawling the homepage](https://developers.google.com/search/docs/appearance/favicon-in-search).

The [example search result](previews/search.png) illustrates one possible layout. The [1200 × 630 sharing image](public/images/krinfud-digitals.jpg) uses the first hero artwork. Refresh these previews when changing the brand or messaging.

### Inquiry emails

The cPanel package sends notifications to `contact@krinfud.com` and uses the same address as the sender. If your host requires a different sender, set `INQUIRY_FROM` in `deploy/inquiry.php` to the approved address in single quotes and rebuild. To change the receiving inbox, edit `INQUIRY_TO` in that file. No email password is stored in the site.

Each saved inquiry triggers one email with the visitor’s contact details, company, service and project description. **Reply** addresses the visitor. A blank recipient disables notifications. If the recipient is missing or the mail service rejects the message, the saved file ends in `.mail-failed.json`. Check those files manually. The application does not retry them.

After uploading, submit a test with a different email address and check the inbox, spam folder and reply address. [PHP mail acceptance](https://www.php.net/manual/en/function.mail.php) does not confirm delivery. If a message is missing, check [cPanel Track Delivery](https://docs.cpanel.net/cpanel/email/track-delivery/) or ask the host whether PHP mail is enabled and which sender to use.

### Where to find inquiries

In File Manager go to the account home directory above `public_html`, then open `krinfud-inquiries`. Each successful submission creates a timestamped JSON file in UTC. Choose **View** to read it. For domain roots outside `public_html`, the folder is next to the domain root. The handler limits submissions to ten per minute per IP address. If the folder cannot be created or written, the visitor receives an error. Ask the host to enable private storage if needed. Keep the folder outside all served websites and limit access to people who handle inquiries.

Keep the source folder, original artwork and inquiry records outside the website.

### Rebuild after edits

Run `npm run build` locally with Node.js 24.2+, PHP CLI and the zip utility installed. Run `python3 tests/cpanel.py` to check the resulting archive, PHP handler, private storage and email notifications using a temporary directory and a local mail capture. The build updates the root site files and the ZIP. Commit the generated site files along with the source changes before pushing. Make permanent edits in the source files to retain them across rebuilds.

## Local Node.js version

This version stores test and development inquiries separately in SQLite.

Run `npm start` from the project root with Node.js 24.2 or newer. Open http://127.0.0.1:3000. The runtime uses Node’s built-in HTTP and SQLite modules. No build step, external service or API key is required.

### Node hosting settings

- The `contact` object in `content.js` controls the public email and phone links. Restart the server after editing.
- Review the supplied campaign figures and the illustrative imagery. See [ARTWORK.md](ARTWORK.md) for the image sources and prompts.
- Deploy the Node app with a persistent, private volume for `DATA_DIR`. The default path is `./data`. Use `server.js` for Node hosting so only public resources are served.
- Set `PORT` and `HOST` for the host environment. For a container, use `HOST=0.0.0.0`. Use HTTPS at the public host. The built-in write limit allows 10 submissions per socket address per minute. Behind a shared proxy, configure per-client rate limiting there and adjust the app limit for expected traffic.

### Review local inquiries

`npm run inquiries` prints saved submissions newest first. Run it on the server using the same data directory. This output includes private contact details. Restrict access and configure retention and backups for the database. The app does not send email notifications.

## Editing

- `content.js` holds services, companies, projects, client names, contact details and keywords. A project’s `category` matches a key in `projectCategories`. The featured campaign uses a portrait poster followed by two landscape images. A company’s optional `url` sets its external hero link. The two logo rows split the client list in half. The `artwork` array controls the hero images, alternative text and stamps. The two categories in `serviceGroups` determine the order of services on the page and in the inquiry form. Each service automatically gets a dialog and a form option.
- `page.js` renders the landing page. `public/main.js` controls interactions. `public/styles.css` contains the brand variables and responsive layout.
- [Desktop preview](previews/desktop.jpg) and [mobile preview](previews/mobile.jpg) show the full page with reduced motion. See the [scrolling company rows](previews/companies.png), all client logos on [desktop](previews/clients.png) and [mobile](previews/clients-mobile.png), [Services](previews/services.png) and the marketing portfolio on [desktop](previews/projects.jpg) and [mobile](previews/projects-mobile.jpg) for closer views. Select a project image to open its full gallery. Use the arrow buttons or keyboard arrows to browse the campaign.

## Verification

Run `npm test` for validation, persistence, failure handling and route access checks.

To run Firefox tests on a fresh machine, run `npm ci`, then `npx playwright-core install firefox` and `npm run test:browser`. The suite uses a temporary database and passes Firefox requests to the same handler used by the HTTP server. It checks responsive layouts, interactions, submission and retry flows, image loading, browser errors and automated accessibility rules. Use `SCREENSHOTS=previews npm run test:browser` to refresh the previews.
