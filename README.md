# Krinfud Digitals

## Publish with cPanel

Use **[krinfud-cpanel.zip](dist/krinfud-cpanel.zip)**. The website is already built. The inquiry form needs PHP 8.0 or newer and permission to create a private folder beside `public_html`. No Node.js, database, terminal commands or contact edits are required on the host.

1. Open **cPanel → File Manager** and select the domain’s document root, usually `public_html`. Back up an existing site first. For a trial run, create an empty `preview` folder there and open it.
2. Choose **Upload** and select only `krinfud-cpanel.zip`. Return to File Manager, select the ZIP and choose **Extract** into that same folder. You should see `index.html`, `inquiry.php` and `krinfud-assets/` together. Remove the uploaded ZIP after extraction.
3. Visit your domain over HTTPS, adding `/preview/` if you used the preview folder. Submit a test inquiry and check the saved entry as described below.

If the old homepage appears, check the domain’s document root and look for a competing homepage such as `index.php`. Test in an empty preview folder before replacing an existing site. If the form fails, check the PHP version in [MultiPHP Manager](https://docs.cpanel.net/cpanel/software/multiphp-manager-for-cpanel/) and confirm the host permits private file storage.

The cPanel build hides the placeholder contact links. Visitors can still send their own phone and email through the inquiry form.

### Where to find inquiries

In File Manager go to the account home directory above `public_html`, then open `krinfud-inquiries`. Each successful submission creates a timestamped JSON file in UTC. Choose **View** to read it. For domain roots outside `public_html`, the folder is next to the domain root. The handler limits submissions to ten per minute per IP address. If the folder cannot be created or written, the visitor receives an error. Ask the host to enable private storage if needed. Keep the folder outside all served websites and limit access to people who handle inquiries. No email notifications are sent.

Keep the source folder, original artwork and inquiry records outside the website.

### Rebuild after edits

Run `npm run build` locally with Node.js 24.2+, PHP CLI and the zip utility installed. Run `python3 tests/cpanel.py` to check the resulting archive, PHP handler and private storage using a temporary directory. Rebuilding replaces the ZIP. Make permanent edits in the source files to retain them across rebuilds.

## Local Node.js version

This version stores test and development inquiries separately in SQLite.

Run `npm start` from the project root with Node.js 24.2 or newer. Open http://127.0.0.1:3000. The runtime uses Node’s built-in HTTP and SQLite modules. No build step, external service or API key is required.

### Node hosting settings

- Replace the temporary phone and email in the `contact` object at the top of `content.js`. Both visible text and link destinations update together. Restart the server after editing.
- Review the supplied campaign figures and the illustrative imagery. See [ARTWORK.md](ARTWORK.md) for the image sources and prompts.
- Deploy the Node app with a persistent, private volume for `DATA_DIR`. The default path is `./data`. Do not expose the project folder as a static directory.
- Set `PORT` and `HOST` for the host environment. For a container, use `HOST=0.0.0.0`. Use HTTPS at the public host. The built-in write limit allows 10 submissions per socket address per minute. Behind a shared proxy, configure per-client rate limiting there and adjust the app limit for expected traffic.

### Review local inquiries

`npm run inquiries` prints saved submissions newest first. Run it on the server using the same data directory. This output includes private contact details. Restrict access and configure retention and backups for the database. The app does not send email notifications.

## Editing

- `content.js` holds services, companies, projects, client names, contact details and keywords. A project’s `company` field determines which hero link and project filter display it. The two logo rows split the client list in half. The `artwork` array controls the hero images, alternative text and stamps. Each service automatically gets a dialog and a form option.
- `page.js` renders the landing page. `public/main.js` controls interactions. `public/styles.css` contains the brand variables and responsive layout.
- [Desktop preview](previews/desktop.jpg) and [mobile preview](previews/mobile.jpg) show the full page with reduced motion. The [company rows preview](previews/companies.png) shows the regular two-row layout.

## Verification

Run `npm test` for validation, persistence, failure handling and route access checks.

To run Firefox tests on a fresh machine, run `npm ci`, then `npx playwright-core install firefox` and `npm run test:browser`. The suite uses a temporary database and passes Firefox requests to the same handler used by the HTTP server. It checks responsive layouts, interactions, submission and retry flows, image loading, browser errors and automated accessibility rules. Use `SCREENSHOTS=previews npm run test:browser` to refresh the previews.
