import { Scene } from 'phaser';
import { STAGES } from '../stages';

const IMAGES = [
  'bg-home',
  'bg-stage',
  'button-gold',
  'button-glass',
  'name-plate',
  'element-earth',
  'dorran',
  'panel-earth',
  'panel-earth-small',
  'chapter-map',
  'button-back',
  'button-challenge',
  'button-dark',
  'button-replay',
  'badge-clear',
  'star',
  'boss-skull',
  'chip',
  'icon-energy',
  'icon-coin',
  'icon-gem',
  'icon-player',
  'team-slot',
  'portrait-dorran',
];

/** Loads the assets, then opens Home. */
export class BootScene extends Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.setPath('assets/');
    for (const key of IMAGES) {
      this.load.image(key, `${key}.webp`);
    }
    for (const { card } of STAGES) this.load.image(card, `${card}.webp`);
  }

  create(): void {
    this.scene.start('Home');
  }
}
