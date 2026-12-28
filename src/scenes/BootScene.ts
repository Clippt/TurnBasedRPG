import { Scene } from 'phaser';
import { HERO_IDS } from '../heroes';
import { STAGES } from '../stages';

const IMAGES = [
  'bg-home',
  'bg-stage',
  'button-gold',
  'button-play',
  'button-steel',
  'icon-helmet',
  'icon-team',
  'player-plate',
  'tag-earth',
  'tag-leader',
  'tag-water',
  'tag-wind',
  'team-panel',
  'element-earth',
  'element-water',
  'element-wind',
  'filter-all',
  'filter-fire',
  'filter-water',
  'filter-wind',
  'filter-earth',
  'icon-burst',
  'panel-status',
  'magic-circle',
  'tag-active',
  'tall-empty',
  'button-back-gold',
  'panel-list',
  'chapter-map',
  'button-back',
  'button-challenge',
  'button-dark',
  'badge-clear',
  'boss-skull',
  'chip',
  'icon-energy',
  'icon-coin',
  'icon-gem',
  'team-slot',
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
    for (const id of HERO_IDS) {
      for (const key of [id, `card-${id}`, `portrait-${id}`, `tall-${id}`]) this.load.image(key, `${key}.webp`);
    }
    for (const { card } of STAGES) this.load.image(card, `${card}.webp`);
  }

  create(): void {
    this.scene.start('Home');
  }
}
