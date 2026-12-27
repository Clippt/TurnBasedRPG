import '@fontsource/roboto-condensed/latin-700.css';
import { AUTO, Game, Scale } from 'phaser';
import { RESOLUTION, WIDTH, designHeight } from './layout';
import { BattleScene } from './scenes/BattleScene';
import { BootScene } from './scenes/BootScene';
import { BurstScene } from './scenes/BurstScene';
import { HeroScene } from './scenes/HeroScene';
import { HomeScene } from './scenes/HomeScene';
import { StageSelectScene } from './scenes/StageSelectScene';
import { TeamScene } from './scenes/TeamScene';

const canvasWidth = WIDTH * RESOLUTION;
const canvasHeight = () => RESOLUTION * designHeight(window.innerWidth, window.innerHeight);

async function start(): Promise<void> {
  // Canvas text does not update when a font arrives late, so wait for it. A failed font must not block the game.
  await document.fonts.load('700 40px "Roboto Condensed"').catch(() => undefined);

  const game = new Game({
    type: AUTO,
    parent: 'game',
    backgroundColor: '#15202a',
    scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: canvasWidth, height: canvasHeight() },
    scene: [BootScene, HomeScene, StageSelectScene, HeroScene, TeamScene, BattleScene, BurstScene],
  });

  // Rotating the phone or resizing the window changes the design height, so lay the open screen out again.
  window.addEventListener('resize', () => {
    const height = canvasHeight();
    if (height === game.scale.height) return;
    game.scale.setGameSize(canvasWidth, height);
    for (const scene of game.scene.getScenes(true)) {
      if (!(scene instanceof BootScene)) scene.scene.restart();
    }
  });

  if (import.meta.env.DEV) Object.assign(window, { game });
}

void start();
