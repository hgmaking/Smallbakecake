# PRD: Small Bake (working title)

Status: **Agreed** 2026-12-01 · **Updated** 2026-12-01 to reflect the first build and the owner's first test of the app.
Build details: [BUILD-PLAN.md](BUILD-PLAN.md). Bonus recipe: [recipes/basque-cheesecake.md](recipes/basque-cheesecake.md).

## Problem

Home bakers who enjoy cake are put off by recipes written for 20–23cm tins: too many leftovers, too much waste, and too many ingredients for a bake on a whim. Scaling a recipe and converting it to an air fryer by hand is fiddly and risky.

## User

A confident UK home baker who owns an air fryer and wants to experiment with flavours on a small scale, often with only one or two eggs in the house.

## Principle

> Experiment with the flavours, not the baking.

## Promise

The right amount of batter for your tin, an air fryer temperature and time, when you may first open the drawer, how to tell it's done, and space on the card to note what worked on your machine.

## Main user journey

Status key: ✅ built · ⏳ planned

1. ✅ **Air fryer.** Choose your model from the list, or enter the drawer's width, length and height in cm or inches. Height is measured from where the tin sits up to the heating element.
   ⏳ Measuring from a photo with a reference object (an A4 sheet or a face-down bank card) is planned last and may move after beta.
2. ✅ **Tin.** "Yes, I have a tin": choose round, square, or loaf/rectangle, enter its size and depth, and the app checks it fits. Or "No, suggest one that fits".
3. ✅ **If buying.** The largest standard round, square and loaf tin that fits, for example "15cm (6in) round", with search links to Amazon, John Lewis, Robert Dyas, Lakeland and ProCook. No affiliate links.
4. ✅ **Recipe.** The baker types in the recipe as it's written, on one screen:
   - an optional recipe name
   - each ingredient's name, amount and unit (g, oz, lb, kg, ml, fl oz, litres, tsp, tbsp, eggs, whole), or "no amount" for things like "icing sugar, to dust"
   - the recipe's tin: shape, size in cm or inches, and how many tins; or "Not stated", which assumes one 20cm round tin
   - the recipe's egg size
   - the oven temperature (°C fan, °C, °F or gas mark) and baking time
   - **the air fryer temperature and time, suggested automatically** from the oven settings (see Air fryer rules) and can be adjusted
   - the method, optional, one step per line
   - the baker's own tin from step 2 is named but never asked for again
5. ⏳ **AI recipe reader (later).** Reading pasted text, links and photos with AI was built, then removed so the app can be a free static webpage with no API key. It may come back if the app takes off and the AI costs have someone to pay them.
6. ✅ **Recipe card.** Shows:
   - the tin, air fryer temperature and time
   - "What size are your eggs?", which rescales as the baker picks a size
   - any warnings, **before** the ingredients
   - the scaled ingredients
   - how to bake in the air fryer, including when the drawer may first be opened
   - "It's done when…"
   - the recipe's own method, as written
   - a notes line
