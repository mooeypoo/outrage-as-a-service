## Outrage as a Service

A lightweight parody “publication” that generates ragebait-style comparative headlines from JSON files. Built with Vue 3, Vite, and static hosting in mind.

### URL parameters and canonical links

The home view is driven by these query parameters:

- **cat**: category key (for example `tech`)
- **s**: statement id within that category (for example `t1`)
- **i**: comma-separated item keys, aligned with the statement’s `slots` (for example `react,vue`)
- **ed** (optional): the edition to render, for example `broadsheet`. Left out for the default tabloid edition.

Examples:

- `?cat=tech&s=t1&i=react,vue`
- `?cat=tech&s=p1&i=backend_engineers,javascript,php`

On load the app:

- Parses the current URL parameters.
- Validates them against the JSON content.
- Randomizes only any missing or invalid parts while keeping valid ones.
- Rewrites the browser URL with a canonical query string so the same URL always renders the same content.

The canonicalization is done with `history.replaceState`, so the page does not reload but the address bar shows the shareable URL.

### JSON content model

Editable content lives under `content`:

- `content/index.json` – lists available categories.
- `content/<category>/items.json` – item keys and display labels, grouped by type.
- `content/<category>/statements.json` – templates and slot definitions.

Default structure:

- **`content/index.json`**

  ```json
  {
    "categories": [
      { "key": "tech", "label": "Tech" }
    ]
  }
  ```

- **`content/tech/items.json`**

  ```json
  {
    "types": {
      "people": {
        "backend_engineers": "backend engineers",
        "founders": "founders"
      },
      "tech": {
        "ai": "AI",
        "php": "PHP",
        "javascript": "JavaScript",
        "react": "React",
        "vue": "Vue"
      }
    }
  }
  ```

- **`content/tech/statements.json`**

  ```json
  {
    "statements": [
      {
        "id": "t1",
        "slots": ["tech", "tech"],
        "template": "{tech} engineers realize: It’s time to move on to {tech}."
      },
      {
        "id": "t2",
        "slots": ["tech", "tech"],
        "template": "{tech} makes no sense anymore. {tech} is what everyone is using."
      },
      {
        "id": "p1",
        "slots": ["people", "tech", "tech"],
        "template": "{people} are choosing {tech} over {tech}."
      }
    ]
  }
  ```

#### Adding a new category

1. Add an entry to `content/index.json`:

   ```json
   {
     "categories": [
       { "key": "tech", "label": "Tech" },
       { "key": "sports", "label": "Sports" }
     ]
   }
   ```

2. Create a folder `content/sports/` with:

   - `items.json` – mirrored structure of `types` by slot type.
   - `statements.json` – an array of `{ id, slots, template }` objects.

3. Make sure every `slots` entry (e.g. `"people"`, `"team"`) has matching keys under `items.types[slotType]`.

### Slot filling and templates

- Each statement defines an ordered `slots` array, for example `["people","tech","tech"]`.
- The `i` parameter is parsed into an array and aligned by index with that slots array.
- For each slot:
  - If `i[n]` is a valid key under `items.types[slotType]`, it is used.
  - Otherwise, a key is randomized from the available keys for that slot type.
- Templates use `{slotType}` placeholders, for example `{tech}`. Placeholders are replaced in order, so repeated slot types will map to the correct items for that statement.
- Wrap the punchline in `[[ ]]` to choose what the tabloid highlights, for example `{people} demand {practice}. [[{people} demand the exact opposite.]]`. One emphasis per template; it can contain placeholders. The markers never appear in the text, and the broadsheet edition doesn't highlight anything. Templates without markers highlight the last filled-in word, for example "Actual Backend Engineers use Tabs over **Spaces**."
- Randomly filled slots avoid repeating the same item twice in one headline, and about half the time are built around a known feud (see below).
- Readers can also choose the template and every word themselves from the **Pick the fight yourself** panel above the headline. Their choices go into the URL like any other story.

### Outrage Index and feuds

Every story shows an **Outrage Index** from 1 to 100. It is worked out from the story itself, so a shared link always shows the same score (and the same byline and timestamp).

