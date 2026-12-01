# PRD: Small Bake (working title)

Status: **Agreed** — 2026-12-01 · Updated 2026-12-01 after the owner's first test of the app

## Problem

Home bakers who enjoy cake are put off by recipes written for 20–23cm tins: too many leftovers, too much waste, and too many ingredients for a bake on a whim. Scaling a recipe and converting it to an air fryer by hand is fiddly and risky.

## User

A confident UK home baker who owns an air fryer and wants to experiment with flavours on a small scale, often with only one or two eggs in the house.

## Principle

> Experiment with the flavours, not the baking.

## Promise

The right amount of batter for your tin, a starting time and temperature, one clear check point, how to tell it's done, and space on the card to note what worked on your machine.

## Main user journey

1. **Air fryer.** Look up your model, or photograph the drawer with an A4 sheet or a face-down bank card in shot, or enter the measurements. Result: usable width, length and height (floor to element), with a confidence level. Allow about 1cm of clearance around the tin.
2. **Tin.** "I have a tin" (enter the size in cm or inches, or photograph it with a reference object) or "I need a tin".
3. **If buying.** Recommended shape and size (for example "15cm / 6in round, at least 7cm deep"), with search links to Amazon, John Lewis, Robert Dyas, Lakeland and ProCook. No affiliate links.
4. **Recipe.** Paste text, a link, or a photo. The AI pulls out the ingredients, the original tin size, the fan oven temperature and the baking time. The user then **checks and corrects** them before anything is scaled. The check screen:
   - shows the baker's own tin from step 2 as a summary; it is never asked for again
   - shows the recipe's tin as a summary, editable only if it's wrong; if no tin size is found, it assumes one 20cm round tin
   - **suggests the air fryer temperature and time automatically** (see Air fryer rules), which the baker can adjust
5. **Optional: egg size** (medium, large or XL).
6. **Recipe card.** Scaled ingredients with whole eggs, the air fryer temperature and time, when the drawer may first be opened, signs it's done, the recipe's own method, and a notes area.
7. **Use the card.** The screen stays on (Wake Lock). Save the card as an image or print it.
8. **Bonus card.** "Small Basque cheesecake (15cm)", a fixed recipe written and tested by the product owner, inspired by Ravneet Gill's recipe in The Guardian (linked). It is not scaled to other tins in the first release. Before showing it, the app checks that the drawer has enough height. See [recipes/basque-cheesecake.md](recipes/basque-cheesecake.md).

## Scaling rules

- Scale by **tin volume**: base area × fill depth, which covers round, square and loaf tins.
- Round the eggs to a whole number (taking egg size into account if given), then scale everything else to match the rounded egg weight.
- If the batter ends up more than about 15% off the ideal amount for the tin, suggest a different egg size or tin.
- Show kitchen-friendly amounts: spoon measures rounded to ⅛, ¼ or ½ tsp, and grams rounded sensibly.
- **Sponge and loaf cakes only** in the first release.

## Air fryer rules

Set by the product owner from their own bakes:

- **Temperature:** always the recipe's **fan** oven temperature minus 20°C (160°C → 140°C, 140°C → 120°C), rounded to 5°C. If a recipe only gives a conventional temperature, it is first converted to fan by subtracting 20°C.
- **Time:** always the recipe's baking time minus 10 minutes. Where a range is given, the longest time is used.
- **Opening the drawer:** only in the final 5 minutes.
- These are suggested automatically on the check screen and can be adjusted before the card is made. The cheesecake card uses its own tested settings (200°C, 35–40 minutes).

## Remembering answers

Within a visit, the app remembers the air fryer and tin. Going back shows the earlier answers already filled in. Nothing is stored once the page is closed, in line with "no accounts and no storage".

## Requirements that aren't features

- **Accessibility:** WCAG 2.2 AA. The card is shown as real text, with the image as an extra. Large text and large tap targets for floury hands. No information shown by colour alone. Works with screen readers.
- **Platform:** a web app built for phones first, saveable to the home screen, with the screen kept on while the card is open. Also works on tablets and laptops.
- **Units:** UK and metric (grams, ml, °C), with cm and inches for tins.
- **Data:** no accounts and nothing stored on our side. Recipes are processed once and then discarded.

## Out of scope (first release)

Accounts and storage; fruit cake, bread, cookies and pastry (apart from the bonus cheesecake); scaling the cheesecake; sugar or diet swaps; affiliate links; sharing; languages other than English.

## Assumptions we can't yet prove

1. **Biggest risk:** the owner's air fryer rules (see Air fryer rules) work across air fryer brands, not just the Ninja Double Stack Pro.
2. Photo measurement with a reference object is accurate to about 1cm.
3. We can build and keep up a list of internal drawer sizes for about 20–30 popular UK models.
4. The AI can reliably pull ingredients from links (some sites are paywalled or block access) and from cookbook photos.
5. A batter tolerance of about 15% gives acceptable results.
6. The per-recipe AI cost is affordable. Who pays is still open.
7. Bakers will use a card saved as an image instead of saving recipes in the app.
8. A 15cm Basque cheesecake fits most popular drawers with enough height. This is confirmed on the owner's machine (photo of the risen bake below the drawer rim).
9. UK eggs weigh about 52g (medium), 60g (large) and 68g (very large) out of the shell, and recipes use medium eggs unless they say otherwise.
10. Batter should fill no more than about two-thirds of a tin's depth.
11. Leaving about 2cm between the top of the tin and the element is enough for sponges and loaves (3cm for the cheesecake). Based on the owner's 10cm-deep loaf tin in a Ninja Double Stack Pro drawer (W18 × D21.5 × H12.5cm).

## Open questions

- Which air fryer models go in the first list? So far: Ninja Double Stack Pro (owner-measured).

## How we test success

- **Before beta:** the app's output for the owner's three tins (15cm round, 10cm round, 10×10×15cm loaf) matches the results scaled by hand. The owner runs a recorded test bake of each tin type to set starting times.
- **Beta (working app):** 5–10 bakers, at least 3 air fryer brands, one bake each. Targets: **at least 70% come out right first time**, and **at least 70% don't open the drawer before the check point**. Collect their actual times to improve the rules.
- **After launch:** the share of people who finish and save a recipe card, and the share who come back to scale a second recipe.