7. ✅ **Use the card.** The screen stays on while the card is open, where the browser allows it. The card can be saved as an image (on phones, the share sheet's "Save Image") or printed. The saved image includes the notes and leaves out the buttons.
8. ✅ **Bonus recipe.** "Small Basque cheesecake" is on the start page, under Start. See Bonus recipe.

## Scaling rules

- Scale by **tin base area**, so the cake keeps the original batter depth. Round, square and rectangular tins are supported, in cm or inches. Recipes baked in **two tins** (sandwich cakes) count both.
- If the new tin is too shallow, use less batter, so it fills **at most two-thirds** of the tin.
- **Eggs are always whole.** Use the baker's egg size if given, otherwise pick the size that fits best. Then scale everything else to match the rounded eggs.
- **15% tolerance, kept on purpose.** If whole eggs make the batter more than 15% off the ideal, the card warns before the ingredients and suggests a better egg size or tin, for example "A 16cm round tin would fit it better". This holds even where no whole number of eggs fits, such as a 3-egg 20cm recipe in a 15cm tin.
- **Kitchen-friendly amounts:**
  - grams and ml to whole numbers, or the nearest 5 from 100 up
  - teaspoons in ¼ steps (⅛ for tiny amounts), and "a pinch" below that
  - tablespoons in ½ steps
  - whole items to the nearest half
- **Sponge and loaf cakes only** in the first release.

## Air fryer rules

Set by the product owner from their own bakes:

- **Temperature:** always the recipe's **fan** oven temperature minus 20°C (160°C → 140°C, 140°C → 120°C), rounded to 5°C. If a recipe only gives a conventional temperature, it's converted to fan first by subtracting 20°C.
- **Time:** always the recipe's baking time minus 10 minutes. Where a range is given, use the longest time.
- **Opening the drawer:** only in the final 5 minutes.
- **It's done when:** it's golden, springs back when pressed lightly in the middle, and a skewer comes out clean. If not, give it 2 more minutes.
- Suggested automatically on the recipe screen, adjustable before the card is made.
- The cheesecake uses its own tested settings (200°C, 35–40 minutes).

## Fitting a tin in the air fryer

- Leave **about 1cm** around the tin. Rectangular tins are turned to fit the drawer's longer side.
- Leave **about 2cm** between the top of the tin and the element. The cheesecake needs 3cm, because it puffs up.
- **Standard tins** the app can recommend:
  - round: 10, 12, 15, 18 and 20cm, 7cm deep
  - square: 15, 18 and 20cm, 5cm deep
  - a 1lb loaf tin, about 17 × 10.5cm
- **Air fryer models listed:** Ninja Double Stack Pro, measured by the owner: drawer 18cm wide, 21.5cm front to back, 12.5cm high. Most models need measuring by hand, because manufacturers rarely publish inside dimensions.

## Typing in recipes

- **Amounts:** ounces and pounds become grams (1oz = 28.35g), and fluid ounces become ml (1 UK fl oz = 28.4ml). Cups aren't offered, because a cup of flour and a cup of sugar weigh different amounts. The baker is asked to check the packet or weigh it instead.
- **Tins:** inches become cm (1in = 2.54cm).
- **Oven:** °C without fan is 20°C hotter than fan. °F is converted to °C and rounded to 5°C. Gas marks 1–9 are 140, 150, 170, 180, 190, 200, 220, 230 and 240°C. °F and gas marks count as conventional ovens.
- An air fryer setting is only suggested from a realistic oven temperature (100–250°C fan), so typing 350 with "°C fan" still selected asks the baker to check the scale.

## Bonus recipe

- **Small Basque cheesecake**, 15cm round tin at least 7.5cm deep, 200°C for 35–40 minutes. It was written and tested by the owner in a Ninja Double Stack Pro, inspired by Ravneet Gill's recipe in The Guardian, with a credit link.
- **Ingredients:** 366g cream cheese, 169g caster sugar, 3 medium eggs, 85g soured cream, 130g double cream, 20g cornflour, a pinch of sea salt flakes. The method is in the owner's own words.
- **On the start page,** under Start. It asks for the air fryer if it isn't known yet, then checks the drawer is high enough (10.5cm: the tin plus 3cm).
- **Card actions:** the same as recipe cards: notes, keep the screen on, save as an image, print.
- **Not scaled** to other tins in the first release.

## Look and feel

- **Colours:** black and white with a hot pink accent, **#FF2E93**. Pink is only used for fills, highlights and the focus outline, never as text on white, because the contrast would be too low. Light and dark modes are included.
- **Type:** headings in **Instrument Serif**, a narrow, magazine-style serif chosen for an editorial feel similar to The Cut. Body text is in **Source Serif 4**, for reading in the kitchen.
- **Numbers in sizes and amounts use the body font,** because Instrument Serif's "1" looks like an "l".
- **Fonts are bundled with the app,** so no requests go to font services.

## Remembering answers

Within a visit, the app remembers the air fryer and tin. Going back shows earlier answers already filled in. Nothing is kept after the page closes.

## Requirements that aren't features

- **Accessibility:** WCAG 2.2 AA. So far:
  - the card is real text, and the image is an extra
  - an 18px base text size and tap targets of at least 48px
  - focus moves to each new screen's heading
  - errors say how to fix the problem, are linked to their fields, and are marked with "!" as well as colour
  - motion is reduced when the phone asks for it
  - automated accessibility checks run on every screen, in light and dark mode
- **Platform:** a web app for phones first, saveable to the home screen. Also works on tablets and laptops.
- **Units:** UK and metric (grams, ml, °C), with cm and inches for tins and drawers.
- **Data and privacy:** no accounts and no server. Everything a baker types stays in their browser.
- **Hosting:** a static webpage on GitHub Pages, free, at https://hgmaking.github.io/Smallbakecake/.

## Out of scope (first release)

- accounts and saved recipes
- fruit cake, bread, cookies and pastry (apart from the bonus cheesecake)
- scaling the cheesecake
- sugar or diet swaps
- rewriting the recipe's method for the air fryer (it's shown as written, with a note to use the air fryer settings instead of the oven)
- affiliate links
- sharing
- languages other than English

