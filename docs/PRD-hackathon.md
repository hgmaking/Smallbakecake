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
| Recipe input | Paste text, a link, or a photo; read by Claude | Pick a sample recipe, or type the ingredients in by hand |
| Measuring the drawer | Model list, by hand, or from a photo (later) | Model list or by hand only |
| Server | One server function holding the API key | None: static files only |
| Cost per recipe | A fraction of a penny to a few pence | Nothing |
| Data leaving the phone | Recipe text, links and photos, sent to Claude once | Nothing |
| Hosting | A host that runs a server function | Any static host |

Everything else is the same: scaling rules, air fryer rules, tin fitting, the recipe card, the bonus cheesecake, look and feel, and accessibility.

## Main user journey

1. **Air fryer.** Choose your model from the list, or enter the drawer's width, length and height in cm or inches. **For judges without an air fryer**, the Ninja Double Stack Pro is easy to pick from the list.
2. **Tin.** "Yes, I have a tin" (round, square or loaf, with size and depth, checked for fit), or "No, suggest one that fits", with search links to five UK retailers. No affiliate links.
3. **Recipe.** Two choices:
   - **Try a sample recipe:** one tap loads a ready-made recipe (see Sample recipes) into the check screen.
   - **Type your own:** opens the check screen empty, so the baker adds each ingredient, the recipe's tin and number of tins, the egg size, the fan oven temperature and the baking time. The method is optional.
   - A short line explains that the full app can read pasted text, links and photos, so judges know the feature exists.
4. **Check the ingredients.** The same screen as the full app: edit, remove or add ingredients; the baker's tin shown as a summary; the recipe's tin editable; air fryer temperature and time suggested automatically and adjustable.
5. **Recipe card.** The same as the full app: tin and settings, "What size are your eggs?", warnings before ingredients, scaled ingredients, air fryer steps including when the drawer may first be opened, "It's done when…", the method as written, and a notes line.
6. **Use the card.** Keep the screen on where the browser allows it, save as an image, or print.
7. **Bonus recipe.** The small Basque cheesecake on the start page, as in the full app.

## Sample recipes

- **Two or three** classic sponges and loaves, so judges see different cases:
  - a **Victoria sandwich for two 8in tins, in ounces**, to show two-tin scaling and unit conversion (already used to test the full app)
  - a **loaf cake**, to show a rectangular tin
  - optionally, a recipe where whole eggs don't fit well, to show the 15% warning
- Each sample is written in the owner's own words or credits its source, as the cheesecake does.
- Samples are stored in the webpage, in the same shape the AI returns in the full app, so they go through the same check screen and scaling.
- Samples list the unit conversions they include, the way the AI does, so the card looks the same.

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

- reading pasted recipe text, links or photos
- measuring the drawer from a photo
- any API key, including one the judge brings
- a server or database

## Assumptions

1. Judges understand the idea from sample recipes without trying their own.
2. Typing a short recipe in by hand takes under 3 minutes, which is acceptable for anyone who wants to try their own.
3. The sample recipes can be published with permission or a credit, or are the owner's own.

## Open questions

- Which two or three sample recipes, and whose words?
- Which static host, and what's the public link?
- Does the hackathon need a short video or screenshots as well as the link?
- How will the webpage be built from the same code as the app: a build switch that removes the recipe reader, or a separate branch?

## How we judge success

- A judge can go from the link to a finished recipe card in **under 2 minutes** using a sample recipe.
- The page works with the network turned off after it has loaded.
- The automated accessibility checks pass on every screen, in light and dark mode.
- The built files contain no API key and make no requests to an AI service.

## Decision log

| Date | Decision |
| --- | --- |
| 2026-12-01 | Split from the full app PRD for the hackathon. No API key, no server, no photos. |
| 2026-12-01 | Recipes come from built-in samples or typing into the check screen. Bring-your-own key and a hosted reader were ruled out. |
