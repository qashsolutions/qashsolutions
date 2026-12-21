# qashsolutions.com

The website of Qash Solutions Inc. Static pages in `public/`, serverless functions in `api/`.

```
npm install
npm run dev        # http://localhost:3000
```

## The agent in the header

`api/chat.js` answers only from `lib/knowledge.js`. Edit that file to change what it knows.

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEY` | Calls the Claude API directly. Set it in Vercel, never in this repository. |
| `CHAT_MODEL` | Optional. Defaults to `claude-opus-5-6`. |

Without a key, a Vercel deployment tries Vercel AI Gateway, which needs credits. If neither works, the panel uses the prepared answers in `public/js/guided.js` and says so.

Set a monthly spend limit on the API account. The rate limit in the function is best effort.

## The contact form

A visitor types, or talks to an ElevenLabs agent that fills in the same fields (`public/js/contact.js`). The visitor presses Send, and `api/contact.js` adds a row to the `contact_messages` table in Supabase. The agent cannot send the form.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | The project's API URL. |
| `SUPABASE_PUBLISHABLE_KEY` | The publishable key. Row level security lets it add messages, not read them. Never use the secret key here. |

`api/keep-awake.js` runs once a day so that a free Supabase project is not paused.

The voice agent accepts only the sites on its allowlist in ElevenLabs. To update the voice client, bundle `@elevenlabs/client` into `public/js/vendor/elevenlabs-client.js` and copy that same version's `worklets` files. The version here is 1.44.1.

## Common edits

- Address, phone, email and D-U-N-S number: the footers of `public/index.html`, `public/terms.html` and `public/privacy.html`, the data block at the top of `public/index.html`, `lib/knowledge.js` and `public/js/guided.js`.
- When a service that handles visitor data changes, update `public/privacy.html`.
- Demo situations: `public/js/demo.js`. They are simulations with sample data.
- Proof: the `proof` section of `public/index.html`. Every figure links to its source.

Fonts: Funnel Display and Funnel Sans, SIL Open Font License (`public/fonts/OFL.txt`).
