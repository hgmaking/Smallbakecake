# PRD: Small Bake hackathon webpage

Status: **Draft** 2026-12-01. Build progress: [BUILD-PLAN-hackathon.md](BUILD-PLAN-hackathon.md).

A key-free version of Small Bake for the hackathon submission. It runs entirely in the browser: no API key, no server, no AI, no photos. It uses the same scaling engine, air fryer rules, tin checks and recipe card as the full app ([PRD-app.md](PRD-app.md)), which stays the source of truth for those rules.

## Why a separate version

- A public page can't hold an API key safely, and judges' use shouldn't run up AI costs.
- The judges need to try it in a couple of minutes, from a link, with nothing to install or sign up for.
- The heart of the product (scaling by tin, whole eggs, air fryer settings, the card) needs no AI. The AI only saves typing.

## Problem, user and principle

The same as the full app: confident UK home bakers with an air fryer are put off by recipes written for 20–23cm tins, and scaling and converting by hand is fiddly and risky.

> Experiment with the flavours, not the baking.

**Second audience:** hackathon judges, who may not bake or own an air fryer. They need to see the idea working end to end in under 2 minutes.

## Promise

The right amount of batter for your tin, an air fryer temperature and time, when you may first open the drawer, how to tell it's done, and space on the card to note what worked on your machine.

## What's different from the full app

| Area | Full app | Hackathon webpage |
| --- | --- | --- |
| Recipe input | Paste text, a link, or a photo; read by Claude | Paste the ingredient list in one go and have the page split it into amounts, units and ingredients (simple rules in the browser, no AI) |
| Measuring the drawer | Model list, by hand, or from a photo (later) | Model list or by hand only |
| Server | One server function holding the API key | None: static files only |
| Cost per recipe | A fraction of a penny to a few pence | Nothing |
| Data leaving the phone | Recipe text, links and photos, sent to Claude once | Nothing |
| Hosting | A host that runs a server function | Any static host |

Everything else is the same: scaling rules, air fryer rules, tin fitting, the recipe card, the bonus cheesecake, look and feel, and accessibility.

## Main user journey

1. **Air fryer.** Choose your model from the list, or enter the drawer's width, length and height in cm or inches. **For judges without an air fryer**, the Ninja Double Stack Pro is easy to pick from the list.
2. **Tin.** "Yes, I have a tin" (round, square or loaf, with size and depth, checked for fit), or "No, suggest one that fits", with search links to five UK retailers. No affiliate links.
3. **Recipe: use your own.** The baker, or a judge using any UK recipe website, copies the whole ingredient list from their recipe and pastes it into one box, with a **Paste** button that fills the box in one tap where the browser allows it. The page splits each line into amount, unit and ingredient (see Splitting a pasted ingredient list) and opens the check screen with the rows filled in. The baker then adds the recipe's tin and number of tins, the egg size, the fan oven temperature and the baking time. The method is optional and can be pasted into its own box as written.
   - A short line explains that the full app can also read whole recipes, links and photos, so judges know the feature exists.
4. **Check the ingredients.** The same screen as the full app: edit, remove or add ingredients; the baker's tin shown as a summary; the recipe's tin editable; air fryer temperature and time suggested automatically and adjustable.
5. **Recipe card.** The same as the full app: tin and settings, "What size are your eggs?", warnings before ingredients, scaled ingredients, air fryer steps including when the drawer may first be opened, "It's done when…", the method as written, and a notes line.
6. **Use the card.** Keep the screen on where the browser allows it, save as an image, or print.
7. **Bonus recipe.** The small Basque cheesecake on the start page, as in the full app.

## Splitting a pasted ingredient list

Pasting the whole list replaces copying each amount and ingredient into separate boxes. The splitting is done by simple rules in the browser, so it stays free, private and instant, and works offline.

