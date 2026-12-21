# qashsolutions.com

The website of Qash Solutions Inc. Pages are written in `site/`, built into `public/`, and served as static files with two small functions in `api/`.

```
npm run build      # writes public/*.html from site/
npm run dev        # http://localhost:3000
```

There is nothing to install. Vercel does not build the site, so run the build and commit `public/` with your change.

## Where to edit

- **Industry pages**: `site/industries.js`. One entry per industry: headline, example run, slider numbers, proof, steps and limits. Example runs are simulations with sample data. Every proof figure links to its source.
- **Home, KEEL, why, approach, terms, privacy**: `site/pages/`. The boat is `public/js/ship.js`, the evening scene is `public/js/why.js`, and `public/js/figure.js` draws both.
- **Header, footer, address, phone, email**: `site/layout.js`. Also check `public/js/guided.js`, `site/pages/` and `agent/prompt.md`.
- **Ten-second walkthrough on the home page**: the six examples are in `public/js/scenes.js`, the playback in `public/js/watch.js`.
- **Home page example runs**: `public/js/runs.js`.
- **The objects made of points**: `public/js/shapes.js`.

## The floating agent

One ElevenLabs agent answers by text or voice (`public/js/agent.js`). It runs on Claude Haiku inside ElevenLabs, so the site needs no Claude API key. It only discusses our work.

`agent/prompt.md` is a copy of its instructions and facts. The live copy is in ElevenLabs: change both. It can do two things on the page: fill in a contact card, and offer a link to a page. Only the visitor can press Send.

ElevenLabs accepts only the sites on the agent's allowlist, and at most 100 conversations a day. When the agent can't be reached, the panel uses the prepared answers in `public/js/guided.js` and says so.

To update the client, bundle `@elevenlabs/client` into `public/js/vendor/elevenlabs-client.js` and copy that same version's `worklets` files. The version here is 1.44.1.

## Contact messages

The form and the agent's card both post to `api/contact.js`, which adds a row to the `contact_messages` table in Supabase.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | The project's API URL. |
| `SUPABASE_PUBLISHABLE_KEY` | The publishable key. Row level security lets it add messages, not read them. Never use the secret key here. |

`api/keep-awake.js` runs once a day so that a free Supabase project is not paused.

When a service that handles visitor data changes, update `site/pages/privacy.html`.

Fonts: Funnel Display and Funnel Sans, SIL Open Font License (`public/fonts/OFL.txt`).
