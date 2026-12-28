import { Input, Scene, type GameObjects } from 'phaser';
import { Battle, FULL_BURST, autoAction, type Action, type EnemyFighter, type HeroFighter } from '../battle';
import { ENEMIES } from '../enemies';
import { loadEnergy, spendEnergy } from '../energy';
import { HEROES } from '../heroes';
import { MIN_HEIGHT, WIDTH, battleLayout, type BattleLayout } from '../layout';
import { markCleared } from '../progress';
import { STAGES } from '../stages';
import { loadTeam } from '../team';
import { arena } from '../ui/arena';
import { loadBattleArt } from '../ui/battle/art';
import { DEPTH, elementFlash, floatText, showHit } from '../ui/battle/effects';
import { ENEMY_PLACES, EnemyView, HeroView, LONE_ENEMY, attackPlace, burstHit, hitTimes, wait } from '../ui/battle/fighters';
import { HeroPanel, emptyPanel } from '../ui/battle/heroPanel';
import { BossPanel, hudButton } from '../ui/battle/hud';
import { dialog, type Choice } from '../ui/dialog';
import { openPage } from '../ui/page';
import { GOLD, MUTED, label } from '../ui/text';

export interface BattleSceneData {
  stageId: number;
  /** A battle in progress, so that turning the phone does not start it again. */
  battle?: Battle;
}

/** Places on the field, measured from the ground line. The first hero stands in front. */
const HERO_PLACES = [
  { x: 490, up: 0 },
  { x: 600, up: 150 },
  { x: 420, up: 220 },
  { x: 550, up: 330 },
];

/** A drag of this many canvas pixels on a hero panel counts as a swipe. */
const SWIPE = 80;
/** Pause between two heroes when Auto plays. It is off the beat, so Auto rarely sparks. */
const AUTO_GAP = 330;

const IMAGES = [
  'boss-panel', 'pill-wave', 'pill-dark', 'button-auto', 'button-menu', 'button-pause', 'burst-ready', 'reticle',
  'battle-fire', 'battle-water', 'battle-wind', 'battle-earth', 'element-fire', 'element-wind',
  'fx-fire', 'fx-water', 'fx-wind', 'fx-earth', 'fx-spark', 'fx-critical', 'fx-shield', 'fx-hit', 'fx-ring',
];

export class BattleScene extends Scene {
  private stageId = 1;
  private battle!: Battle;
  private layout!: BattleLayout;
  private heroes: HeroView[] = [];
  private enemies: EnemyView[] = [];
  private panels: HeroPanel[] = [];
  private bossPanel: BossPanel | undefined;
  private waveText!: GameObjects.Text;
  private hint!: GameObjects.Text;
  private reticle!: GameObjects.Image;
  private target: EnemyFighter | undefined;
  /** Battle time in milliseconds. It stops in the menu and runs double at 2x. */
  private clock = 0;
  /** Attacks still being played. */
  private playing = 0;
  private heroTurn = false;
  private paused = false;
  private auto = false;
  private speed = 1;

  constructor() {
    super('Battle');
  }

  init({ stageId, battle }: BattleSceneData): void {
    this.stageId = stageId;
    const stage = STAGES.find(({ id }) => id === stageId) ?? STAGES[0]!;
    this.battle = battle ?? new Battle(stage, loadTeam());
    this.scene.settings.data = { stageId, battle: this.battle } satisfies BattleSceneData;
    this.heroes = [];
    this.enemies = [];
    this.panels = [];
    this.bossPanel = undefined;
    this.target = undefined;
    this.clock = 0;
    this.playing = 0;
    this.heroTurn = false;
    this.paused = false;
    this.auto = this.registry.get('battle.auto') === true;
    this.speed = this.registry.get('battle.speed') === 2 ? 2 : 1;
  }

  preload(): void {
    openPage(this);
    loadBattleArt(this, IMAGES, this.battle.heroes.map(({ id }) => id), this.battle.stage.waves.flat());
  }

  create(): void {
    const height = openPage(this);
    const layout = battleLayout(height);
    this.layout = layout;
    arena(this, height, layout.groundY - 40);

    this.heroes = this.battle.heroes.map((fighter, i) => {
      const place = HERO_PLACES[i] ?? HERO_PLACES[0]!;
      return new HeroView(this, fighter, place.x, layout.groundY - place.up * this.depthScale(height));
    });
    this.reticle = this.add.image(0, 0, 'reticle').setDisplaySize(100, 100).setDepth(DEPTH.effects - 2).setVisible(false);
    this.addHud();
    this.addPanels();
    this.addEnemies();

    this.setSpeed(this.speed);
    this.setPaused(false); // the clock stays paused after leaving from the menu
    this.events.once('shutdown', () => this.time.removeAllEvents());
    this.settle();
  }