- **One ingredient per line.** Blank lines, bullets (•, -, *), numbering and checkboxes are ignored.
- **Amounts:** whole numbers, decimals (1.5), fractions (½, 1/2, 1 1/2), and ranges (2–3, using the first number).
- **Units:** g, kg, oz, lb, ml, l, fl oz, tsp, tbsp, cup, and their long forms and plurals, with or without a space ("225g", "8 oz"). Two amounts on one line, such as "225g (8oz)", use the first.
- **Eggs:** "3 large eggs" or "3 eggs, beaten" becomes 3 eggs, with the size used to fill in the egg size if it isn't set.
- **Ingredient name:** the rest of the line, with preparation notes after a comma kept as a note ("butter, softened").
- **No amount:** lines like "pinch of salt" or "zest of 1 lemon" are kept as ingredients with no amount, scaled by eye, as in the full app.
- **Headings:** lines ending in a colon, such as "For the icing:", and "For the …" lines with no amount are skipped. Showing them as groups on the card is a possible later step.
- **Anything it can't read** is kept as its own row, highlighted on the check screen so the baker can fix or remove it. Nothing is dropped silently.
- Rows come out in the same shape the AI returns in the full app, so they go through the same check screen and scaling, and unit conversions are listed the same way, so the card looks the same.

The check screen stays the safety net: every split row can be edited, removed or added to before the card is made.

## Rules shared with the full app

Scaling, air fryer settings, tin fitting and the bonus cheesecake follow [PRD-app.md](PRD-app.md) exactly. In short:

- scale by tin base area, counting both tins for sandwich cakes; at most two-thirds full
- eggs always whole; warn if more than 15% off and suggest a better egg size or tin
- air fryer: fan temperature minus 20°C, time minus 10 minutes, open the drawer only in the final 5 minutes
- about 1cm around the tin and 2cm above it (3cm for the cheesecake)
- sponges and loaves only

## Look and feel

The same as the full app: black and white with hot pink (#FF2E93), Instrument Serif headings, Source Serif 4 body text, light and dark modes, fonts bundled with the page.

## Requirements that aren't features

- **Accessibility:** WCAG 2.2 AA, with the same checks as the full app.
- **Platform:** opens from a single public link on phones and laptops, with nothing to install. Saveable to the home screen.
- **Hosting:** any static host. No environment variables, secrets or server functions in the build.
- **Data and privacy:** nothing leaves the browser. No accounts, analytics or storage. Answers are kept only while the page is open.
- **Speed:** the start page loads in under 2 seconds on a phone connection; every step after that is instant, because there's no AI call.

## Out of scope

Everything out of scope for the full app, and also:

- reading whole recipes (tin, temperature and time from the text), links or photos; only the ingredient list and the method as written are pasted
- measuring the drawer from a photo
- any API key, including one the judge brings
- built-in sample recipes
- a server or database

## Assumptions

1. Judges are happy to copy an ingredient list from a recipe website of their choice, and can do it in under a minute.
2. Most UK recipe ingredient lists are written one ingredient per line in a form simple rules can split, so pasting and checking a list takes under a minute.

## Open questions

- Which static host, and what's the public link?
- Does the hackathon need a short video or screenshots as well as the link?
- How will the webpage be built from the same code as the app: a build switch that removes the recipe reader, or a separate branch?
- Which real recipe sites' ingredient lists should we test the splitting against?

## How we judge success

- A judge can go from the link to a finished recipe card in **under 2 minutes** by pasting an ingredient list from a recipe website.
- A pasted ingredient list from a typical UK recipe splits correctly for at least 9 in 10 lines, with the rest highlighted rather than lost.
- The page works with the network turned off after it has loaded.
- The automated accessibility checks pass on every screen, in light and dark mode.
- The built files contain no API key and make no requests to an AI service.

## Decision log

| Date | Decision |
| --- | --- |
| 2026-12-01 | Split from the full app PRD for the hackathon. No API key, no server, no photos. |
| 2026-12-01 | Recipes come from built-in samples or typing into the check screen. Bring-your-own key and a hosted reader were ruled out. |
| 2026-12-01 | Typing each ingredient was too slow. The baker pastes the whole ingredient list at once and the page splits it with simple rules in the browser, still with no AI. |
| 2026-12-01 | No sample recipes. Everyone, judges included, uses their own recipe by pasting its ingredient list. |
