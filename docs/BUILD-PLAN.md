# Build plan

Status: **Agreed** 2026-12-01 · **Updated** 2026-12-01 with build progress. Implements [PRD.md](PRD.md).

## How it fits together

- A phone-first web app that people can add to their home screen. No accounts, no database.
- A static webpage: everything runs in the browser, with no server or API key. Published to GitHub Pages with `npm run deploy`.
- Automated tests for the scaling maths; accessibility checks on every screen.

## Steps

| # | Step | Status |
| --- | --- | --- |
| 1 | **Project setup:** app shell, test tools, accessibility checks, publishing to GitHub Pages. | ✅ Built |
| 2 | **Scaling engine:** tin area, two-tin recipes, two-thirds fill limit, whole eggs with UK egg weights, 15% tolerance, kitchen-friendly amounts. | ✅ Built. Waiting on the owner's hand-scaled amounts to confirm it. |
| 3 | **Air fryer settings:** the owner's rules (fan temperature minus 20°C, time minus 10 minutes, open only in the final 5 minutes), suggested on the recipe screen. | ✅ Built |
| 4 | **Air fryer and tin:** model list, measurements in cm or inches, fit check including height, tin recommendations with links to five UK retailers. | ✅ Built |
| 5 | **Recipe input:** the baker types in the ingredients, tin, egg size, oven settings and method, with conversions for oz, lb, fl oz, inches, °F and gas marks. | ✅ Built. (An AI reader for text, links and photos was built first, then removed to keep the app static.) |
| 6 | **Recipe card:** ingredients, air fryer settings, done signs, method, notes; screen kept on; save as image; print. | ✅ Built. Not yet tried on a real iPhone. |
| 7 | **Bonus cheesecake card:** on the start page, with the height check. | ✅ Built |
| 8 | **Measuring from a photo** with a reference object (A4 sheet or face-down bank card). | ⏳ Planned last; may move after beta. |
| 9 | **Getting ready for beta:** a short privacy note, an accessibility review, and recruiting 5–10 bakers across at least 3 air fryer brands. | ⏳ Next |

## Needed from the owner

| Item | Needed for | Status |
| --- | --- | --- |
| Hand-scaled amounts for the three tins (15cm round, 10cm round, 10×10×15cm loaf), with the original recipe and tin for each | Confirming step 2 | Waiting |
| Test bakes of a sponge and a loaf using the app's cards | Confirming step 3 | Waiting |
| Ninja Double Stack Pro drawer size | Step 4 | ✅ W18 × D21.5 × H12.5cm |
| Other air fryer models for the list | Step 4 | Waiting |

## Decisions made while building

- **Recipe input (step 5):** typed in by the baker on one screen (`src/screens/RecipeScreen.tsx`), with fixed conversion rules in `src/recipe/conversions.ts`. Replaced the Claude recipe reader so the app needs no server, API key or AI costs. The reader is in the git history if it's wanted again.
- **Hosting:** GitHub Pages, served from the `gh-pages` branch. `npm run deploy` runs the tests, builds the site and uploads it. Publishing automatically on every push to `main` needs a GitHub Actions workflow, which is waiting on the GitHub login's "workflow" permission.
- **Air fryer settings (step 3):** set by the owner: fan oven temperature minus 20°C, baking time minus 10 minutes, drawer closed until the final 5 minutes. Suggested automatically on the recipe screen. Kept in `src/baking/airFryerSettings.ts`.
- **Recipe card (step 6):** shows ingredients, air fryer settings, the recipe's own method, and a notes line. It keeps the screen on where the browser allows it, saves as an image (share sheet on phones) and prints. The cheesecake card has the same actions.
- **Look and feel:** black, white and hot pink (#FF2E93); Instrument Serif headings and Source Serif 4 body text, bundled with the app. Sizes and amounts use the body font.
- **Remembering answers:** kept in the page while it's open; nothing is stored.
- **Test runner:** upgraded to Vitest 5 to clear security warnings in older versions.
