import type { GameObjects, Scene } from 'phaser';
import { label } from './text';

const current = new WeakMap<Scene, GameObjects.Text>();

/** Short message near the bottom of the screen. A new one replaces the last. */
export function toast(scene: Scene, message: string): void {
  current.get(scene)?.destroy();
  const { width, height } = scene.scale;
  const text = label(scene, width / 2, height - 110, message, 34, {
    backgroundColor: '#0e1820e6',
    padding: { x: 32, y: 20 },
  });
  current.set(scene, text);
  scene.tweens.add({
    targets: text,
    alpha: 0,
    delay: 1400,
    duration: 300,
    onComplete: () => text.destroy(),
  });
}
