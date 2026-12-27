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
npm run test:ingredient   # unit tests of the main ingredient list and its matching
npm run test:body         # unit tests of the body metrics, the check against an ingredient, and the relation with the haid
npm run test:smartdoc     # unit tests of SmartDoc: food behind a number, weekly plan, symptom patterns, the briefing, test again, the report, and the facts for the AI
npm run test:register     # unit tests of the form of a new account
npm run test:dashboard    # unit tests of the dashboard: the day of the user, days in a row, most eaten, and reminders
npm run test:chat         # unit tests of the chat: links, charts, history, errors, and the sample answers
npm run test:workout      # unit tests of the workouts: reading notes, calories, the week, the plan, and the forms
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

## Main ingredient

`src/molecules/input_ingredient.js` is the main ingredient field of the add and edit consume forms. It suggests while typing, and guesses from the consume name below the field.

- **List:** `src/design_token/variable/main_ingredient.json`, one row per line. The API seeds its `main_ingredient` table from a copy of this file. The field starts with this list and switches to `GET /api/v1/main_ingredient` when that answers, because it also has the ingredients the user added.
- `name` is English and singular, and is what gets saved. `aliases` are other names of the same ingredient (Indonesian, spelling, brand), so "ayam" is saved as "Chicken". `dishes` are meals made of it, only used to search and guess.
- A name or alias belongs to one ingredient only, a dish can be in many. Run `npm run test:ingredient` after a change.
- `traits` say what the ingredient is made of or rich in (`high_purine`, `alcohol`, `dairy`, ...). They connect it to the body info. An ingredient of the user has none (`null`), so it is never called safe.
- The client sends the name as `consume_detail[].main_ing`, never an id. The API looks up the ingredient, or adds it for that user.

## Body info and ingredients

The add and edit consume forms, the consume detail, and My Body Info say if a main ingredient is safe, needs a warning, or is prohibited for the user, always with the reason.

- **Metrics:** `src/modules/body/metric.js` has every body metric with its unit, limits, and status. The cards, the form, and the check all use it, so never write a limit somewhere else. All metrics are optional, and a missing one is `null` (`0` in older data).
- **Rules:** `src/design_token/variable/body_rule.json`, one row per line: a metric with this status, and an ingredient with this trait, gives this level and reason. The API seeds its `body_rule` table from a copy, and `GET /api/v1/body_rule` replaces the built-in rows when it answers.
- **Check:** `check_ingredient.js` compares one ingredient with the latest numbers and the allergies. The worst level wins, and all reasons are shown. `useBodyCheck` (`use_body_check.js`) loads the data for it.
- Only say "safe" when something was compared: no body number is `empty`, and an ingredient that is not in the list is `unknown`. A failed request is an error, not an empty body info.
- The level is never saved with the consume, because it changes with every new test. The numbers of a body test don't go to Firestore.
- Run `npm run test:body` after a change of the metrics, rules, or traits. Check the medical source of a new limit first.

## Haid and body info

`src/modules/body/haid_relation.js` connects the haid phase to body numbers and food. It is used by the haid page, My Body Info, and the ingredient check.

- **Phase and food:** `haid_food_rule.json`: in this phase, an ingredient with this trait is `good` or better to `limit`. A phase is not an illness, so it only gives a tip and never changes safe / warning / prohibited.
- The haid page picks ingredients for the `good` rules, and leaves out what the body numbers or allergies speak against. So never name an ingredient in `haid_phase.js`.
- **Phase and numbers:** `haid_metric_rule.json`. `reading` says how the phase **of the test day** can move a number. `now` says what a number means in the phase of today. `moment` is a phase, or `any`, `unusual_cycle`, `long_haid`, or `low_hemoglobin`.
- Both files are the fallback of `GET /api/v1/haid/rule` (`{ food, metric }`), and the API seeds from a copy.
- The phase of a number comes from `test_date`, the day of the test. Older tests only have `created_at`.
- When the haid can't be loaded, only the phase tips are missing. The ingredient check still works.

## SmartDoc

`/medstory/smartdoc` combines the meals, body info, allergies, haid, and symptoms over time. `useSmartDoc` (`src/modules/smartdoc/use_smart_doc.js`) loads everything and makes all findings. The API only stores the data, so never save a finding.

