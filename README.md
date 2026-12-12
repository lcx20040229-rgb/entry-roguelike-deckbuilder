# Emberledger

An original roguelike deckbuilder in plain canvas JavaScript — no libraries,
no assets, no network. You are the keeper of a furnace at the end of winter:
pick a road of branching rooms (battles, elites, events, hearth rests, a
cinder shop), read each cold thing's telegraphed intent, spend 3 Energy a
turn from a growing deck, and draft cards, relics and potions until the road
ends at THE LONG WINTER.

24 cards combine through Vulnerable, Weak, Burn, Strength, Block, draw and
energy gain; 7 enemy kinds plus the boss each telegraph a different intent
pattern (attack, guard, grow, or slip Cold Debt into your discard).

## Play

Serve `game/` with any static server and open `index.html`, or open the file
directly. Mouse: click rooms and cards (click a foe to aim). Keys: 1-9 play a
card, Space/E ends the turn, D views the deck, P drinks the potion.

`index.html?demo=cover|map|reward|boss` auto-plays real fights through the
same rules — that is how the screenshots were taken.

## Layout

- `game/src/cards.js` card catalogue · `deck.js` piles and shuffle
- `combat.js` turn rules · `enemies.js` kinds and intents
- `map-gen.js` the road of rooms · `run.js` deck, relics, rewards
- `render.js` scenes · `hud.js` top bar, cards, piles · `effects.js` juice
- `input.js` mouse/keys · `audio.js` synthesized sound · `main.js` flow
- `main.ts` hands `game/` + `screenshots/` + `dossier.json` to the grader

MIT licensed.
