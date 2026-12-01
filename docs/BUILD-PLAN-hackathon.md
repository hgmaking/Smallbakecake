# Build plan: Small Bake hackathon webpage

Status: **Draft** 2026-12-01. Implements [PRD-hackathon.md](PRD-hackathon.md).

The full app's plan is [BUILD-PLAN-app.md](BUILD-PLAN-app.md).

## How it fits together

- **Same code as the full app, built a second way.** A build switch (for example `npm run build:hackathon`, setting `VITE_EDITION=hackathon`) produces the webpage. One codebase means fixes to the scaling, air fryer rules and card reach both versions.
- **Static files only.** The hackathon build leaves out the recipe reader (`src/recipe/api.ts`), the server function (`api/parse-recipe.ts`), the dev API (`server/devApi.ts`) and the Anthropic SDK. Nothing needs an API key or a server.
- **Recipes come from the page itself:** built-in sample recipes, or typing ingredients into the check screen.
- The automated tests and accessibility checks run on both builds.

## Reused from the full app

These are already built and are used as they are:

| App step | What it gives the webpage | Status |
| --- | --- | --- |
| 2 | Scaling engine: tin area, two-tin recipes, two-thirds fill, whole eggs, 15% tolerance, kitchen-friendly amounts | ✅ Built. Waiting on the owner's hand-scaled amounts to confirm it. |
| 3 | Air fryer settings: fan temperature minus 20°C, time minus 10 minutes, open only in the final 5 minutes | ✅ Built |
| 4 | Air fryer and tin: model list, measurements, fit check, tin suggestions with retailer links | ✅ Built |
| 5 (part) | The "Check the ingredients we found" screen | ✅ Built; needs a change to start empty (step 4 below) |
| 6 | Recipe card: settings, eggs, warnings, ingredients, done signs, method, notes, screen on, save as image, print | ✅ Built. Not yet tried on a real iPhone. |
| 7 | Bonus cheesecake card | ✅ Built |

## Steps

| # | Step | Status |
| --- | --- | --- |
| 1 | **Build switch:** a `hackathon` build that leaves out the recipe reader, the server function and the Anthropic SDK; a `build:hackathon` script. | ⏳ Next |
| 2 | **Sample recipes:** two or three recipes stored in the page, in the same shape the recipe reader returns (`src/recipe/schema.ts`), with credits and listed unit conversions. Tests that each one scales and makes a card. | ⏳ Waiting on the owner's choice of recipes |
| 3 | **Recipe screen for the webpage:** replace "Paste text / Link / Photo" with "Try a sample recipe" and "Type your own", plus one line saying the full app can read text, links and photos. | ⏳ Planned |
| 4 | **Type your own:** the check screen opens empty, with fields for the recipe's tin and number of tins, egg size, fan oven temperature and baking time; the method is optional. Errors follow the same accessible pattern. | ⏳ Planned |
| 5 | **Checks for the hackathon build:** a test that the built files contain no API key, no Anthropic SDK and no requests to `/api` or an AI service; accessibility checks on the new screens in light and dark mode; the page works offline once loaded. | ⏳ Planned |
| 6 | **Hosting:** publish to a static host and get a public link. Try it on a real phone. | ⏳ Planned; host not chosen |
| 7 | **Submission:** a timed run from link to card in under 2 minutes with a sample recipe; screenshots or a short video if the hackathon asks for them; the written submission. | ⏳ Planned |

## Needed from the owner

| Item | Needed for | Status |
| --- | --- | --- |
| Which 2–3 sample recipes, in your own words or with permission to credit | Step 2 | Waiting |
| Choice of static host | Step 6 | Waiting |
| Hackathon deadline and what the submission must include (link, video, screenshots, write-up) | Step 7 | Waiting |
| Hand-scaled amounts for the three tins | Confirming the shared scaling engine | Waiting (shared with the app plan) |

## Decisions made so far

- **Recipe input:** samples and typing only. Bring-your-own key and a hosted recipe reader were ruled out (see [PRD-hackathon.md](PRD-hackathon.md)).
- **One codebase with a build switch**, rather than a separate branch, so the two versions don't drift apart. To be confirmed by the owner.
- **Photos:** neither recipe photos nor drawer measurement from a photo are in this version.
