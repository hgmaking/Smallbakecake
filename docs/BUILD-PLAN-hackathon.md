# Build plan: Small Bake hackathon webpage

Status: **Draft** 2026-12-01. Implements [PRD-hackathon.md](PRD-hackathon.md).

The full app's plan is [BUILD-PLAN-app.md](BUILD-PLAN-app.md).

## How it fits together

- **Same code as the full app, built a second way.** A build switch (for example `npm run build:hackathon`, setting `VITE_EDITION=hackathon`) produces the webpage. One codebase means fixes to the scaling, air fryer rules and card reach both versions.
- **Static files only.** The hackathon build leaves out the recipe reader (`src/recipe/api.ts`), the server function (`api/parse-recipe.ts`), the dev API (`server/devApi.ts`) and the Anthropic SDK. Nothing needs an API key or a server.
- **Recipes come from the page itself:** a pasted ingredient list split into rows by simple rules in the browser (no AI).
- The automated tests and accessibility checks run on both builds.

## Reused from the full app

These are already built and are used as they are:

| App step | What it gives the webpage | Status |
| --- | --- | --- |
| 2 | Scaling engine: tin area, two-tin recipes, two-thirds fill, whole eggs, 15% tolerance, kitchen-friendly amounts | ✅ Built. Waiting on the owner's hand-scaled amounts to confirm it. |
| 3 | Air fryer settings: fan temperature minus 20°C, time minus 10 minutes, open only in the final 5 minutes | ✅ Built |
| 4 | Air fryer and tin: model list, measurements, fit check, tin suggestions with retailer links | ✅ Built |
| 5 (part) | The "Check the ingredients we found" screen | ✅ Built; needs a change to take split rows and highlight unread lines (step 4 below) |
| 6 | Recipe card: settings, eggs, warnings, ingredients, done signs, method, notes, screen on, save as image, print | ✅ Built. Not yet tried on a real iPhone. |
| 7 | Bonus cheesecake card | ✅ Built |

## Steps

| # | Step | Status |
| --- | --- | --- |
| 1 | **Build switch:** a `hackathon` build that leaves out the recipe reader, the server function and the Anthropic SDK; a `build:hackathon` script. | ⏳ Next |
| 2 | **Recipe screen for the webpage:** replace "Paste text / Link / Photo" with "Use your own", plus one line saying the full app can also read whole recipes, links and photos. | ⏳ Planned |
| 3 | **Ingredient list splitter:** a pure function (for example `src/recipe/splitIngredients.ts`) that turns pasted text into rows in the same shape as `src/recipe/schema.ts`. Handles bullets and numbering, fractions (½, 1 1/2), ranges, metric and imperial units with or without a space, "225g (8oz)" (first amount), eggs and their size, notes after a comma, lines with no amount, and "For the icing:" headings. Lines it can't read come back flagged, never dropped. Unit tests built from real UK recipe ingredient lists, aiming for 9 in 10 lines split correctly. | ⏳ Planned |
| 4 | **Use your own:** one paste box for the ingredient list, with a **Paste** button that reads the clipboard where the browser allows it (the box still works with ordinary paste), and a separate optional box for the method. The check screen opens with the split rows filled in and unread lines highlighted, plus fields for the recipe's tin and number of tins, egg size, fan oven temperature and baking time. Errors follow the same accessible pattern. | ⏳ Planned |
| 5 | **Checks for the hackathon build:** a test that the built files contain no API key, no Anthropic SDK and no requests to `/api` or an AI service; accessibility checks on the new screens in light and dark mode; the page works offline once loaded. | ⏳ Planned |
| 6 | **Hosting:** publish to a static host and get a public link. Try it on a real phone. | ⏳ Planned; host not chosen |
| 7 | **Submission:** a timed run from link to card in under 2 minutes, pasting an ingredient list from a recipe website; screenshots or a short video if the hackathon asks for them; the written submission. | ⏳ Planned |

## Needed from the owner

| Item | Needed for | Status |
| --- | --- | --- |
| Choice of static host | Step 6 | Waiting |
| Two or three recipe pages whose ingredient lists we should test the splitter against | Step 3 | Waiting |
| Hackathon deadline and what the submission must include (link, video, screenshots, write-up) | Step 7 | Waiting |
| Hand-scaled amounts for the three tins | Confirming the shared scaling engine | Waiting (shared with the app plan) |

## Decisions made so far

- **Recipe input:** a pasted ingredient list split by simple rules in the browser. No sample recipes. Typing each ingredient by hand was too slow. Bring-your-own key and a hosted recipe reader were ruled out (see [PRD-hackathon.md](PRD-hackathon.md)).
- **One codebase with a build switch**, rather than a separate branch, so the two versions don't drift apart. To be confirmed by the owner.
- **Photos:** neither recipe photos nor drawer measurement from a photo are in this version.