  override update(_: number, delta: number): void {
    if (!this.paused) this.clock += delta * this.speed;
  }

  /** Taller phones have room to spread the back row a little. */
  private depthScale(height: number): number {
    return 1 + (height - MIN_HEIGHT) / 1000;
  }

  // ---- Page parts ----

  private addHud(): void {
    const { hudY } = this.layout;
    const wave = this.add.image(98, hudY, 'pill-wave').setDepth(DEPTH.hud);
    wave.setScale(180 / wave.width);
    this.waveText = label(this, 98, hudY, '', 26).setDepth(DEPTH.hud);

    const speed = hudButton(this, { x: 262, y: hudY, width: 136, height: 88 }, 'pill-dark', () => {
      this.setSpeed(this.speed === 1 ? 2 : 1);
      speed.setText(`SPEED ${this.speed}x`);
    }, `SPEED ${this.speed}x`);

    const on = this.add.image(398, hudY, 'button-auto').setDepth(DEPTH.hud + 1);
    on.setScale(124 / on.width).setVisible(this.auto);
    hudButton(this, { x: 398, y: hudY, width: 120, height: 88 }, 'pill-dark', () => {
      this.auto = !this.auto;
      this.registry.set('battle.auto', this.auto);
      on.setVisible(this.auto);
      if (this.auto) void this.playAuto();
    }, 'AUTO');

    hudButton(this, { x: 540, y: hudY, width: 146, height: 88 }, 'button-menu', () => this.openMenu());
    hudButton(this, { x: 662, y: hudY, width: 74, height: 88 }, 'button-pause', () => this.openMenu());
    this.hint = label(this, WIDTH / 2, this.layout.hintY, '', 22, { color: MUTED }).setDepth(DEPTH.hud);
  }

  private addPanels(): void {
    this.input.addPointer(3); // several heroes can be pressed at once
    const pressed = new Map<number, { hero: HeroFighter; y: number }>();
    this.layout.panels.forEach((area, i) => {
      const hero = this.battle.heroes[i];
      if (!hero) return emptyPanel(this, area);
      this.panels.push(new HeroPanel(this, area, hero));
      this.add
        .zone(area.x, area.y, area.width, area.height)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', (pointer: Input.Pointer) => pressed.set(pointer.id, { hero, y: pointer.y }));
    });

    // A tap acts when the finger lifts, a swipe as soon as it is long enough.
    this.input.on('pointermove', (pointer: Input.Pointer) => {
      const press = pressed.get(pointer.id);
      if (!press || Math.abs(pointer.y - press.y) < SWIPE) return;
      pressed.delete(pointer.id);
      this.order(press.hero, pointer.y < press.y ? 'burst' : 'guard');
    });
    this.input.on('pointerup', (pointer: Input.Pointer) => {
      const press = pressed.get(pointer.id);
      pressed.delete(pointer.id);
      if (press) this.order(press.hero, 'attack');
    });
    this.input.on('pointerupoutside', (pointer: Input.Pointer) => pressed.delete(pointer.id));
  }

