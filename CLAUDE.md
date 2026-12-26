# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Kumande is a food consumption tracker (consumes, calories, budget, schedule, tags, health data). This repo is the Gatsby 5 / React 18 frontend, in plain JavaScript; the API lives elsewhere. `README.md` is the unmodified Gatsby starter text.

## Commands

```shell
npm start                 # dev server on http://localhost:3001
npm run build             # production build
npm run serve             # serve the production build on port 3001
npm run guide             # write static/assistant_guide.json from the built-in guide text
npm run test:assistant    # unit tests of the mascot (Node's own test runner, Node 22.7 or newer)
npx styleguidist server   # component docs for src/atoms (examples in the sibling .md files)
```

- **Do not run `npm run clean`.** `gatsby clean` deletes `public/`, which here also holds the only copy of the source images (`public/icons/`, `public/logo.png`). They are gitignored, so git cannot restore them.
- `npm test` does not work at present: `jest` and `identity-obj-proxy` are not in `package.json`, and there are no Jest test files. There is no lint script.

## Files missing from a fresh clone

- `.env.development` and `.env.production` (gitignored): copy from `.env.example`.
- `src/modules/firebase/init.js` (gitignored) must export `storage` and `db`.
- `public/` (gitignored) must contain `logo.png`, which `gatsby-config.js` uses for the manifest, and `icons/`, referenced in code as `/icons/*.png`.

## Backends

Base URLs come from env variables, read inline as `${process.env.GATSBY_...}/api/v1/...`; there is no shared client. Restart the dev server after changing them.

- `GATSBY_API_URL`: main API, used by nearly everything
- `GATSBY_MAPS_API_URL`: map pins (`maps/usecases/get_maps_board.js`)
- `GATSBY_ANALYZE_API_URL`: body/consume analysis (`medstory/mybody/usecases/get_my_body_info.js`)

Login stores the token in localStorage as `token_key`; requests send it as `Authorization: Bearer`. Uploaded files go to Firebase Storage through `src/modules/helpers/firebase.js`.

## Architecture

UI follows atomic design: `src/atoms` → `src/molecules` → `src/organisms` → `src/pages`. Each page has an `index.js` that handles layout through `ComponentPageLayout` (`src/organisms/page_layout.js`: top navbar, page title, optional action, content) and a `usecases/` folder whose components each own one feature, including its API calls, state, and rendering.

- Reads mostly use `fetch` in `useEffect`; writes mostly use Axios with SweetAlert2 for feedback. Parents pass a refetch callback (`onchange`, `fetchTag`, etc.) for children to call after a change.
- The `ctx` prop identifies a component instance. It is used for localStorage keys (`<ctx>_sess` is the cached response shown when a request fails) and, through `getCleanTitleFromCtx`, for display titles. Changing a `ctx` value therefore changes both.
- Filter, ordering, and pagination state lives in localStorage (`Table_order_<ctx>`, `Table_filter_type_<ctx>`, ...), not React state. Some filter components hardcode the full key, e.g. `Table_filter_type_all_consume`, so they only work with a matching `ctx`.
- Forms can be built by passing an array of field definitions to `ComponentForm` (`src/organisms/container_form.js`); see `login/usecases/postLogin.js`.
- Dynamic routes use bracketed folders (`consume/[slug]`), with the value read from the `params` prop.

### Gatsby pitfalls

- Gatsby turns every component under `src/pages` into a route. `gatsby-node.js` removes the `usecases/` files again, and keeps browser-only packages (Firebase, ApexCharts) out of the HTML render of the production build.
- `getLocal` is commonly called during render. It returns `null` while the production build renders the HTML, where `localStorage` does not exist.
- `ComponentPageLayout` checks the token on mount and only then renders `children` and `action`. A page that fetches in its own component must pass that fetch as `onready` instead of using `useEffect`.

## Mascot assistant

Kuma floats over every page and explains it. `gatsby-browser.js` mounts `src/organisms/assistant.js` once, in its own React root, so an error in it only hides the mascot. It doesn't show up in an iframe or in print.

- **Text:** the live rows come from `GET /api/v1/assistant_guide?platform=web` and are kept in sessionStorage for 5 minutes. When that request fails, or returns no rows, the client uses `static/assistant_guide.json`.
- **Built-in text:** `src/modules/assistant/default_guide.js`. After a change, run `npm run guide`. The seeder of the API uses a copy of the same file: `npm run guide -- <path>` writes one there too.
- When a page gets a new feature or a button is renamed, update its row. Only describe what works. `**text**` is shown in bold.
- **Matching** (`match_guide.js`): an `exact` row of the path wins, then the longest `prefix` row. A prefix only covers the pages below its path, not the path itself. On the path that won, the row of the role (`guest` or `user`) beats `default`. No row means the mascot is hidden, like on the 404 page.
- **Artwork:** put `kuma-idle.png`, `kuma-talking.png`, `kuma-thinking.png`, `kuma-happy.png`, and `kuma-waving.png` in `static/images/mascot/` and restart. `gatsby-node.js` checks which ones exist. A missing pose uses `idle`, and without `idle` the drawing in `src/atoms/mascot.js` is used. The brief is in `docs/mascot-design-prompt.md`.
- localStorage keys that start with `assistant_` survive a sign out (`clearLocal`), because they belong to the device and not to the account.

## Styling

Bootstrap 5 classes plus the CSS variables in `src/design_token/styles/global.css` (`--spaceMD`, `--textMD`, `--primaryColor`, ...), often used in inline styles. Global stylesheets must be imported in `gatsby-browser.js`, after Bootstrap so they can override it, and also listed in `styleguide.config.js` to appear in the component docs. Shared option lists are in `src/design_token/variable/`.
