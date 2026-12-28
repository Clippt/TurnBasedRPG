import type { Scene } from 'phaser';
import type { EnemyId } from '../../enemies';
import type { HeroId } from '../../heroes';
import { pageHeight } from '../page';
import { WIDTH } from '../../layout';
import { MUTED, label } from '../text';
import { ATTACK_SHEETS, BOW_SHEETS, BURST_SHEETS, HEAL_SHEETS, HERO_FRAME, enemyFrame } from './fighters';

/** Battle pictures are large, so they load when they are first needed. Phaser keeps them for the next time. */
export function loadBattleArt(scene: Scene, images: readonly string[], heroes: readonly HeroId[], enemies: Iterable<EnemyId>): void {
  const text = label(scene, WIDTH / 2, pageHeight(scene) / 2, 'Loading...', 34, { color: MUTED });
  scene.load.once('complete', () => text.destroy());
  scene.load.setPath('assets/');
  for (const key of images) scene.load.image(key, `${key}.webp`);
  for (const id of heroes) {
    const attack = ATTACK_SHEETS[id];
    if (!attack?.guard) scene.load.spritesheet(`battle-${id}`, `battle-${id}.webp`, HERO_FRAME);
    if (attack?.shot) scene.load.image(attack.shot.key, `${attack.shot.key}.webp`);
    if (attack) scene.load.spritesheet(`attack-${id}`, `attack-${id}.webp`, attack);
    const heal = HEAL_SHEETS[id];
    if (heal) {
      scene.load.spritesheet(`burst-${id}`, `burst-${id}.webp`, heal);
      for (const key of [heal.circle, heal.light, heal.halo.key, heal.water, heal.spark]) scene.load.image(key, `${key}.webp`);
    }
    const bow = BOW_SHEETS[id];
    if (bow) for (const key of [bow.circle, bow.vortex, bow.ribbon, bow.tip.key, bow.gust, bow.arrow, bow.impact, bow.boost]) scene.load.image(key, `${key}.webp`);
    const burst = BURST_SHEETS[id];
    if (!burst) continue;
    scene.load.spritesheet(`burst-${id}`, `burst-${id}.webp`, burst);
    const { circle, light, flare, impact, dust, wave, splash } = burst;
    for (const key of [circle, light, flare.key, impact, dust, wave, splash]) if (key) scene.load.image(key, `${key}.webp`);
  }
  for (const id of new Set(enemies)) scene.load.spritesheet(`battle-${id}`, `battle-${id}.webp`, enemyFrame(id));
}
