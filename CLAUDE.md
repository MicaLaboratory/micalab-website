# mica lab website

Static site for mica lab (music interaction and computational arts; both always lowercase), UWE Bristol, served at https://micalab.org. There's no build step, package manager or tests. You edit HTML/CSS/JS directly and upload the files to an Apache host (`.htaccess` forces HTTPS to micalab.org).

Design rules (palette, type, waveforms, components) are in `DESIGN.md`. Read it before restyling anything.

## Layout

- `index.html`: landing page. It has the "mica lab" hero with the lab description and a light waveform behind it, then the whole `banner-full.jpg` collage edge to edge (it scrolls sideways on phones), then previews of Projects, Software, People, Publications and Contact.
  - The previews load from the real pages, so they never need editing by hand. `previews.js` fetches each page and copies in the elements marked `data-preview="…"` there. The landing `<div data-from="/page/" data-pick="key1 key2">` says which ones.
  - The marked blocks: Projects `tiles` (the whole grid; placeholder tiles open their "coming soon" pop-up on the landing page too, so `index.html` also loads `projects/projects.js` and has the `<dialog class="pop">`). People `team` (everyone current, one list: Tom first, then alphabetical by surname, unannounced posts last). Publications `list` (the landing keeps the first 4 `.srow`s). Software `webcam-pose-to-osc` and `molecular-synth` (the first two programs). Contact `ink` (the logo filter), `card`, `partners`.
  - `previews.js` options: `data-items` with `data-match` (keep matching items), `data-first` (move matching items to the top) and/or `data-limit`; `data-drop`; `data-reveal` (un-hide); `data-still` (the still from a `<picture>`, not its GIF); `data-keep-headings`. Boxes that arrive inside a copy are filled too, and `fillPreviews(root)` is global.
  - If you restructure one of those pages, keep the `data-preview` attributes on the right blocks. If loading fails, the one-line fallback text in each landing `<div>` stays.
  - Previews only work over http, not from a `file://` URL. Use the local server.
  - `banner-full.jpg` is a 2560px copy of the 6266px `banner.jpg`.