## Assumptions we can't yet prove

1. **Biggest risk:** the owner's air fryer rules work across air fryer brands, not just the Ninja Double Stack Pro.
2. Photo measurement with a reference object is accurate to about 1cm.
3. We can build and keep up a list of internal drawer sizes for popular UK models.
4. Bakers are happy to type a recipe in rather than paste a link or take a photo.
5. A 15% batter tolerance gives acceptable results.
6. Most recipes bakers bring are in grams or ounces, not cups.
7. Bakers will use a card saved as an image instead of saving recipes in the app.
8. A 15cm Basque cheesecake fits most popular drawers. Confirmed on the owner's Ninja Double Stack Pro.
9. UK eggs weigh about 52g (medium), 60g (large) and 68g (very large) out of the shell, and recipes use medium eggs unless they say otherwise.
10. Batter should fill no more than two-thirds of a tin's depth.
11. About 2cm between the tin and the element is enough for sponges and loaves. Based on the owner's 10cm-deep loaf tin in a 12.5cm-high drawer.
12. A conventional oven temperature is 20°C hotter than fan.
13. Showing the recipe's method as written, with a note, is clear enough for bakers.

## Open questions

- Which other air fryer models go in the list?
- Should the AI recipe reader come back, and who would pay for it?
- The owner's hand-scaled amounts for the three tins are still needed, to fill in the three waiting tests.

## How we test success

- **Before beta:**
  - The app's output for the owner's three tins (15cm round, 10cm round, 10×10×15cm loaf) matches the amounts scaled by hand.
  - The owner bakes a sponge and a loaf using the app's cards, to confirm the air fryer rules.
  - Real recipes are tried from a website link and from a cookbook photo.
- **Beta (working app):** 5–10 bakers, at least 3 air fryer brands, one bake each.
  - Targets: **at least 70% come out right first time**, and **at least 70% don't open the drawer before the final 5 minutes**.
  - Collect their actual times and temperatures to improve the rules.
- **After launch:** the share of people who finish and save a recipe card, and the share who come back to scale a second recipe.

## Decision log

| Date | Decision |
| --- | --- |
| 2026-12-01 | First user: a confident baker who wants smaller cakes. Success: "I experiment with the flavours, not the actual baking of the cake." |
| 2026-12-01 | Promise changed from "no need to open the drawer" to a starting point, a check point and notes, because air fryers vary. |
| 2026-12-01 | Eggs always whole, with an optional egg size. No accounts or storage; save the card as an image. |
| 2026-12-01 | UK and metric, with inches for tins. Phone-first web app. AI reads text, links and photos from the start. |
| 2026-12-01 | Fruit cake removed; sponges and loaves only. Air fryer model list included. Bonus Basque cheesecake added, in the owner's own words, with 3 medium eggs and a pinch of salt. |
| 2026-12-01 | Look and feel: black and white with hot pink, serif type with an editorial feel. |
| 2026-12-01 | Keep the 15% tolerance and warn, even when no whole number of eggs fits. |
| 2026-12-01 | Air fryer rules set by the owner: fan temperature minus 20°C, time minus 10 minutes, open only in the final 5 minutes, suggested automatically. |
| 2026-12-01 | Recipe method shown as written, not rewritten for the air fryer. |
| 2026-12-01 | Bonus cheesecake on the start page. The tin from step 2 is remembered and never asked for again. |
| 2026-12-01 | Measuring from a photo moved to last, and may come after beta. |
| 2026-12-01 | AI recipe reader removed: bakers type the recipe in, with built-in conversions for ounces, inches, °F and gas marks. The app becomes a free static webpage on GitHub Pages, with no API key or server. |
