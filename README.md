# TurnBasedRPG

A turn-based RPG for phone browsers, built with TypeScript and Phaser 4.

Working so far: the Home and Select Stage pages. Edit Team, Hero and the stages show a "coming soon" message.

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
- `src/stages.ts`: the list of stages
- `src/ui/`: buttons, text and messages
- `public/assets/`: images, with no text baked in
