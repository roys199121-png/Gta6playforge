# GTA6 Play Forge.online

**Tagline:** Your Ultimate Gaming Utility Playground.  
**Canonical Domain:** `https://gta6playforge.online`

A complete, 100% client-side static gaming utility platform featuring 15 functional calculators, checkers, and planners built with HTML5, CSS3, Vanilla JavaScript, SVG, Canvas API, Gamepad API, File API, and LocalStorage.

## Features
- **Zero external dependencies / APIs / backend** — runs completely in the browser.
- **15 dedicated SEO-structured tool pages** under `/tools/.../`.
- **5 category & directory pages** (`/all-tools/`, `/pc-hardware/`, `/storage-tools/`, `/gaming-setup/`, `/gaming-utilities/`).
- **Legal & AdSense-ready pages** (`/about/`, `/contact/`, `/privacy-policy/`, `/terms-and-conditions/`, `/disclaimer/`, `/cookie-policy/`, `/sitemap/`).
- **Technical SEO**: Unique titles/descriptions, canonical tags, Open Graph, Twitter cards, JSON-LD (`WebSite`, `Organization`, `BreadcrumbList`, `SoftwareApplication`, `FAQPage`), `sitemap.xml`, `robots.txt`, and `404.html`.

## Local Preview
Serve the directory from its root so root-relative `/assets/...` paths resolve cleanly:

```bash
cd gta6playforge
python3 -m http.server 8080
```
Then open `http://localhost:8080`.

## Deployment Instructions

### 1. Cloudflare Pages
1. Push the `gta6playforge/` folder contents to a GitHub/GitLab repository (or upload directly via Wrangler/Dashboard).
2. Set **Build command** to *(none / empty)* and **Build output directory** to `/` (or `gta6playforge` if nested).
3. Attach your custom domain `gta6playforge.online` in Cloudflare Pages DNS settings.

### 2. Netlify
1. Drag and drop the `gta6playforge/` folder into Netlify Drop, or connect your Git repository.
2. Leave the build command blank and set the publish directory to the folder containing `index.html`.
3. Configure custom domain `gta6playforge.online` and enable HTTPS.

### 3. GitHub Pages
1. Push the contents of `gta6playforge/` to the root of a repository (or `docs/`).
2. In **Settings → Pages**, choose the branch and folder.
3. Add a `CNAME` file containing `gta6playforge.online` and configure DNS `A` / `CNAME` records.

## Pre-Launch Checklist
- Update placeholder contact details in `/about/`, `/contact/`, and `/privacy-policy/`.
- Connect `/contact/` form `action` to a static form provider (e.g., Formspree, Web3Forms, or Netlify Forms) if live form submissions are desired.
- Insert your Google AdSense publisher code into `<head>` and `.ad-slot` containers once approved.
