# Data-Driven Network Biology Group Website

The website for the Data-Driven Network Biology (DDNB) Group at the University of Southampton, hosted on GitHub Pages at [uosddnb.github.io/DDNB_website](https://uosddnb.github.io/DDNB_website/).

It's built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com). Almost everything on the site – team members, research themes, publications – comes from markdown files, so most updates mean editing a `.md` file, not code.

## Quick start

You'll need **Node.js 22** (npm comes with it).

```bash
git clone https://github.com/UoSDDNB/DDNB_website.git
cd DDNB_website
npm install
npm run dev
```

Then open the address it prints (usually `http://localhost:4321/DDNB_website/`).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start a local server that reloads as you edit |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run check` | Type-check the code and validate all content files |

## Making changes

1. Create a branch, make your changes, and check them with `npm run dev`.
2. Open a pull request into `main`. CI runs `npm run check`, which fails if any content file is missing a required field or has an invalid value (e.g. a malformed email or URL).
3. Once merged, the site rebuilds and deploys automatically (see [Deployment](#deployment)).

## Project structure

```
├── .github/workflows/
│   ├── pages.yml                # Build and deploy to GitHub Pages on push to main
│   ├── ci.yml                   # Run `npm run check` on pull requests
│   └── fetch-publications.yml   # Monthly publications fetch from ORCID
├── public/                      # Files served as-is (logo, hero images, social preview image)
├── scripts/
│   └── fetch_publications.py    # Pulls new publications from ORCID + Crossref
├── src/
│   ├── assets/team/             # Team photos (resized automatically at build time)
│   ├── components/              # Header, footer, cards
│   ├── content/                 # ← THE CONTENT: one markdown file per item
│   │   ├── team/
│   │   ├── themes/
│   │   └── publications/
│   ├── content.config.ts        # Defines the fields each content type must have
│   ├── layouts/BaseLayout.astro # Page shell (head, header, footer)
│   ├── pages/                   # One file per page/route
│   └── styles/global.css        # Brand colours and shared CSS classes
├── astro.config.mjs
└── CNAME                        # Custom domain (www.ddnetbio.com) – not active yet
```

## Content

Each content type lives in its own folder under `src/content/`. The allowed fields are defined in [src/content.config.ts](src/content.config.ts); if a file is missing a required field, the build fails with a message saying which file and field.

### Team members (`src/content/team/`)

One file per person, e.g. `src/content/team/jane-smith.md`:

```markdown
---
name: "Dr. Jane Smith"           # Titles (Dr., Prof.) are fine; they're ignored when matching publication authors
role: "Postdoc"
image: "/assets/team/jane-smith.jpg"
quote: "Optional one-line quote shown under the role."
bioLong: "Bio shown on the card, with a 'Read more' toggle if it's long."
background:
  degrees:                        # Required, but can be empty: []
    - "PhD, University of Somewhere"
email: "J.Smith@soton.ac.uk"
order: 5                          # Position on the page, lowest first; no order = end of the list
# Optional links, each shown as an icon on the card:
github: "https://github.com/janesmith"
scholar: "https://scholar.google.com/citations?user=XXXXXXX&hl=en"
website: "https://janesmith.com"
linkedin: "https://www.linkedin.com/in/janesmith"
orcid: "https://orcid.org/0000-0000-0000-0000"
---
```

The filename becomes the person's ID, so use their name in kebab-case.

**Photo:** put it in [src/assets/team/](src/assets/team/) with the same filename as in `image:` (e.g. `jane-smith.jpg`). Any size or aspect ratio works; it's cropped to a circle and resized at build time. Until a photo is added, the card shows the person's initials.

The order of the team is controlled only by `order:`, so adding someone in the middle may mean renumbering others. The team appears on both the home page and the **Meet the Team** page.

**Also add new members to the publications fetch** – see [Adding a new team member to the fetch](#adding-a-new-team-member-to-the-fetch).

### Research themes (`src/content/themes/`)

```markdown
---
title: "Your Theme Title"
image: "/hero/your-theme-image.jpg"   # Put the image in public/hero/
description: "One or two sentences shown on the theme card (max 200 characters)."
order: 3                              # Position, lowest first; the home page shows the first 3
---

Longer description of the theme (markdown).
```

### Publications (`src/content/publications/`)

Most publications are added automatically from team members' ORCID profiles (see [Automatic publication updates](#automatic-publication-updates)). You only need to create a file by hand for a paper that isn't on anyone's ORCID record, or doesn't have a DOI.

To add one manually, create e.g. `src/content/publications/smith-2024-nature-methods.md`:

```markdown
---
title: "Your Paper Title"
authors:
  - "Jane Smith"        # Write team members exactly as their standard name (see below) so they're bolded
  - "Owen Rackham"
year: 2024
journal: "Nature Methods"
doi: "10.1038/s41592-024-xxxxx"
url: "https://doi.org/10.1038/s41592-024-xxxxx"
openAccessPdf: ""       # Optional link to a free PDF; shows a "PDF" button
featured: false         # Featured papers are shown by default and display their abstract
theme: ["single-cell-biology", "network-biology"]
abstract: "Shown for featured papers."
---
```

Always include `doi:` if the paper has one. The automatic fetch uses it to recognise papers already on the site, so it won't create a duplicate.

**Tags** (`theme:`) power the filter buttons on the publications page. The list of tags and their display labels is `TAG_LABELS` in [src/pages/publications.astro](src/pages/publications.astro); add a new entry there to introduce a new tag.

**Author highlighting:** team members are shown in **bold** in author lists. An author is bolded if their name matches a team member's `name:` exactly (ignoring case and titles like "Dr."), or if it's written "Surname, Initials" and the surname matches. The fetch script standardises team members' names automatically, so this mostly just works.

#### Automatic publication updates

A GitHub Actions workflow ([.github/workflows/fetch-publications.yml](.github/workflows/fetch-publications.yml)) runs [scripts/fetch_publications.py](scripts/fetch_publications.py) and opens a pull request with any new papers. Nothing is published until someone reviews and merges that pull request.

##### When it runs

- On the 1st of every month at 06:00 UTC
- Whenever `scripts/fetch_publications.py` changes on `main` (e.g. after adding a new team member's ORCID)
- On demand: **Actions** tab → **Fetch publications from ORCID** → **Run workflow**

##### What it does

1. **Collects DOIs** – for each ORCID iD in `ORCID_IDS`, reads the person's public works list from the ORCID API and keeps every DOI. Works without a DOI are ignored.
2. **Skips papers already on the site** – compares each DOI with the `doi:` field of every file in `src/content/publications/`. Existing files are never overwritten, so manual edits (tags, abstracts, featured) are safe.
3. **Creates a file for each new paper** – looks the DOI up on Crossref for the title, authors, year, journal and (when available) abstract, and writes `src/content/publications/<doi_with_underscores>.md`. New files start with `featured: false` and `theme: []`.
4. **Standardises team members' names** – Crossref lists authors however the journal did (`O. J. L. Rackham`, `Charles Roberts`, `C A K Roberts`…). `TEAM_MEMBER_REGEX` rewrites these to one standard name in every publication file, so team members are bolded consistently. Papers with the FANTOM consortium as an author also get Owen Rackham added.
5. **Auto-features joint papers** – any paper with two or more names from `TEAM_MEMBERS` is switched to `featured: true`. It never un-features a paper, so ones featured by hand stay featured.
6. **Prints an audit report** – in the workflow run log, a table showing, for each team member, how many DOIs their ORCID returned and how many publication files list them. A low second number usually means their name is appearing in a form the regex doesn't catch.
7. **Opens a pull request** – if anything in `src/content/publications/` changed, the workflow opens (or updates) a PR titled **Update publications from ORCID** on the `automation/fetch-publications` branch, labelled `publications`. If nothing changed, no PR is opened.

##### Reviewing the pull request

Before merging:

- Add `theme:` tags to each new paper (see `TAG_LABELS` above).
- Check the title and abstract. Crossref often has no abstract, or one with leftover formatting.
- Delete any file for a paper that shouldn't be listed (e.g. a conference abstract, or a different person with the same name). If it's on someone's ORCID it will come back next month, so the lasting fix is to remove it from their ORCID record.
- Feature or un-feature papers as you see fit.

##### Adding a new team member to the fetch

Edit [scripts/fetch_publications.py](scripts/fetch_publications.py):

1. Add their ORCID iD to `ORCID_IDS`.
2. Add their standard name (exactly as it should appear in author lists, without a title) to `TEAM_MEMBERS`.
3. Add a pattern to `TEAM_MEMBER_REGEX` that matches the ways their name appears in papers. Keep it tight for common surnames so co-authors with the same surname aren't renamed. Patterns are matched case-insensitively against the whole file, abstracts included.
4. Add them to `ORCID_MAP` and `STANDARD_NAMES` in `audit_author_names()` so they show in the audit report.

Merging this change to `main` triggers a fetch straight away.

##### Running it locally

```bash
python scripts/fetch_publications.py
```

It only uses the Python standard library, so there's nothing to install. It writes straight into `src/content/publications/`, so review the changes with `git diff` before committing.

### Images

- **Team photos:** `src/assets/team/` (see [Team members](#team-members-srccontentteam))
- **Theme and hero images:** `public/hero/`
- **Social media preview image** (shown when the site is shared): `public/og/default-og.jpg`

Files in `public/` are served exactly as they are, so resize large images before adding them there. Use kebab-case filenames (e.g. `single-cell-hero.jpg`).

### Unfinished pages: Hacks and Data/Tools

`hacks.astro` and `data-tools.astro` are "Coming soon" placeholders, hidden from the navigation (commented out in [src/components/Header.astro](src/components/Header.astro)). The `hacks` and `tools` content types in `content.config.ts`, the example files in `src/content/hacks/` and `src/content/tools/` (with images in `public/assets/`), and `ToolCard.astro` are kept for when these pages are built; nothing on the live site uses them yet.

## Styling

Brand colours and shared CSS classes are defined in [src/styles/global.css](src/styles/global.css) (Tailwind 4 configures these in CSS; there is no `tailwind.config.js`).

**Colours** – each has shades `-100` (darkest) to `-900` (lightest), e.g. `bg-tekhelet-800`:

| Name | Base | Currently used for |
| --- | --- | --- |
| `tekhelet` | `#482d8a` (purple) | Primary brand colour: links, role text, hero gradients |
| `skyMagenta` | `#da64b4` (pink) | Accent: link hover, gradients, focus rings |
| `babyBlue` | `#78c4e8` | Section backgrounds |
| `tropicalIndigo` | `#8488de` | Accent backgrounds |
| `bittersweet` | `#f9565b` (coral) | Defined but not used yet |

**Shared classes:** `btn-primary`, `btn-secondary`, `card`, `tag`, `container-custom` (page-width container with padding), `grid-12`.

The site uses the Inter font and respects users' reduced-motion settings.

## Deployment

Pushing or merging to `main` triggers [.github/workflows/pages.yml](.github/workflows/pages.yml), which builds the site and deploys it to GitHub Pages. Progress is shown in the repository's **Actions** tab, and changes are live at [uosddnb.github.io/DDNB_website](https://uosddnb.github.io/DDNB_website/) a minute or two after it finishes.

The site is served under the `/DDNB_website/` path (`base` in [astro.config.mjs](astro.config.mjs)). For internal links and images, build URLs from `import.meta.env.BASE_URL` (as the existing pages do) rather than hard-coding `/`, or they'll break once deployed.

**Custom domain (not active yet):** the `CNAME` file holds `www.ddnetbio.com`, but the site isn't served there yet. To switch it on, add a DNS CNAME record `www` → `uosddnb.github.io` at the domain registrar, then set the custom domain (with "Enforce HTTPS") under the repository's **Settings → Pages**. Once it's live, update `astro.config.mjs`: set `site` to `https://www.ddnetbio.com` (used for canonical and social-preview links) and `base` from `/DDNB_website/` to `/`.

## Contact

- **Email:** O.J.L.Rackham@soton.ac.uk
- **Bugs and requests:** [GitHub Issues](https://github.com/UoSDDNB/DDNB_website/issues)