- **Food behind a number** (`food_link.js`): `number_food_rule.json` says which trait can raise or lower a metric. This is not `body_rule.json`, which says what to avoid: potassium is bad for weak kidneys, but doesn't make them weak. `food_days` is how many days of food are behind each metric. The test day doesn't count, because blood is mostly taken in the morning.
- **Next 7 days** (`plan_check.js`): the schedule, checked with `useBodyCheck` for its own day. A swap must be `safe`, and what the user already eats comes first.
- **Symptoms** (`symptom_pattern.js`): `symptom.json` has the kinds, with the hours in which food can be the reason (`null` means food is not searched). `symptom_metric_rule.json` links them to a body number. Check the medical source of a new row first.
- The API only accepts the keys it knows (`TypeSymptom::SYMPTOMS`), so a new symptom needs a change there too. Never rename a key, because it is saved.
- `aliases` (Indonesian and other words) are only for the search in `src/molecules/input_symptom.js` and `search_symptom.js`. Before adding a symptom, check if it is only another word for an existing one: two rows for the same feeling split its pattern. `urgent` is the text for a symptom that needs a doctor or emergency help, and `is_female` hides it for a male user.
- A food is only a suspect after 3 episodes, when the symptom follows at least half of its meals, twice as often as the other meals, and it is unlikely to be chance. When a symptom belongs to a haid phase, food is only compared within that phase.
- **Briefing** (`briefing.js`): the 3 most serious findings, with a score for each kind. One number is only shown once.
- Write "may be linked", never "caused by". Too little data is "not enough", and a request that failed is an error, never "nothing found". `fetchRows` knows the difference between an empty list and an API without the route.
- The diary and its patterns are on their own page, `/medstory/symptom`. SmartDoc only has the button, the most serious patterns in the briefing, and a link. Both use the form in `src/organisms/manage_symptom.js`.
- Symptoms are health data. They don't go to Firestore, logs, or messages.
- **Test again** (`retest.js`): `retest_rule.json` has the days until each test that was not normal is repeated. `days: null` means a doctor decides, so there is no date. Check the medical source of a new row first.
- The reminder uses `POST /reminder/add` with the type `Once`. Its text goes to Telegram or LINE, so it never names the test or the number.
- **Doctor report** (`report.js`, page `/document/health`): HTML that the browser prints, on one A4 page for normal data. The name and note of the user are only in the page state.

### Ask SmartDoc

The only part that sends health data to an outside company (Google, for Gemini, through `POST /smartdoc/ask`). The AI explains what the rules found. It never decides what is safe.

`src/organisms/medstory_layout.js` shows it as the sticky right column of every MedStory page. A page that changes body, allergy, or haid data raises `version`, so the AI never gets the findings from before the change. `side` puts a small card above it that stays in view too, like the phase ring of the haid page.

- **Consent** (`src/organisms/ask_consent.js`): no box is ticked in advance, and the user sees exactly what is sent. Raise `consent_version` in `ask_facts.js`, and in the API, when the text or the shared data changes. Then everyone is asked again. The version belongs to the provider (`AiConsent::VERSIONS` in the API: 3 is Gemini, 1 and 2 are texts from before the chat was saved), so changing `AI_CHAT_PROVIDER` needs a new text and version here too.
- The text says that Google doesn't use the data to improve its products. That is only true for a Gemini project with active billing.
- **Facts** (`ask_facts.js`): the AI only gets short sentences of finished findings, each with the parts it needs (`number`, `symptom`, `cycle`, `allergy`, `food`). A fact is only sent when all its parts are allowed. Never add a name, email, note, or meal name to a fact.
- The levels under an answer come from `check()`, never from the AI. An answer that uses no known fact is replaced by a fixed text, and so is every answer about medicine or a diagnosis.
- Words of an emergency are caught in the browser, before anything is sent.
- **Chat** (`ask_chat.js`): `POST /smartdoc/ask` saves the question, the answer, and the text of the findings behind it, encrypted. `GET /smartdoc/chat` gives them back, and the page groups them by the day of the user. Stopping the consent deletes the chat. Don't put it in localStorage, Firestore, or logs.
- The levels of food are not saved. Under an old answer they are the ones of today, and the text says so.
- The API adds the questions before a new one, and only when every part they used is still shared.

## Dashboard

`src/pages/dashboard/usecases/get_dashboard.js` loads `useSmartDoc` once and gives it to the cards, so a finding or check is the same as on the SmartDoc page. The logic of the cards is in `src/modules/dashboard/summary.js`.

- **The day of the user:** the API stores UTC. Count a day from the meals of `/consume/range` with `getLocalDay`, or send `getTimezoneQuery()` with every request that counts by day, month, or year. Without it an early breakfast in Indonesia belongs to the day before.
- Today's meals and the most eaten ingredients only show a warning or prohibited level. A card that failed to load says so, and never looks like an empty or healthy one.
- `price` of a meal and `next_at` of a reminder are `undefined` with an older API, and `null` when there is none.
- On a phone the three columns are one list, and `is-first`, `is-second`, and `is-third` come first.

## Chat

`/chat` answers questions about meals, calories, spending, budgets, schedule, lists, and tags. The API asks Gemini and runs the queries (`POST /chat`), and the page only shows the answer. The logic is in `src/modules/chat/`.

