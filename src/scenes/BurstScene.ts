import { Scene } from 'phaser';
import { Battle } from '../battle';
import { HEROES, type HeroId } from '../heroes';
import { WIDTH, burstLayout } from '../layout';
import { STAGES } from '../stages';
import { arena } from '../ui/arena';
import { loadBattleArt } from '../ui/battle/art';
import { flash } from '../ui/battle/effects';
import { ENEMY_PLACES, EnemyView, HeroView, LONE_ENEMY, attackPlace, burstHit, wait } from '../ui/battle/fighters';
import { button } from '../ui/button';
import { header } from '../ui/header';
import { openPage } from '../ui/page';
import { MUTED, label } from '../ui/text';
import type { HeroSceneData } from './HeroScene';

/** Shows a hero's Burst against training enemies, or on a teammate when it heals. Nothing is won or lost here. */
export class BurstScene extends Scene {
  /** The Hero page to go back to; its hero is the one shown. */
  private from: HeroSceneData = { id: 'dorran' };
  private hero!: HeroView;
  private training!: Battle;
  private team: HeroView[] = [];
  private enemies: EnemyView[] = [];
  private playing = false;

  constructor() {
    super('Burst');
  }

  init(data: HeroSceneData): void {
    this.from = data;
    this.playing = false;
  }

  private get heals(): boolean {
    return HEROES[this.from.id].burstEffect.targets === 'team';
  }

  private members(): HeroId[] {
    return this.heals ? [this.from.id, 'dorran'] : [this.from.id];
  }

  preload(): void {
    openPage(this);
    const element = HEROES[this.from.id].element.toLowerCase();
    loadBattleArt(this, ['fx-ring', 'fx-hit', `fx-${element}`], this.members(), this.heals ? [] : ['stone-knight']);
  }

  create(): void {
    const height = openPage(this);
    const layout = burstLayout(height);
    const { id } = this.from;
    const { name, burst, burstEffect } = HEROES[id];
    arena(this, height, layout.groundY - 40);

    const wave = burstEffect.targets === 'all' ? (['stone-knight', 'stone-knight'] as const) : (['stone-knight'] as const);
    const training = new Battle({ ...STAGES[0]!, waves: [this.heals ? [] : wave] }, this.members());
    this.training = training;
    this.team = training.heroes.map((fighter, i) => new HeroView(this, fighter, 520 - i * 270, layout.groundY - i * 40));
    this.hero = this.team[0]!;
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
    if (this.playing) return;
    this.playing = true;
    await (this.heals ? this.playHeal() : this.playHit());
    await wait(this, 250);
    this.playing = false;
  }

  /** Everyone starts hurt, so there is something to heal. */
  private async playHeal(): Promise<void> {
    for (const { fighter } of this.team) fighter.hp = fighter.maxHp / 2;
    await this.hero.heal(() => {
      this.training.heal(this.hero.fighter).forEach(({ amount }, i) => this.team[i]?.healed(this.from.id, amount));
    });
  }

  private async playHit(): Promise<void> {
    const front = this.enemies[0];
    if (!front) return;
    const { id } = this.from;
    const { burstEffect } = HEROES[id];
    const aims = this.enemies.map(({ x, middleY }) => ({ x, y: middleY }));
    const { shieldTurns, attackTurns } = burstEffect;
    const onTeam = shieldTurns ? () => this.hero.defenseUp(front.x + 150) : attackTurns ? () => this.hero.attackUp(id) : undefined;
    await this.hero.burst({ ...attackPlace(front, 0), aims }, (i) => {
      for (const enemy of this.enemies) {
        burstHit(this, id, enemy, i);
        flash(this, 'fx-hit', enemy.x, enemy.middleY, 120);
        enemy.hurt();
      }
      this.cameras.main.shake(120, 0.006);
    }, onTeam);
  }
}
