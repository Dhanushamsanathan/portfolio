# Dhanush Amsanathan — Portfolio

A custom, responsive portfolio for AI/ML engineering and freelance development. Built with semantic HTML, CSS, and JavaScript; Vite handles local development and production bundling. There is no frontend framework or production JavaScript dependency.

## Run locally

Use Node.js 22.12+ and Bun.

```sh
bun install
bun run dev
```

The development server runs at **http://127.0.0.1:5173**. The port is strict so it does not silently move if another app is using it.

```sh
bun run check        # JavaScript syntax
bun run build        # Production output in dist/
bun run preview      # Preview the production build on port 4173
bun run test:browser # Browser checks; start the development server first
```

Browser checks use the locally installed Google Chrome through Playwright. Set `PLAYWRIGHT_CHANNEL` to another installed Playwright-compatible Chromium channel if needed. Set `PORTFOLIO_URL` to test a different local preview URL. Screenshots and the generated social image are written to the ignored `test-results/` directory. The checks do not contact AI services or send email.

## Content and project URLs

`src/content.js` contains the contact profile and all five project case studies:

- AI Mentor
- AI Tutor
- AI Analysis
- Voice Call Bot
- Tamil STT

Add the public URLs to each project's `liveUrl` and, if appropriate, `sourceUrl`:

```js
liveUrl: 'https://your-public-project.example',
sourceUrl: null,
```

Only valid HTTPS URLs produce external actions. A `null` value omits the action. The case study itself works without a live URL. Do not put internal service URLs or private repository links into this file: it is shipped to visitors.

Edit the resume, experience, services, education, and other page copy in `index.html`. Replace `public/Dhanush-Resume.pdf` to update the downloadable resume. The contact form constructs an email draft using `mailto:`; it has no server, stores no submitted brief, and does not claim to send a message.

## Design and interaction

- Bento-grid layout: rounded tiles of mixed sizes for the intro, the hero artwork, stats, projects, services, experience, and contact.
- Near-black and lime, with an optional light theme. Manrope for the main typography; IBM Plex Mono and Instrument Serif are used only inside the artwork. Fonts are self-hosted, with their OFL licenses under `public/fonts/`.
- An interactive voice, vision, and language point-cloud study in the hero, rendered with Canvas 2D. It is a generative illustration, not a live AI demo. Animation pauses outside the viewport, in hidden tabs, or when requested. Reduced-motion preferences are respected.
- Original HTML/SVG system sketches for each project. They illustrate the engineering themes and are not product screenshots.
- Native case-study dialogs with keyboard dismissal, focus restoration, and previous/next navigation.
- Responsive navigation, copy-email feedback, and resume downloads.
- Core introduction, experience, contact links, and resume remain available without JavaScript.

Research references:

- [Mahesh Chopade](https://heymahesh.in/): a portfolio that connects technical projects to freelance services.
- [Brittany Chiang](https://brittanychiang.com/): clear project and experience descriptions.
- [Rauno Freiberg](https://rauno.me/): emphasis on interaction craft.
- [Emil Kowalski](https://emilkowal.ski/) and [Paco Coursey](https://paco.me/): readable, focused presentation of engineering work.
- [Dennis Snellenberg](https://dennissnellenberg.com/): recent-work browsing and a direct freelance contact path.

The visual composition, code, illustrations, and copy are original. Personal claims come from the supplied resume; technical case studies also draw on the five local project repositories. No performance benchmarks, client testimonials, or live-project availability have been invented. AI Tutor is described as a prototype, and the Tamil STT case study preserves the qualification about teacher-generated evaluation labels.

## Validation

`scripts/check-browser.mjs` checks the hero artwork controls, every case study, project-to-project navigation, mobile menus, keyboard focus, persistent themes, reduced motion, clipboard behavior, PDF downloads, and fallback content without JavaScript. It also runs axe accessibility scans and checks for horizontal overflow at 360, 390, 768, 1024, 1440, and 1920 pixels.

Automated accessibility scans are useful regression checks, not a substitute for a full manual accessibility audit. Browser verification currently targets Chrome.

## Static hosting

`bun run build` produces the complete static site in `dist/`. It can be served by a static host without a database, API keys, or an application server. No deployment is configured in this local project.

The social preview is `public/social-preview.png`. To regenerate it after visual changes, run the browser checks and copy `test-results/social-preview.png` to that location. Once the portfolio's public domain is decided, add its canonical URL and make the Open Graph image URL absolute in `index.html`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page content, metadata, navigation, and dialogs |
| `src/styles.css` | Themes, responsive layouts, and component styling |
| `src/main.js` | UI state, case studies, contact actions, and generative artwork |
| `src/content.js` | Project descriptions, technical details, and public URLs |
| `public/` | Resume, fonts, favicon, and social preview |
| `scripts/check-browser.mjs` | Functional, responsive, and accessibility checks |