- `people/`, `publications/`, `contact/`: one `index.html` each.
- People pop-ups (`people/people.js`; they replaced the hover drawers on 2026-12-29): each current team member is `<div id="first-last">` with a portrait link `a.pbtn` to `/people/#first-last` and a `.pbio` (hidden by CSS, not the `hidden` attribute, so tools reading the raw HTML still see it) holding optional bio `<p>`s and `<ul class="plinks">` links. Clicking a portrait or name opens a pop-up (`<dialog class="pop person">`) built from `.pbio`, and the script also shows the links as icons under each name (not in the landing preview). `/people/#first-last` opens that pop-up. Link icons are picked from the URL (mailto: first, as UWE email addresses also contain uwe.ac.uk; then LinkedIn, Scholar, GitHub, YouTube, UWE, ORCID, otherwise a globe) and the link text is the label, so adding a link is one `<li><a href="…">Label</a></li>`. Collaborators (`#collaborators`, between the team and Alumni, alphabetical by surname) and Alumni don't have pop-ups: their portraits link to a profile page. Links are public, professional profiles only: Tom asked to drop personal YouTube, Instagram, Discogs and email links (only Tom's own email is listed). The old `/outside-in/` page was merged into `/projects/outside-in/`; `.htaccess` redirects the old URL there (301).
- `projects/`: a grid of square tiles (`.ptile`). The name shows on hover or focus, and always on touch screens.
  - A tile that links to a project page (`/projects/<name>/`) is a plain link to it. (Project pop-ups were removed on 2026-12-13.) Each project page starts with a "← Projects" link (`.back`).
  - Order on a project page: head (title, with the funder's logo in `.projside` on the right), video, about (opening paragraphs), `<section id="more">` with the longer text, then credits (Collaborators, Funders) and pubs.
  - Collaborators and Funders are `<li><a><span class="clogo"><img alt=""></span>Name</a></li>` rows with small greyscale logos from `images/partners/` (colour on hover). Pale logos get `class="pale"`, which uses the `#ink` filter defined inside the credits block.
  - Placeholder tiles are `<button class="ptile soon" data-soon>` with a faint waveform (`--wave`), and open a "coming soon" pop-up. To add a project: copy `projects/outside-in/`, put a square image in `images/projects/`, and turn the button into `<a class="ptile" href="/projects/<name>/">` with an `<img alt="">` and `.pname`.
  - Each project page's Publications list fills itself from `/publications/`, keeping the rows tagged with that project: `<article class="srow" data-proj="outside-in">`. Outside-In's tag is on every paper whose PDF acknowledges grant MR/X036103/1. MiMU's (`mimu`) is on the glove papers, 2011–2020, plus Gulf (2026), which has both tags (and `expanded-performance`). Isomorph's (`isomorph`) is on the papers that acknowledge APEX award APX\R1\180118, plus two robot sonification papers (050, 052) listed in its final report and the 2018 stochastic walks paper (031), added at Tom's request. Its video is a self-hosted MP4 (the Vimeo original has black bars), and its `#molecular-synth` section describes Tom's Molecular Synth, with the screenshot from that GitHub repo. Virtually There's (`virtually-there`) is on 048, 050 and 052, which acknowledge it or its TAS Hub grant, and which are tagged `isomorph` too; its sound clips are in `audio/virtually-there/`. x-OSC's (`x-osc`) is on 011, 016 and 019, which describe the board or use it as the research platform, and which are tagged `mimu` too. Remote_CTRL (`/projects/remote-ctrl/`) has no Publications section or tag, as no paper from it is on the site. Tracking You (`/projects/tracking-you/`) has none either; its text is paraphrased from tinebech.com, and its photos and Vimeo videos are Tine Bech Studio's. Bodies on the Line (`/projects/bodies-on-the-line/`) and Twintig (`/projects/twintig/`) are in progress: no Publications sections yet. Expanded Performance (`/projects/expanded-performance/`) is Tom's AHRC-funded Bristol+Bath Creative R+D fellowship, named after the programme strand as it had no title of its own. It led to mediapipe2osc and then the WebcamPoseToOsc app, which is described on the Software page. Its images are still in `images/projects/webcam-pose-to-osc/`. Its tag (`expanded-performance`) is on 060, *Gulf*, which used Tom's earlier MediaPipe-to-Glover link rather than the app, so don't say it used the app. The app's demo is the GIF from its GitHub repo, at Tom's request (an exception to the no-animation rule; visitors with reduced motion set get a still). Radical Interaction's (`radical-interaction`) is on 058, which is tagged `outside-in` too; its episodes stream from radicalinteraction.org rather than this repo (about 300 MB). The MiMU gallery's `plusea-…` photos are by Hannah Perner-Wilson (Plusea).
  - Projects so far: Outside Interactions (`/projects/outside-in/`) and MiMU Gloves (`/projects/mimu/`), plus others. A project without a video can open with a `figure.leadimg` photo instead.
  - Galleries (`gallery.js`, loaded by each project page and `/projects/`): `<ul class="gallery" data-preview="gallery">` of `<li><a href="full.jpg" data-caption="…"><img src="thumb-t.jpg" alt="…" loading="lazy"></a></li>`. Clicking opens a lightbox (built by the script) with the alt text and caption, arrow keys and prev/next buttons within that gallery. Images live in `images/projects/<name>/`: full size at most 1400px, plus a 480px square `-t.jpg` thumbnail. GIFs are saved as stills (no autoplaying animation). Captions name the people shown and credit the photographer where known.
  - The `/projects/` page ends with a Gallery section: for each project with a gallery, a `.galleryhead` (h3 name and page link) and a `<div data-from="/projects/<name>/" data-pick="gallery" data-items="li" data-limit="12">` (the first 12; the link says how many there are in all, so update it when photos are added). The taller project pages have no `.pagewave`.
- `software/`: one page with a section per program (`.sw`: picture, or an icon panel `.swicon` until there is one, then text and a GitHub button): WebcamPoseToOsc, Molecular Synth, Glover (sold by MiMU, so its button goes to their site), oscpp and Slink (labelled `.wip`, work in progress). Only call a program open source if its repo has a licence: so far that is just WebcamPoseToOsc. Apart from Glover, none has a ready-made download yet, so change the text when one gets a release.
- `values/`: the lab values. Not linked from anywhere yet (the landing page says "values-led" without a link), but deployed and reachable by URL. To launch it, link the word "values" in the landing description to `/values/`.
  - It holds a Standard and an Easy Read version (`#v-standard`, `#v-easy-read`). `values/switch.js` swaps them; `/values/#easy-read` opens Easy Read. Without JS both show.
  - Each value has a line icon in `images/values/` (64px viewBox, blush disc, charcoal 2.2 stroke, one rose accent). Both versions share them.
  - In-text citations link to `#ref-…` ids in Further reading.
  - `values/story/`: "Why I wrote these values" by Tom, with one footnote (`#fn-mad` / `#fnref-mad`).
  - The source text is `mica_lab_values.md` (not in git).
  - When launching, also add `/values/` and `/values/story/` to `sitemap.xml`.
- `gallery.js`: the image galleries and lightbox (see Projects).
- `nav.js` / `footer.js` inject the shared nav and footer into `#site-nav` / `#site-footer` on `DOMContentLoaded`. Every page includes both in `<head>`.
  - `nav.js` sets `aria-current="page"` on the link for the current path, and toggles `.open` on the mobile menu button.
  - There's no "Home" or "Join Us" link: the logo goes home.
- `css/theme.css` holds the whole site style; W3.CSS is no longer used. `css/style.css` is the old vendored W3.CSS and isn't linked from anywhere.
  - CSS is linked with `?v=25` for cache busting. Bump it on every page when the CSS changes.
- External assets: Font Awesome 6.5.2 (cdnjs), Google Fonts Questrial (fallback for Century Gothic headings). The body font is Corbel, which isn't a web font, so visitors without it get Segoe UI, Helvetica Neue or Arial.
- `images/`:
  - `banner.jpg`: project collage, the photo strip on the landing page
  - `bridge.png`: sketch of the building, on Contact
  - `profiles/` (people), `partners/` (Contact logos)
  - `logos/`: `mica-lab-grey.svg` (nav and footer), `uwe-bristol.svg`, `ukri-grey.svg`, `bridge-studios-grey.svg`
  - `waves/page-band.svg`: the faint rose waveform used as a background. It uses `preserveAspectRatio="none"` plus `vector-effect:non-scaling-stroke`, so it stretches to any box with thin lines
  - `diagrams/entangled5-light.svg`: the Creativity/Materials/Technology/People/Place diagram on the Outside-In project page (simplified to ~50 KB)
  - `micalogos/`, `jobs/`, `swish.jpg`, `chags.jpg`: older or unused images
- `slideAssets/`: the slide template (`mica-lab-template.pptx`) and its SVGs. Reference material only: **don't deploy it**, and it's not linked from the site. Never reuse its text: slogans, headings and figures in the deck are placeholders, not real lab copy.
- `audio/`: audio description for the Outside-In video. The MP3 is played; `AudioDescriptionText.docx` is its text, which is also inline on the page in a `<details>` box.
- `jobs/jobra1.html|.docx`: old job advert, not linked from anywhere.

## Page conventions

Every page copies the same `<head>` and skeleton: `.skip` link > `#site-nav` > `main#main` > `#site-footer`.

Inside `main`:
- `<div class="pagewave">` first, on every page except Publications, which is too tall for it.
- `header.titleband.blush` with the h1.
- `section`s, alternating `.blush` and white, each with a `.wrap`: a centred 1140px content column. Coloured bands and waveforms run full width; content stays in the column.

The h1 is the page title, so sections use `h2`. When adding a page, copy an existing one and add the link to the `<ul>` in `nav.js`.

## SEO and sharing

- Each page's `<head>`, after the viewport tag, has: a `description` (under ~160 characters), a `canonical` link to its `https://micalab.org/…/` address, Open Graph tags (`og:title`, `og:description`, `og:url`, `og:image` plus `og:image:alt`, absolute URLs) with `twitter:card`, and the favicon links. Copy the block when adding a page and change the page-specific values.
- `og:image` is `/images/share.jpg` (1200×630 card: wordmark, subtitle, pink waveform on charcoal) unless the page has its own picture (project pages use their lead or tile image).
- Favicons: `favicon.svg` (the waveform mark, pink on a charcoal rounded square, built from `slideAssets/…/mica-lab-mark-colour.svg`), `favicon.ico` (16/32/48), `apple-touch-icon.png` (180), `images/icon-192.png`.
- The landing page has a JSON-LD `ResearchOrganization` block (UWE as parent, Tom as founder, the YouTube channel in `sameAs`). Keep it in step with the hero text.
- `sitemap.xml` lists the public pages. Add new pages to it. The values pages are left out until they are launched (linked from the site).
- `.htaccess` redirects http and `www.` to `https://micalab.org`.

## Publications

- Each paper lives in a numbered folder `publications/NNN/` holding `<name>.pdf` + `<name>.png` thumbnail. The numbers go up by date; the newest is currently `062`.
- Name files after the venue and paper, e.g. `NIME2026-Gulf.pdf`, `ASSETS2026-Procrustean.pdf`. Thumbnails are a figure cropped from the paper, not a page preview.
- `publications/index.html` is a Google Scholar-style list, newest first, with one `<article class="srow">` row per paper. It has four columns (thumbnail | title, authors, venue and labels | links | year) under a TITLE / LINKS / YEAR header row. New entry template:

```html
      <article class="srow" data-t="des ai">
        <a class="thumb" href="/publications/NNN/file.pdf" tabindex="-1" aria-hidden="true"><img src="/publications/NNN/file.png" alt=""></a>
        <div class="main"><a class="ti" href="/publications/NNN/file.pdf">Title</a>
          <div class="au">Surname, I., and Mitchell, T. J.</div>
          <div class="ve"><span class="venue">New Interfaces for Musical Expression (NIME)<span class="vy">, YEAR</span></span></div></div>
        <div class="lk"><a href="https://doi.org/..."><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>DOI</a><a href="/publications/NNN/file.pdf"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i>PDF</a></div>
        <div class="yr">YEAR</div>
      </article>
```

- **Venue**: spell it out, with the usual acronym in brackets, e.g. "New Interfaces for Musical Expression (NIME)", "International Conference on Auditory Display (ICAD)". For journals, add volume and article, e.g. "Frontiers in Virtual Reality, 5, Article 1404865". The year goes in `.vy`, which only shows on phones, and in `.yr`. Don't put DOIs in the venue text: use a DOI link instead.
- **Title**: use the final published title, e.g. from the DOI or nime.org page, not the submitted one.
- **Authors**: list them all, in `Surname, I.` form. If there are more than seven, show the first five, the last author, and a "+N more" button:
  `First, A., …five…, <span class="more" hidden>Middle, M., … </span><span class="ell" aria-hidden="true">… </span>and Mitchell, T. <button class="more-btn" aria-expanded="false" data-n="N">+N more</button>` (N = total − 6). The script at the bottom of the page wires the button up.
- **Links** (`.lk`), always in this order:
  1. where it's published: `DOI`, or `Link` for any other page. A `Link` gets `title="nime.org"` and `<span class="sr-only"> (nime.org)</span>` so the site name isn't lost.
  2. files: `PDF`, `Extended` (fuller review version; give it a `title` saying so), `Zine` (`fa-solid fa-book`)
  3. media: `Video` (`fa-brands fa-youtube`)

  For NIME papers, link the permanent nime.org page (`nime.org/proc/…`, `/proc_music/…` for music, `/proc_alt/…` for alt.NIME), not the yearly conference site.
- **Labels** go in `<div class="labels">` after `.ve`, as outline pills: `<span class="badge"><i class="fa-solid fa-award" aria-hidden="true"></i>Honourable Mention</span>`. Use `fa-music` for "Composition", `fa-award` for awards ("Honourable Mention" in UK spelling, "Best Paper Nominee"), and `fa-book-open` for "Cover article".
- **Projects**: `data-proj` holds project tags (space separated), which fill each project page's Publications list. Currently only `outside-in`.
- **Themes**: `data-t` holds the theme tags, which drive the filter buttons: `acc` Accessibility, `ges` Gesture, `des` Design and Making, `ai` AI (includes evolutionary computation), `son` Sonification, `imm` Immersion (includes robotics), `aud` Audio, `comp` Composition. The counts on the filter buttons are hard-coded, so update them when you add a paper.
- The thumbnail link is deliberately `aria-hidden` with `alt=""` because it repeats the title link next to it. Keep that pattern.
- `025` has only a PNG on purpose: that entry links to pushturnmove.com.

## Accessibility

The lab is inclusive and accessibility-focused:
- Give every new `<img>` meaningful alt text, or `alt=""` only when it duplicates adjacent text.
- Icon-only links need an `aria-label`.
- Decorative icons get `aria-hidden="true"`.

## Current state (as of 2026-12-14)

- The redesign (direction B, from the slide template) was built on the `redesign` branch on 2026-11-15. The old W3 site is on `main`.
- Both Research Fellow posts on Outside Interactions are filled: **Algorithmic Sensing for Music** by Jingwei Liu, and **Digital Musical Instrument Design** by Amina Kobenova (announced 2026-12-14).
- Footer social links: the mica lab YouTube channel (`youtube.com/@mica-lab`), then Tom's X (`x.com/teamaxe`), LinkedIn and Bluesky. `body` is a flex column at least a screen tall and `main` grows to fill it, so on short pages the footer sits at the bottom of the window. The footer partner logos link to UKRI and The Bridge Studios (UWE page).

## Deploying

- The code is on GitHub at `MicaLaboratory/micalab-website` (public), SSH remote. The live site is IONOS webspace folder `/micalab`.
- `./deploy.sh` mirrors the repo to the server over SFTP with `lftp`. It uploads changed files and **deletes server files that aren't in the repo**, after a dry run and a y/N prompt. Paths in its exclude list (`CLAUDE.md`, `DESIGN.md`, `deploy.sh`, `slideAssets/`, `jobs/`, dotfiles) are never uploaded or deleted.
- Server host and user are in the git-ignored `.deploy.env`. The SFTP password is in the macOS keychain (`micalab-deploy`). Never commit either.
- Run `deploy.sh` and any `security … -w` command in the Terminal app. Through Claude Code's `!` prompt, their interactive input is not captured (the keychain once saved an empty password that way).
- A backup of the server's old `archive/` folder (removed 2026-11-15) is in `~/Work/research/websites/micalab-server-archive-2024/`.

## Checking local links

```bash
for p in $(grep -ohE '(href|src)="/[^"?#]+' index.html */index.html nav.js footer.js | sed -E 's/^(href|src)="//' | sort -u); do [ -e ".$p" ] || [ -e ".${p}index.html" ] || echo "MISSING: $p"; done
```

Preview locally with `python3 -m http.server` from the repo root (paths are root-absolute, so opening files directly won't work).

Screenshots:
- Headless Chrome (`--headless=new --screenshot`) works but can hang after writing the file, so run it in the background and kill it once the PNG exists.
- It won't go narrower than ~500px. To check mobile, load pages in 390px-wide `<iframe>`s inside a wrapper page.
- Headless Chrome can't see Century Gothic or Corbel (they ship inside Office), so screenshots show the Questrial and Helvetica fallbacks. That's what most visitors see.
