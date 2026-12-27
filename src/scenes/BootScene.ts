import { Scene } from 'phaser';
import { STAGES } from '../stages';

const IMAGES = [
  'bg-home',
  'bg-stage',
  'button-gold',
  'button-glass',
  'name-plate',
  'element-earth',
  'chapter-map',
  'button-back',
  'button-challenge',
  'button-proceed',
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
    this.load.spritesheet('dorran-idle', 'dorran-idle.png', { frameWidth: 68, frameHeight: 105 });
  }

  create(): void {
    this.anims.create({
      key: 'dorran-idle',
      frames: this.anims.generateFrameNumbers('dorran-idle'),
      frameRate: 8,
      repeat: -1,
    });
    this.scene.start('Home');
  }
}
