# Noor — Finding your light in a new city

An interactive workbook for building a home in a new city.
*For brave, smart, intellectual, creative, neurospicy beings of ceaseless beauty.*

A sunlit living room where every object opens a page:

| Click… | Opens |
| --- | --- |
| The lamp | Crafts, hobbies & shows |
| The bird of paradise / pothos | Parks & the outdoors |
| The painting | Museums & galleries |
| The coffee | Cafés |
| The bookshelf | Bookstores |
| The katsu | Restaurants |
| The anchor pillow | Anchors |
| The *Quests* book | Quests |
| The sketchbook & paints | What do I do? |
| The closet | Dopamine dressing |
| The window | Building a home |
| *Survival mode* button | Survival mode |

Everything you write and every photo is saved **in your own browser only** (localStorage + IndexedDB).
The footer has *Save a backup file* / *Restore* to move between devices.

## Edit the words
All copy (categories, prompts, quests, anchors…) lives in `src/data.js`.

## Run locally
```
npm install
npm run dev
```

## Deploy
Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`
(Settings → Pages → Source: **GitHub Actions**).

Interactive bits from [React Bits](https://reactbits.dev): LightRays, BlurText, ShinyText, SpotlightCard, ClickSpark, Magnet.
