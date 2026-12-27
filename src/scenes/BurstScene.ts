import { Scene } from 'phaser';
import { Battle } from '../battle';
import { HEROES } from '../heroes';
import { WIDTH, burstLayout } from '../layout';
import { STAGES } from '../stages';
import { arena } from '../ui/arena';
import { loadBattleArt } from '../ui/battle/art';
import { elementFlash, flash } from '../ui/battle/effects';
import { ENEMY_PLACES, EnemyView, HeroView, LONE_ENEMY, attackPlace, wait } from '../ui/battle/fighters';
import { button } from '../ui/button';
import { header } from '../ui/header';
import { openPage } from '../ui/page';
import { MUTED, label } from '../ui/text';
import type { HeroSceneData } from './HeroScene';

/** Shows a hero's Burst against training enemies. Nothing is won or lost here. */
export class BurstScene extends Scene {
  /** The Hero page to go back to; its hero is the one shown. */
  private from: HeroSceneData = { id: 'dorran' };
  private hero!: HeroView;
  private enemies: EnemyView[] = [];
  private playing = false;

  constructor() {
    super('Burst');
  }

  init(data: HeroSceneData): void {
    this.from = data;
    this.playing = false;
  }

  preload(): void {
    openPage(this);
    const element = HEROES[this.from.id].element.toLowerCase();
    loadBattleArt(this, ['fx-ring', 'fx-hit', `fx-${element}`], [this.from.id], ['stone-knight']);
  }

  create(): void {
    const height = openPage(this);
    const layout = burstLayout(height);
    const { id } = this.from;
    const { name, burst, burstEffect } = HEROES[id];
    arena(this, height, layout.groundY - 40);

    const wave = burstEffect.targets === 'all' ? (['stone-knight', 'stone-knight'] as const) : (['stone-knight'] as const);
    const training = new Battle({ ...STAGES[0]!, waves: [wave] }, [id]);
    this.hero = new HeroView(this, training.heroes[0]!, 520, layout.groundY);
    this.enemies = training.enemies.map((fighter, i) => {
      const { x, up } = training.enemies.length === 1 ? LONE_ENEMY : (ENEMY_PLACES[i] ?? LONE_ENEMY);
      return new EnemyView(this, fighter, x, layout.groundY - up, false);
    });

    header(this, layout.back, `${name.toUpperCase()}'S BURST`, () => this.scene.start('Hero', this.from));
    label(this, WIDTH / 2, layout.textY, burst, 28, { color: MUTED, align: 'center', wordWrap: { width: 480 } });
    button(this, layout.again, 'Play Again', 'gold', () => void this.play());

    this.events.once('shutdown', () => this.time.removeAllEvents());
    this.time.delayedCall(350, () => void this.play());
  }

  private async play(): Promise<void> {
    const front = this.enemies[0];
    if (this.playing || !front) return;
    this.playing = true;
    const { element, burstEffect } = HEROES[this.from.id];
    await this.hero.burst(attackPlace(front, 0), () => {
      for (const enemy of this.enemies) {
        elementFlash(this, element, enemy.x, enemy.middleY + 20, 300);
        flash(this, 'fx-hit', enemy.x, enemy.middleY, 120);
        enemy.hurt();
      }
      this.cameras.main.shake(120, 0.006);
    }, burstEffect.shieldTurns ? () => this.hero.defenseUp(front.x + 150) : undefined);
    await wait(this, 250);
    this.playing = false;
  }
}
