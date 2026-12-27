import { Scene } from 'phaser';
import { HERO_IDS } from '../heroes';
import { STAGES } from '../stages';

const IMAGES = [
  'bg-home',
  'bg-stage',
  'button-gold',
  'button-play',
  'button-steel',
  'home-menu',
  'icon-helmet',
  'icon-team',
  'player-plate',
  'tag-earth',
  'tag-leader',
  'tag-water',
  'team-panel',
  'element-earth',
  'element-water',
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
