# qashsolutions.com

The website of Qash Solutions Inc. Static pages in `public/`, one serverless function in `api/chat.js`.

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

## Common edits

- Address and D-U-N-S number: the footer of `public/index.html`, and `lib/knowledge.js`.
- Demo situations: `public/js/demo.js`. They are simulations with sample data.
- Proof: the `proof` section of `public/index.html`. Every figure links to its source.

Fonts: Funnel Display and Funnel Sans, SIL Open Font License (`public/fonts/OFL.txt`).
