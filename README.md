# TurnBasedRPG

A turn-based RPG for phone browsers, built with TypeScript and Phaser 4.

Working so far: the Home, Stage Select, Hero (with a Burst preview), Edit Team and Battle pages, with three heroes and three stages. Won stages are saved in the browser and marked CLEAR, and each one opens the next. A battle uses energy, which comes back over time. Rewards and levels come next.

## Run it

Needs Node.js 22.12 or newer.

```sh
npm install
npm run dev      # local server; the Network address opens on a phone on the same Wi-Fi
npm test         # layout and stage tests
npm run build    # type check, then a build in dist/
```

## Where things are

- `src/scenes/`: one file per page
- `src/layout.ts`: positions and sizes for every phone shape
- `src/heroes.ts`: hero data (first-draft stats)
- `src/battle.ts`: battle rules (turns, damage, elements, guard, Burst, spark), without any drawing
- `src/enemies.ts`: enemy data (first-draft stats)
- `src/energy.ts`: energy, what a battle takes and how it recovers
- `src/progress.ts`: which stages have been won, saved in the browser
- `src/team.ts`: team rules, team power and saving
- `src/idle.ts`: how heroes move while standing
- `src/stages.ts`: the list of stages
- `src/sample.ts`: sample player values from the design (level, energy, coins, gems), until real ones exist
- `src/ui/`: buttons, text and messages; `src/ui/battle/` has the fighters, panels and effects
- `public/assets/`: images, with no text baked in except the ACTIVE and LEADER tags and a few battle labels
