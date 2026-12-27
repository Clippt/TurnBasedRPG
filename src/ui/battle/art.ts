import type { Scene } from 'phaser';
import type { EnemyId } from '../../enemies';
import type { HeroId } from '../../heroes';
import { pageHeight } from '../page';
import { WIDTH } from '../../layout';
import { MUTED, label } from '../text';
import { BURST_FRAME, HERO_FRAME, enemyFrame } from './fighters';

/** Light and dust for a hero with their own Burst sheet. */
const BURST_IMAGES = ['burst-star', 'burst-circle', 'burst-light', 'burst-dome', 'burst-dust', 'burst-flare'];

/** Battle pictures are large, so they load when they are first needed. Phaser keeps them for the next time. */
export function loadBattleArt(scene: Scene, images: readonly string[], heroes: readonly HeroId[], enemies: Iterable<EnemyId>): void {
  const text = label(scene, WIDTH / 2, pageHeight(scene) / 2, 'Loading...', 34, { color: MUTED });
  scene.load.once('complete', () => text.destroy());
  scene.load.setPath('assets/');
  for (const key of images) scene.load.image(key, `${key}.webp`);
  for (const id of heroes) {
    scene.load.spritesheet(`battle-${id}`, `battle-${id}.webp`, HERO_FRAME);
    const frame = BURST_FRAME[id];
    if (!frame) continue;
    scene.load.spritesheet(`burst-${id}`, `burst-${id}.webp`, frame);
    for (const key of BURST_IMAGES) scene.load.image(key, `${key}.webp`);
  }
  for (const id of new Set(enemies)) scene.load.spritesheet(`battle-${id}`, `battle-${id}.webp`, enemyFrame(id));
}
