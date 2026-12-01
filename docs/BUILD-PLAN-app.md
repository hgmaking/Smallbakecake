# Build plan: Small Bake app (full version)

Status: **Agreed** 2026-12-01 · **Updated** 2026-12-01 with build progress. Implements [PRD-app.md](PRD-app.md).

The key-free hackathon webpage has its own plan, [BUILD-PLAN-hackathon.md](BUILD-PLAN-hackathon.md). It reuses steps 2, 3, 4, 6 and 7 from this plan, so fixes to those steps apply to both.

## How it fits together

- A phone-first web app that people can add to their home screen. No accounts, no database.
- One small server function that sends recipe text, links and photos to the Claude API to read the ingredients.
- Automated tests for the scaling maths; accessibility checks on every screen.

## Steps

| # | Step | Status |
| --- | --- | --- |
| 1 | **Project setup:** app shell, test tools, accessibility checks. Hosting still to choose. | ✅ Built |
| 2 | **Scaling engine:** tin area, two-tin recipes, two-thirds fill limit, whole eggs with UK egg weights, 15% tolerance, kitchen-friendly amounts. | ✅ Built. Waiting on the owner's hand-scaled amounts to confirm it. |
| 3 | **Air fryer settings:** the owner's rules (fan temperature minus 20°C, time minus 10 minutes, open only in the final 5 minutes), suggested on the check screen. | ✅ Built |
| 4 | **Air fryer and tin:** model list, measurements in cm or inches, fit check including height, tin recommendations with links to five UK retailers. | ✅ Built |
| 5 | **Recipe input:** pasted text, links and photos read by Claude; the "Check the ingredients we found" screen. | ✅ Built. Text tested with real Claude; links and photos not yet. |
| 6 | **Recipe card:** ingredients, air fryer settings, done signs, method, notes; screen kept on; save as image; print. | ✅ Built. Not yet tried on a real iPhone. |
| 7 | **Bonus cheesecake card:** on the start page, with the height check. | ✅ Built |
| 8 | **Measuring from a photo** with a reference object (A4 sheet or face-down bank card). | ⏳ Planned last; may move after beta. |
| 9 | **Getting ready for beta:** hosting, a spending cap on AI costs, a short privacy note, an accessibility review, and recruiting 5–10 bakers across at least 3 air fryer brands. | ⏳ Next |

## Needed from the owner

| Item | Needed for | Status |
| --- | --- | --- |
| Hand-scaled amounts for the three tins (15cm round, 10cm round, 10×10×15cm loaf), with the original recipe and tin for each | Confirming step 2 | Waiting |
| Test bakes of a sponge and a loaf using the app's cards | Confirming step 3 | Waiting |
| Ninja Double Stack Pro drawer size | Step 4 | ✅ W18 × D21.5 × H12.5cm |
| Other air fryer models for the list | Step 4 | Waiting |
| Anthropic API key for local testing | Step 5 | ✅ Added to `.env.local` |

## Decisions made while building

- **Recipe reader (step 5):** uses Claude (`claude-opus-5-5`, low effort) through one server function, `api/parse-recipe.ts`, for pasted text, links and photos. Answers come back in a fixed structure. If Claude declines a request on a safety check, the API retries on a fallback model (`fallbacks: "default"`). Links use the page's built-in recipe data where there is any, and refuse local and private addresses. Every recipe goes through the "Check the ingredients we found" screen.
- **Hosting:** not chosen yet. The server function uses standard web requests, so it runs on most serverless hosts.
- **Air fryer settings (step 3):** set by the owner: fan oven temperature minus 20°C, baking time minus 10 minutes, drawer closed until the final 5 minutes. Suggested automatically on the check screen. Kept in `src/baking/airFryerSettings.ts`.
- **Recipe card (step 6):** shows ingredients, air fryer settings, the recipe's own method, and a notes line. It keeps the screen on where the browser allows it, saves as an image (share sheet on phones) and prints. The cheesecake card has the same actions.
- **Look and feel:** black, white and hot pink (#FF2E93); Instrument Serif headings and Source Serif 4 body text, bundled with the app. Sizes and amounts use the body font.
- **Remembering answers:** kept in the page while it's open; nothing is stored.
- **Test runner:** upgraded to Vitest 5 to clear security warnings in older versions.
- **Two versions (2026-12-01):** the PRD and this plan were split. The hackathon webpage is built from the same code with the recipe reader and photos switched off; see [BUILD-PLAN-hackathon.md](BUILD-PLAN-hackathon.md).