- **Sample answers:** `is_mock` in `send_chat.js` is the one flag. While it is `true` the page says so, and `mock_chat.js` answers. Its first lines have the words for the other cases, like `/error 429`.
- **No health data:** the chat has no consent form like Ask SmartDoc, only a notice below the text field. So body info, haid, symptoms, allergies, and workouts must never be a part of it. When that changes, the text on the landing page (`landing_questions.js`) has to change too.
- **The answer is never trusted.** `src/molecules/markdown.js` shows HTML as text, doesn't load pictures, and only opens what `readLink` (`mention.js`) allows.
- **Mentions:** `[Label](mention:TYPE/ID)` is a chip only when the API sent the same pair in `mentions` and the type is in `mention_pages`. The id of a `consume` is its slug, because that is what its page uses.
- **Charts** (`chart.js`, `src/molecules/answer_chart.js`): the colors are `--chart1` to `--chart6`, checked for color blind readers in light and dark mode. Keep the order, and never repeat one. A pie that can't be drawn becomes a bar.
- The chat is in `sessionStorage` with the username, and `clearLocal` removes it. The history has the last 12 messages that worked.
- A link in an answer uses `navigate` of Gatsby, so going back returns to the same spot. The rest of the app uses normal links.

## Workout

`/workout/overview`, `/workout/log`, and `/workout/plan`, with `useWorkout` (`src/modules/workout/use_workout.js`) for the data. The API only stores what the user did and planned, so never save a total, a level, or "done".

- **Exercises:** `src/design_token/variable/exercise.json`, one row per line. `fields` are the numbers the form asks for, and `met` is the energy for easy, medium, and hard, from the Compendium. A name or alias belongs to one exercise only. Never rename a key, because it is saved. What the user typed stays the name, and an exercise that is not in the list has no key.
- **Notes** (`parse_note.js`): one exercise on each line, with the date above it, the day first. `4,5` is a decimal and `36, 25 kg` a list. The user sees what was read before it is used, and a line that can't be read is shown, never guessed.
- `reps` are always the ones of all sets together, so 3x12 is saved as 36 with 3 sets.
- **Calories** (`calorie.js`): MET x kg x hours, and a formula for a treadmill. Without a weight or a time there is no number. An exercise without its own minutes gets a part of the time that is left of `duration`. Always write "about", and never add it to the calories the user may eat.
- **Plan** (`getPlanWeek`): a plan is done when a workout of the same week (Sunday to Saturday) has its `workout_plan_id`.
- **Idea for today** (`idea.js`): the plan, then the `move` tips of the haid phase, then what is missing for the goal of the WHO.
- Workouts are personal health data. They don't go to Firestore, localStorage, logs, messages, or Ask SmartDoc.

## References

`/reference`, below Settings in the More menu, lists the sources of the health information, one row per line in `src/design_token/variable/reference.json`.

- A new or changed limit, rule, symptom, or retest date also needs its source there. Open the page first, copy its real title, and say in `use` which part of the app it is behind. Never write a link from memory.
- Each link is in the list once. When a rule and its source don't agree completely, like a lower limit for blood pressure, say so in the `note` of the topic.
- What has no source (the traits of an ingredient, the calories, the patterns of SmartDoc) is named at the bottom of the page.

## Create account

`/register` sends `POST /api/v1/user/create` without a token. The answer is the same as the one of login (`role`, `result`, `token`), so the user is signed in right away (`saveLogin` in `auth.js`). Without a token the page asks to sign in.

- The rules are in `src/modules/helpers/register.js`, and the API checks the same ones. A 409 or 422 has `result: { field: [text] }`, which is shown below that field.
- The timezone of the browser is sent too (`+07:00`), because the reminders need it.

## Landing page

`src/pages/index.js` with the `src/organisms/landing_*.js` sections. Only promise what works in the app.

- The food check and the haid ring use the real rules and phases, with a made up person. The foods are in `landing_check.json`, because `main_ingredient.json` is too big for the first page. `npm run test:body` checks that their traits are the same.
- A new part that fades in must be in `revealed`, and can't have its own `transition`, or it never finishes.

## Styling

Bootstrap 5 classes plus the CSS variables in `src/design_token/styles/global.css` (`--spaceMD`, `--textMD`, `--primaryColor`, ...), often used in inline styles. Global stylesheets must be imported in `gatsby-browser.js`, after Bootstrap so they can override it, and also listed in `styleguide.config.js` to appear in the component docs. Shared option lists are in `src/design_token/variable/`.

### Dark mode

The user turns it on in Settings (`/setting`). `src/modules/helpers/theme.js` saves it as `setting_theme` and sets `data-bs-theme` on `<html>`, which Bootstrap uses too. `gatsby-ssr.js` does the same in the head, so a dark page doesn't flash white. Keys that start with `setting_` survive a sign out, like `assistant_`.

- The dark colors are a second set of the same variables in `global.css`. In dark mode `--blackColor` is light and `--whiteColor` is dark: read them as "text" and "card".
- Never write a fixed color in a stylesheet or component. Add a variable with a light and a dark value, and keep text at a contrast of 4.5 or more in both.
- `data-bs-theme="light"` on an element keeps that part light, like the doctor report and the drawn mascot. Print is always light.
