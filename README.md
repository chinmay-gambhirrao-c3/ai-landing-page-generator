# AI Landing Page Generator

A marketer fills in a campaign brief. Claude writes the page copy in the c3digitus style, the app previews it with the brand's React components, and saves it to Sanity as a **draft**. Nothing goes live until someone reviews and publishes it in the Sanity Studio.

- `/` generator (brief form + live preview)
- `/studio` embedded Sanity Studio: edit and publish drafts
- `/p/<slug>` the published landing page

Built with Next.js 16 (App Router), Sanity, the Anthropic SDK (`claude-opus-5-5`, structured outputs) and Tailwind CSS.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in:
   - `ANTHROPIC_API_KEY`: from the Claude Console. You can also run `ant auth login` instead of setting a key locally.
   - `SANITY_API_WRITE_TOKEN`: sanity.io/manage > project > API > Tokens > add an **Editor** token.
   - `APP_PASSCODE`: any passcode; users type it on the generator page.
3. In sanity.io/manage > API > CORS origins, add `http://localhost:3000` (and your Vercel URL later), with credentials allowed, so the Studio can log in.
4. `npm run dev` and open http://localhost:3000.

## Deploy (Vercel)

Import the GitHub repo in Vercel, add the same environment variables under Settings > Environment Variables, deploy, then add the Vercel URL to Sanity's CORS origins.

## How the AI is kept honest

- The model may only use facts from the brief: no invented statistics, clients or testimonials. Proof figures appear only if the marketer typed them.
- The button text and link come from the brief, never from the model, and the link must be `http(s)`.
- Output is validated against a schema (`lib/page.ts`) before it is shown or saved.
- Pages are saved as drafts; a human publishes them.

## Study data

Each saved draft records the participant code, the seconds from the first keystroke to a generated page, and to saving. Export them from Sanity (Vision tool or `npx sanity documents query`) for the analysis.

## Tests

`npm test` runs the brief-validation tests.
