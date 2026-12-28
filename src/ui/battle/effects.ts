import { Math as PhaserMath, type Scene } from 'phaser';
import type { Hit } from '../../battle';
import type { Element } from '../../heroes';
import { NUMBER, label } from '../text';

export const DEPTH = { effects: 2000, hud: 3000, dialog: 4000 };

/**
 * Runs `step` after `delay` milliseconds of battle time. It is a tween, not a timer: the engine's timers run slow
 * when the frame rate drops, and the poses would then fall behind the movements.
 */
export function after(scene: Scene, delay: number, step: () => void): void {
  if (delay <= 0) return step();
  scene.tweens.addCounter({ from: 0, to: 1, duration: delay, onComplete: step });
}

/** A picture that grows a little and fades away. `size` is its width. */
export function flash(scene: Scene, key: string, x: number, y: number, size: number, duration = 320, mirrored = false): void {
  const image = scene.add.image(x, y, key).setDepth(DEPTH.effects).setFlipX(mirrored);
  const scale = size / image.width;
  image.setScale(scale * 0.7);
  scene.tweens.add({ targets: image, scale, duration: duration * 0.4, ease: 'Quad.out' });
  scene.tweens.add({
    targets: image,
    alpha: 0,
    delay: duration * 0.5,
    duration: duration * 0.5,
    onComplete: () => image.destroy(),
  });
}

/** Light or dust on the ground, behind the fighters standing in it. `size` is its width. */
export function ground(scene: Scene, key: string, x: number, y: number, size: number, duration: number): void {
  const image = scene.add.image(x, y, key).setDepth(1).setAlpha(0);
  const scale = size / image.width;
  image.setScale(scale * 0.6);
  scene.tweens.add({ targets: image, scale, alpha: 1, duration: 140, ease: 'Quad.out' });
  scene.tweens.add({ targets: image, alpha: 0, delay: duration - 180, duration: 180, onComplete: () => image.destroy() });
}

interface Aura {
  /** Width at the start and at the end. */
  from: number;
  to: number;
  duration: number;
  depth: number;
  /** Pixels it moves up. */
  rise?: number;
  /** Turn in radians, at the start and at the end. */
  turn?: readonly [number, number];
  origin?: readonly [number, number];
}

/** Light or water that never stands still: it grows, moves and turns the whole time it fades in and out. */
export function aura(scene: Scene, key: string, x: number, y: number, look: Aura): void {
  const { from, to, duration, depth, rise = 0, turn = [0, 0], origin = [0.5, 0.5] } = look;
  const image = scene.add.image(x, y, key).setOrigin(...origin).setDepth(depth).setAlpha(0).setRotation(turn[0]);
  image.setScale(from / image.width);
  scene.tweens.add({ targets: image, scale: to / image.width, y: y - rise, rotation: turn[1], duration, ease: 'Sine.out' });
  scene.tweens.add({ targets: image, alpha: 1, duration: duration * 0.3, ease: 'Sine.inOut' });
  scene.tweens.add({
    targets: image,
    alpha: 0,
    delay: duration * 0.5,
    duration: duration * 0.5,
    ease: 'Sine.inOut',
    onComplete: () => image.destroy(),
  });
}

/** Small lights rising around (x, bottom), one after the other for `duration` milliseconds. */
export function sparks(scene: Scene, key: string, x: number, bottom: number, count: number, duration: number): void {
  for (let i = 0; i < count; i++) {
    after(scene, (i / count) * duration, () => {
      const size = PhaserMath.Between(18, 38);
      const place = { x: x + PhaserMath.Between(-85, 85), y: bottom - PhaserMath.Between(0, 110) };
      aura(scene, key, place.x, place.y, { from: size, to: size * 0.6, duration: 900, depth: DEPTH.effects, rise: PhaserMath.Between(90, 170) });
    });
  }
}

/** Water rolling left from (x, bottom) over the enemies. The picture faces right, so it is mirrored. */
export function wave(scene: Scene, key: string, x: number, bottom: number): void {
  const image = scene.add.image(x + 60, bottom, key).setOrigin(0.5, 1).setFlipX(true).setDepth(DEPTH.effects - 1).setAlpha(0);
  const scale = 460 / image.width;
  image.setScale(scale * 0.7);
  scene.tweens.add({ targets: image, alpha: 1, duration: 90 });
  scene.tweens.add({ targets: image, x: x - 230, scale, duration: 520, ease: 'Sine.out' });
  scene.tweens.add({ targets: image, alpha: 0, delay: 360, duration: 200, onComplete: () => image.destroy() });
}

/** The attacker's element at the target. The wind picture blows right, at the heroes, so it is mirrored for a hero's attack. */
export function elementFlash(scene: Scene, element: Element, x: number, y: number, size: number, byHero = false): void {
  flash(scene, `fx-${element.toLowerCase()}`, x, y, size, 480, byHero && element === 'Wind');
}

/** A number or word that floats up. */
export function floatText(scene: Scene, x: number, y: number, text: string, size: number, color: string): void {
  const words = label(scene, x, y, text, size, { color, stroke: '#2a1206', strokeThickness: 8 }).setDepth(DEPTH.effects + 2);
  scene.tweens.add({
    targets: words,
    y: y - 70,
    alpha: { from: 1, to: 0 },
    duration: 800,
    ease: 'Quad.in',
    onComplete: () => words.destroy(),
  });
}

/** Everything that shows how hard an enemy was hit. */
export function showHit(scene: Scene, x: number, y: number, hit: Hit): void {
  const strong = hit.spark || hit.critical;
  flash(scene, 'fx-hit', x + PhaserMath.Between(-24, 24), y + PhaserMath.Between(-30, 30), hit.spark ? 230 : 120);
  floatText(scene, x + PhaserMath.Between(-50, 50), y - 60, NUMBER.format(hit.damage), strong ? 58 : 44, strong ? '#ffd34d' : '#fff6d6');
  if (hit.spark) flash(scene, 'fx-spark', x + 10, y - 150, 230, 600);
  else if (hit.critical) flash(scene, 'fx-critical', x + 10, y - 150, 230, 600);
}
