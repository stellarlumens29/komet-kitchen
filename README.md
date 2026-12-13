# komet-kitchen

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/stellarlumens29/komet-kitchen/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/stellarlumens29/komet-kitchen/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

KOMET KITCHEN is a roguelike deckbuilder food-truck odyssey: serve hungry
planets with a deck of dishes, chain spicy / sweet / fresh / hearty cards
into taste combos, read every customer intent, and cross a branching star
route of markets, rests, wonders and elite customers to face the Critic
Supreme. 36 dish cards, 8 planet customers, 2 elites, 8 relics, seeded runs.

## Run it

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

- Click a card, then a customer to serve it (keys 1-9 also play cards)
- Space ends the turn · D views your deck
- Alternating flavour tags builds a taste combo; combo cards pay out bonus
  damage, block and draws
- Statuses: Sizzling (damage over time), Seasoned (+50% damage taken),
  Chilled (weaker attacks), Bland curses clogging your deck

All art is canvas shapes and all sound is synthesized. No network requests,
no assets, no build step. Hand in with `MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