You control it with two optional content fields:

- **`feuds`** in `items.json`: word pairs that are known fights. Each entry names two items as `"type:key"` and gives a `heat` from 0 to 100. Pairs can be the same type (`tabs` vs `spaces`) or different types (`Illustrators` vs `AI Image Generators`).

  ```json
  "feuds": [
    { "pair": ["preference:tbs", "preference:sps"], "heat": 98 },
    { "pair": ["people:sec", "tech:ai"], "heat": 82 }
  ]
  ```

- **`heat`** on a statement in `statements.json`: a base score for templates that are spicier than average.

  ```json
  { "id": "w4", "slots": ["perk", "people"], "heat": 70, "template": "..." }
  ```

How the score is worked out (`src/lib/outrage.js`):

1. Base heat is the higher of the statement's `heat` (default 45) and the heat of the strongest feud present in the headline.
2. A small wobble (−6 to +8), seeded from the URL, is added so stories don't all read the same number.
3. The tabloid's label above the headline follows the score: *You decide*, *Exclusive*, *Shock*, *Fury*, then *Meltdown* at 90 and above.

When a story contains a feud, the meter names it ("Known feud: Tabs vs Spaces") and the subheading pits the two sides against each other. Feuds also show up in the picker's **Known feuds** list for every template that has slots for both sides.

To tune how often random stories use a feud, change `FEUD_CHANCE` in `src/lib/outrage.js`.

### Validating content

```bash
npm run validate
```

This checks that every slot type exists, that each template has a placeholder for every slot, that feud refs point at real items, and that heat values are 0–100. It also warns about feuds that no template can show. It runs automatically before `npm run build`.

### Dark / light mode

- The app supports a simple light/dark toggle.
- Initial mode:
  - Uses `localStorage.colorMode` if present.
  - Otherwise follows the system `prefers-color-scheme`.
- The current mode is applied via `data-theme` on `<html>` and CSS variables in `src/main.css`.
- Toggling the mode:
  - Updates `data-theme`.
  - Persists the choice back to `localStorage` so it is remembered between visits.

### Editions (themes)

The site comes in two editions that readers switch between from the nav bar:

- **Tabloid** (default): red masthead, Anton headlines, a yellow highlight on the second clause of the headline, and a striped Outrage Index.
- **Broadsheet**: a blackletter "The Daily Outrage" nameplate, Libre Caslon type, justified columns with a drop cap. Both editions keep the parody label in the masthead.

The chosen edition is saved in `localStorage.edition`. It is also added to the URL as `ed=broadsheet`, so a shared link opens in the edition it was shared from. That doesn't overwrite the reader's own saved choice.

Files:

- `src/lib/edition.js`: current edition, persistence and URL handling. `EDITIONS` lists valid ids.
- `src/themes/registry.js`: the list of themes. The first is the default.
- `src/themes/tabloidTheme.js`, `src/themes/broadsheetTheme.js`: `{ id, label, layout, tokens }`. Tokens hold the publication name, tagline and so on.
- `src/themes/TabloidLayout.vue`, `src/themes/BroadsheetLayout.vue`: masthead, nav and footer for each edition.
- `src/main.css`: colour, font and size tokens for each edition and colour mode (`data-edition` × `data-theme` on `<html>`).
- `src/themes/editions.css`: the details for each edition that are more than a token (kicker style, drop cap, columns, meter stripes).

Fonts are self-hosted through `@fontsource` packages and imported in `src/main.js`.

To add an edition, add its id to `EDITIONS`, create a theme file and layout, register it, and add its tokens to `main.css` and any details to `editions.css`. Then add a button to `src/components/EditionToggle.vue`.

### Running locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

3. Build for production:

   ```bash
   npm run build
   ```

The build output in `dist/` is static and can be served from GitHub Pages, Netlify, or any static host.

### Deploying to GitHub Pages

- The app uses relative asset paths and fetches JSON via `./content/...`, so it works under a GitHub Pages subpath.
- Set the `base` path in `vite.config.js` if you host under a non-root path and need a different configuration.

