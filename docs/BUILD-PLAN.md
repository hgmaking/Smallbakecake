# Build plan

Status: **Agreed** — 2026-12-01. Implements [PRD.md](PRD.md).

## How it fits together

- A phone-first web app that people can add to their home screen. No accounts, no database.
- One small server function that sends recipe text, links and photos to the Claude API to read the ingredients.
- Automated tests for the scaling maths; accessibility checks on every screen.

## Steps

1. **Project setup:** the app shell, hosting, test tools and accessibility checks.
2. **Scaling engine (no AI):** tin volume for round, square and loaf tins; whole-egg rounding using UK egg weights; the ~15% tolerance check; kitchen-friendly amounts. Tested against the owner's three tins worked out by hand.
3. **Time and temperature rules:** starting time and temperature by cake type and tin depth, a check point, and signs it's done. These start from the owner's recorded test bakes.
4. **Air fryer and tin:** measurements entered by hand; a starter list of air fryer models; checking the tin fits, height included; tin recommendations with search links to Amazon, John Lewis, Robert Dyas, Lakeland and ProCook.
5. **Recipe input:** pasted text, then a link, then a photo; the "Check the ingredients we found" screen; a fallback to pasting if a website blocks access.
6. **Recipe card:** shown as real text; screen kept on; save as an image or print; notes line.
7. **Bonus cheesecake card:** includes the height check.
8. **Measuring from a photo with a reference object (A4 sheet or face-down bank card):** last, because it's the hardest and least proven part. If it isn't reliable by beta, it moves to a later release.
9. **Getting ready for beta:** accessibility review; a spending cap on AI costs; a short privacy note; recruiting 5–10 bakers across at least 3 air fryer brands.

## Needed from the owner

| Item | Needed by |
| --- | --- |
| Hand-scaled amounts for the three tins (15cm round, 10cm round, 10×10×15cm loaf) | Step 2 |
| Recorded bakes for a sponge in the 15cm tin and a loaf, with times and temperatures | Step 3 |
| Ninja Double Stack drawer internal width, length and height; models for the starter list | Step 4 |

## Decisions made while building

- **Recipe reader (step 5):** uses Claude (`claude-opus-5-5`, low effort) through one server function, `api/parse-recipe.ts`, for pasted text, links and photos. Answers come back in a fixed structure. If Claude declines a request on a safety check, the API retries on a fallback model (`fallbacks: "default"`). Links use the page's built-in recipe data where there is any, and refuse local and private addresses. Every recipe goes through the "Check the ingredients we found" screen.
- **Hosting:** not chosen yet. The server function uses standard web requests, so it runs on most serverless hosts.
- **Air fryer settings (step 3):** set by the owner, not estimated: 20°C below the fan oven temperature, 10 minutes less than the recipe (never under 10 minutes), drawer closed until the final 5 minutes. Kept in `src/baking/airFryerSettings.ts`.
- **Recipe card (step 6):** shows ingredients, air fryer settings, the recipe's own method, and a notes line. It keeps the screen on where the browser allows it, saves as an image (share sheet on phones) and prints. The cheesecake card has the same actions.
