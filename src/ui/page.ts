import type { Scene } from 'phaser';
import { RESOLUTION } from '../layout';

/** Lets a scene draw in design units on the larger canvas. Returns the design height. */
export function openPage(scene: Scene): number {
  scene.cameras.main.setOrigin(0).setZoom(RESOLUTION);
  return pageHeight(scene);
}

export function pageHeight(scene: Scene): number {
  return scene.scale.height / RESOLUTION;
}
