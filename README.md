# CREASE & CINDER — The Origami War

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/androyesfernandez/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/androyesfernandez/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

**Fold 40 cards · Ride the Ink Tide · Flip every card over · Burn 3 paper kingdoms · 12 Seals, 18 foes, 1 run**

A complete roguelike deckbuilder in a bone-white paper diorama on deep indigo: you are a
paper crane with a vermilion scarf, climbing the River Chart through the Reed Delta, the
Vermilion Port and the Ink Deep to fold the Drowned Cartographer flat.

## The two signature systems

- **🌊 THE INK TIDE** — ink floods the battlefield 0–9 and *rewrites every card's cost live*.
  Every card is printed **WET** (droplet) or **DRY** (sun). In a **Flood** (Ink 6–9) WET cards
  cost 1 less and hit +3 harder while DRY cards are taxed +1; in a **Dry Season** (Ink 0–2)
  the reverse. Ink rises +1 per card played and +2 per enemy folded, drains −3 each turn —
  so *sequencing is strategy*: play cheap DRY cards early to raise the tide, then unleash
  discounted WET finishers in the Flood. Cost badges recolor green ▼ / red ▲ with the printed
  cost struck through.
- **⇄ FOLD** — every one of the 40 cards has a folded reverse side with its own cost and
  effect (Crane Dive ⇄ Crane Shelter). Press `F` or right-click to flip a hand card, free,
  once per card per turn. The dog-ear corner on every card is the tell.

## What's inside

- **40 cards** — attacks / skills / powers, 3 rarities, WET/DRY tags, upgrades (+), fold sides
- **18 origami foes** — 12 regulars, 3 elites, 3 bosses, all with telegraphed intents
  (⚔ attack · 🛡 Crease · ⬆ buff · ⬇ debuff · 🌊 ink · ✚ heal, always with numbers)
- **3 acts / biomes** — Reed Delta → Vermilion Port → The Ink Deep, palette and roster shift
- **The River Chart** — branching 15-floor room map per act: fight / elite / Torn Letter
  event / Stationer's Stall shop / Ironing Board rest, boss crowned under a torii gate
- **12 Seals** (relics as red hanko stamps, every trigger implemented) + **5 Ink Pots**
- **Statuses** — Crease (block), Torn (vulnerable), Weak, Ink-Rot (poison), Burn, Strength,
  Dexterity, Thorns, Regen, all as labeled pips with stack counts
- Card rewards (pick 1 of 3 or skip), shop with card removal, rest heal-vs-upgrade,
  4 authored events, seeded RNG + daily seed, Ascension 0–5 ("Thicker Paper"), run timer,
  score, victory/defeat summary with final deck list
- Canvas-drawn everything (flat polygons + crease lines), synthesized WebAudio
  (paper rustle, ink splash, stamp thump), zero network requests, fully offline

## How to play

Open `game/index.html` in desktop Chrome (or `node serve.ts` then visit localhost).
Click a card, click an enemy. Keys: `1–7` select/play · `F` fold · `E` end turn ·
`M` map peek · `D` deck view · `Esc` cancel. Right-click a card to fold it.
Deterministic staging: `?shot=cover|map|elite|end`, self-test: `?test=1`, seed: `?seed=KAMI-4821`.

## Source map

`game/src/` — `cards.js` (40 defs + fold sides) · `enemies.js` (18 foes, intent AI) ·
`ink-tide.js` (cost resolver) · `fold.js` · `combat.js` (turn engine, statuses) ·
`river-chart.js` (map gen) · `rewards.js` (draft/shop/rest/events) · `seals.js` ·
`render-paper.js` (paper-cut scenes) · `render-enemies.js` (origami painters) ·
`render-cards.js` (card faces, tide badges) · `hud.js` · `screens.js` · `shots.js`
(staging + self-test) · `audio.js` · `rng.js` · `state.js` · `main.js` (router + input).
Root `main.ts` (Node 22) copies `game/` + `screenshots/` to the output and writes the dossier.

MIT licensed. All names, art and sounds are original.