  private addEnemies(): void {
    const { battle, layout } = this;
    for (const view of this.enemies) view.destroy();
    this.bossPanel?.destroy();
    this.bossPanel = undefined;
    this.target = undefined;
    this.enemies = battle.enemies.map((fighter, i) => {
      const { x, up } = battle.enemies.length === 1 ? LONE_ENEMY : (ENEMY_PLACES[i] ?? LONE_ENEMY);
      const view = new EnemyView(this, fighter, x, layout.groundY - up);
      if (fighter.hp <= 0) view.fall();
      if ('boss' in ENEMIES[fighter.id]) this.bossPanel = new BossPanel(this, layout.boss, fighter);
      this.add
        .zone(x, view.middleY, 190, view.height)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          if (fighter.hp <= 0 || !battle.enemies.includes(fighter)) return;
          this.target = fighter;
          this.showTarget();
        });
      return view;
    });
    this.waveText.setText(`Wave ${battle.wave + 1}/${battle.stage.waves.length}`);
    this.showTarget();
  }

  /** Marks the chosen enemy. Not needed when only one is left. */
  private showTarget(): void {
    const view = this.enemies.find(({ fighter }) => fighter === this.currentTarget());
    this.reticle.setVisible(view !== undefined && this.battle.livingEnemies.length > 1);
    if (view) this.reticle.setPosition(view.x, view.middleY);
  }

  private currentTarget(): EnemyFighter | undefined {
    const living = this.battle.livingEnemies;
    return living.find((enemy) => enemy === this.target) ?? living[0];
  }

  // ---- Turns ----

  /** Decides what comes next once nothing is moving. */
  private settle(): void {
    const { battle } = this;
    if (this.playing > 0) return;
    if (battle.outcome) return this.finish(battle.outcome);
    if (battle.waveCleared) void this.nextWave();
    else if (battle.heroesDone) void this.enemyTurn();
    else if (!this.heroTurn) this.startHeroTurn();
  }

  private startHeroTurn(): void {
    this.heroTurn = true;
    for (const view of this.heroes) view.rest();
    this.refresh();
    const warned = this.battle.livingEnemies.some(({ preparing }) => preparing);
    this.hint.setText(warned ? 'Big attack coming! Swipe down to guard' : 'Tap: Attack  •  Swipe up: Burst  •  Swipe down: Guard');
    this.hint.setColor(warned ? '#ff8a70' : MUTED);
    if (warned) floatText(this, WIDTH / 2, this.layout.groundY - 330, 'BIG ATTACK NEXT!', 44, '#ff8a70');
    if (this.auto) void this.playAuto();
  }

  private async playAuto(): Promise<void> {
    for (const hero of this.battle.heroes) {
      if (!this.auto || !this.heroTurn) return;
      if (!this.battle.canAct(hero, 'attack')) continue;
      this.order(hero, autoAction(this.battle, hero));
      await wait(this, AUTO_GAP);
    }
  }

  /** The player, or Auto, tells a hero what to do. */
  private order(hero: HeroFighter, action: Action): void {
    if (!this.heroTurn || this.paused) return;
    const view = this.heroes.find(({ fighter }) => fighter === hero);
    if (!view) return;
    if (action === 'burst' && hero.gauge < FULL_BURST && this.battle.canAct(hero, 'attack')) {
      floatText(this, view.x, view.middleY - 90, 'Burst is not full', 26, '#ffffff');
      return;
    }
    if (!this.battle.act(hero, action)) return;
    this.refresh();
    if (action === 'guard') {
      view.guard();
      floatText(this, view.x, view.middleY - 90, 'GUARD', 34, GOLD);
      void this.play(wait(this, 350));
    } else if (action === 'burst' && HEROES[hero.id].burstEffect.targets === 'team') void this.play(this.heroHeal(view));
    else void this.play(this.heroAttack(view, action));
  }

  /** Plays something and moves the battle on when it was the last thing moving. */
  private async play(motion: Promise<void>): Promise<void> {
    this.playing += 1;
    await motion;
    this.playing -= 1;
    this.settle();
  }

  private async heroHeal(view: HeroView): Promise<void> {
    await view.heal(() => {
      for (const { hero, amount } of this.battle.heal(view.fighter)) {
        this.heroes.find(({ fighter }) => fighter === hero)?.healed(view.fighter.id, amount);
      }
      this.refresh();
    });
  }

  private async heroAttack(view: HeroView, action: 'attack' | 'burst'): Promise<void> {
    const { battle } = this;
    const { id, element } = view.fighter;
    const all = action === 'burst' && HEROES[id].burstEffect.targets === 'all';
    const front = this.currentTarget();
    const targets = this.enemies.filter(({ fighter }) => (all ? fighter.hp > 0 : fighter === front));
    const first = targets[0];
    if (!first) return;

    const start = this.clock;
    const times = hitTimes(id, action);
    const showShield = () => {
      for (const hero of this.heroes) {
        if (hero.fighter.hp <= 0) continue;
        if (hero !== view) hero.shield();
        hero.defenseUp(hero === view ? first.x + 150 : hero.x);
      }
    };
    const showBoost = () => {
      for (const hero of this.heroes) if (hero.fighter.hp > 0) hero.attackUp(id);
    };
    const { shieldTurns, attackTurns } = HEROES[id].burstEffect;
    // Sparks compare the planned times, so a slow phone does not change them.
    const place = { ...attackPlace(first, this.heroes.indexOf(view)), aims: targets.map(({ x, middleY }) => ({ x, y: middleY })) };
    const onHit = (i: number) => {
      for (const target of targets) {
        const hit = battle.hit(view.fighter, target.fighter, action, start + (times[i] ?? 0));
        if (!hit) continue;
        if (action === 'burst') burstHit(this, id, target, i);
        else if (i === 0) elementFlash(this, element, target.x, target.middleY + 20, 190, true);
        showHit(this, target.x, target.middleY, hit);
        if (hit.defeated) target.fall();
        else target.hurt();
        target.refresh();
      }
      if (action === 'burst') this.cameras.main.shake(120, 0.006);
      this.bossPanel?.refresh();
      this.refresh();
      this.showTarget();
    };
    if (action === 'burst') await view.burst(place, onHit, shieldTurns ? showShield : attackTurns ? showBoost : undefined);
    else await view.attack(action, place, onHit);
  }

  private async enemyTurn(): Promise<void> {
    const { battle } = this;
    this.heroTurn = false;
    this.playing += 1;
    this.hint.setText('Enemy turn').setColor(MUTED);
    this.reticle.setVisible(false);
    await wait(this, 300);
    for (const view of this.enemies) {
      if (view.fighter.hp <= 0) continue;
      const { big, hits } = battle.strike(view.fighter);
      const front = this.heroes.find(({ fighter }) => fighter === hits[0]?.hero);
      if (!front) break;
      const reach = view.height * 0.55;
      await view.strike(big ? 330 : front.x - reach, big ? this.layout.groundY - 40 : front.feetY + 4, () => {
        if (big) this.cameras.main.shake(260, 0.012);
        for (const { hero, damage, defeated } of hits) {
          const struck = this.heroes.find(({ fighter }) => fighter === hero);
          if (!struck) continue;
          elementFlash(this, view.fighter.element, struck.x, struck.middleY, big ? 260 : 170);
          floatText(this, struck.x, struck.middleY - 60, String(damage), big ? 56 : 44, '#ff8a70');
          if (defeated) void struck.fall();
          else struck.hurt();
        }
        this.refresh();
      });
      view.refresh();
      await wait(this, 120);
    }
    battle.endEnemyTurn();
    this.playing -= 1;
    this.settle();
  }

  private async nextWave(): Promise<void> {
    this.heroTurn = false;
    this.playing += 1;
    await wait(this, 600);
    this.battle.nextWave();
    this.addEnemies();
    const boss = this.battle.enemies.some(({ id }) => 'boss' in ENEMIES[id]);
    floatText(this, WIDTH / 2, this.layout.groundY - 380, boss ? 'BOSS!' : `WAVE ${this.battle.wave + 1}`, 72, boss ? '#ff7a68' : GOLD);
    await wait(this, 700);
    this.playing -= 1;
    this.settle();
  }

  private refresh(): void {
    for (const panel of this.panels) panel.refresh();
  }

  // ---- Speed, menu and ending ----

  private setSpeed(speed: number): void {
    this.speed = speed;
    this.registry.set('battle.speed', speed);
    this.time.timeScale = speed;
    this.tweens.timeScale = speed;
  }

  private setPaused(paused: boolean): void {
    this.paused = paused;
    this.time.paused = paused;
    if (paused) this.tweens.pauseAll();
    else this.tweens.resumeAll();
  }

  /** A button that starts this stage again, and the line that says what it costs. Without enough energy there is no button. */
  private again(text: string, skin: Choice['skin']): { choices: Choice[]; note: string } {
    const cost = this.battle.stage.energy;
    const { amount } = loadEnergy();
    if (amount < cost) return { choices: [], note: `Not enough energy to play again (${amount}/${cost})` };
    const onPress = () => {
      if (spendEnergy(cost)) this.scene.start('Battle', { stageId: this.stageId } satisfies BattleSceneData);
    };
    return { choices: [{ text, skin, onPress }], note: `${text} uses ${cost} Energy (you have ${amount})` };
  }

  private readonly leave = () => this.scene.start('StageSelect');

  private openMenu(): void {
    if (this.paused || this.battle.outcome) return;
    this.setPaused(true);
    const restart = this.again('Restart', 'steel');
    const menu = dialog(this, 'PAUSED', `Leaving loses this battle\n${restart.note}`, [
      {
        text: 'Resume',
        skin: 'gold',
        onPress: () => {
          menu.destroy();
          this.setPaused(false);
        },
      },
      ...restart.choices,
      { text: 'Leave Battle', skin: 'steel', onPress: this.leave },
    ]);
  }

  private finish(outcome: 'victory' | 'defeat'): void {
    this.heroTurn = false;
    this.hint.setText('');
    const { stage } = this.battle;
    if (outcome === 'victory') markCleared(stage.id);
    this.time.delayedCall(500, () => {
      if (outcome === 'victory') {
        const again = this.again('Play Again', 'gold');
        dialog(this, 'VICTORY', `Stage ${stage.id}: ${stage.name}\n${again.note}`, [
          { text: 'Continue', skin: 'gold', onPress: this.leave },
          ...again.choices,
        ]);
      } else {
        const again = this.again('Try Again', 'gold');
        dialog(this, 'DEFEAT', `All heroes are down\n${again.note}`, [
          ...again.choices,
          { text: 'Leave Battle', skin: 'steel', onPress: this.leave },
        ]);
      }
    });
  }
}
