import type { GameObjects, Scene } from 'phaser';
import { HITS, type EnemyFighter, type HeroFighter } from '../../battle';
import { ENEMIES, type EnemyId } from '../../enemies';
import { HEROES, elementIcon, type HeroId } from '../../heroes';
import { bar } from '../bar';
import { hero as idleHero } from '../hero';
import { GOLD } from '../text';
import { DEPTH, flash, floatText, ground } from './effects';

/** Frame sizes of the battle sheets, for the loader. */
export const HERO_FRAME = { frameWidth: 480, frameHeight: 730 };
export const enemyFrame = (id: EnemyId) =>
  id === 'malakar' ? { frameWidth: 636, frameHeight: 693 } : { frameWidth: 572, frameHeight: 624 };

/** Heroes with their own Burst sheet. */
export const BURST_FRAME: Partial<Record<HeroId, { frameWidth: number; frameHeight: number }>> = {
  dorran: { frameWidth: 745, frameHeight: 951 },
};
/** Where the feet are in a Burst frame. */
const BURST_FEET = { x: 250 / 390, y: 440 / 498 };

/** Where enemies stand, measured from the ground line. */
export const ENEMY_PLACES = [
  { x: 130, up: 20 },
  { x: 225, up: 220 },
];
export const LONE_ENEMY = { x: 180, up: 70 };

interface Place {
  x: number;
  feetY: number;
}

/** Where a hero stands to hit this enemy. `order` keeps heroes a little apart when they attack together. */
export function attackPlace(enemy: EnemyView, order: number): Place {
  return { x: enemy.x + enemy.height * 0.6 + order * 34, feetY: enemy.feetY + 8 - order * 30 };
}

/** The standing picture is 920 tall or more, the sheet's heroes about 552. */
const STANDING_SCALE = 0.3;

/** Milliseconds from the tap to the first hit. Different for each hero, so a spark needs timing. */
const WINDUP: Readonly<Record<HeroId, number>> = { dorran: 400, eldrin: 310 };
export const HIT_GAP = 160;
export const BURST_INTRO = 500;

export function hitTimes(id: HeroId, action: 'attack' | 'burst'): number[] {
  const first = WINDUP[id] + (action === 'burst' ? BURST_INTRO : 0);
  return Array.from({ length: HITS }, (_, i) => first + i * HIT_GAP);
}

/** Runs `step` after `delay` milliseconds of battle time. */
const after = (scene: Scene, delay: number, step: () => void) => scene.time.delayedCall(delay, step);
export const wait = (scene: Scene, delay: number) => new Promise<void>((resolve) => after(scene, delay, resolve));

function shake(scene: Scene, target: GameObjects.Components.Transform & GameObjects.GameObject, x: number): void {
  scene.tweens.killTweensOf(target);
  target.setX(x);
  scene.tweens.add({ targets: target, x: x + 9, duration: 45, yoyo: true, repeat: 2, onComplete: () => target.setX(x) });
}

/** A hero on the field: the bending picture while standing, and sheet frames for attack and guard. */
export class HeroView {
  readonly height: number;
  private readonly standing: GameObjects.Mesh2D;
  private readonly sprite: GameObjects.Sprite;
  private readonly shadow: GameObjects.Graphics;

  constructor(
    private readonly scene: Scene,
    readonly fighter: HeroFighter,
    readonly x: number,
    readonly feetY: number,
  ) {
    const { id } = fighter;
    this.height = HEROES[id].artHeight * STANDING_SCALE;
    this.shadow = scene.add.graphics().fillStyle(0x0b121b, 0.4).fillEllipse(x, feetY - 4, 168, 34);
    this.standing = idleHero(scene, id, x, feetY, STANDING_SCALE).setDepth(feetY);
    // Both have the same feet and size: the sheet is drawn at half size to stay sharp.
    this.sprite = scene.add.sprite(x, feetY, `battle-${id}`).setOrigin(208 / 400, 292 / 304).setScale(0.5).setDepth(feetY);
    this.rest();
  }

  get middleY(): number {
    return this.feetY - this.height / 2;
  }

  /** Back to standing, or guarding, or gone when defeated. */
  rest(): void {
    const { hp, guarding } = this.fighter;
    this.sprite.setPosition(this.x, this.feetY).setDepth(this.feetY).setFrame(11).setVisible(hp > 0 && guarding);
    this.standing.setVisible(hp > 0 && !guarding);
    this.shadow.setVisible(hp > 0);
  }

  guard(): void {
    this.rest();
    this.sprite.setFrame(10);
    after(this.scene, 110, () => this.sprite.setFrame(11));
    flash(this.scene, 'fx-shield', this.x - 30, this.middleY, 170, 700);
  }

  /** Plays this hero's Burst at `place`. `onHit` is called for each hit, `onShield` when a team shield goes up. */
  async burst(place: Place, onHit: (index: number) => void, onShield?: () => void): Promise<void> {
    const special = this.fighter.id in BURST_FRAME;
    floatText(this.scene, this.x - 20, this.middleY - (special ? 230 : 150), 'BURST!', 52, GOLD);
    if (special) return this.slam(place, onHit, onShield);
    onShield?.();
    return this.attack('burst', place, onHit);
  }

  defenseUp(x = this.x): void {
    floatText(this.scene, x, this.middleY, 'DEFENSE UP', 28, '#8fd0ff');
  }

  /** Runs to `place`, swings, and returns. `onHit` is called for each hit. */
  async attack(action: 'attack' | 'burst', { x, feetY }: Place, onHit: (index: number) => void): Promise<void> {
    const { scene, sprite, fighter } = this;
    const times = hitTimes(fighter.id, action);
    const intro = action === 'burst' ? BURST_INTRO : 0;
    const windup = (times[0] ?? 0) - intro;
    this.standing.setVisible(false);
    sprite.setVisible(true).setFrame(action === 'burst' ? 3 : 0).setDepth(Math.max(this.feetY, feetY) + 1);
    if (intro) flash(scene, 'fx-ring', this.x, this.middleY, 300, intro + 150);

    scene.tweens.add({ targets: sprite, x, y: feetY, delay: intro, duration: windup - 110, ease: 'Quad.inOut' });
    after(scene, intro + windup * 0.3, () => sprite.setFrame(2));
    after(scene, intro + windup * 0.55, () => sprite.setFrame(3));
    after(scene, intro + windup - 70, () => sprite.setFrame(4));
    times.forEach((time, i) => {
      after(scene, time, () => {
        sprite.setFrame(Math.min(5 + i, 7));
        onHit(i);
      });
    });
    await wait(scene, (times.at(-1) ?? 0) + 150);
    sprite.setFrame(9);
    scene.tweens.add({ targets: sprite, x: this.x, y: this.feetY, duration: 220, ease: 'Quad.inOut' });
    await wait(scene, 230);
    this.rest();
  }

  /** Dorran's Burst: raises the mace, leaps to `place`, slams the ground and puts up the shield. */
  private async slam({ x, feetY }: Place, onHit: (index: number) => void, onShield?: () => void): Promise<void> {
    const { scene } = this;
    const times = hitTimes(this.fighter.id, 'burst');
    const landing = times[0] ?? 0;
    const leap = 440;
    this.standing.setVisible(false);
    this.sprite.setVisible(false);
    const body = scene.add.sprite(this.x, this.feetY, `burst-${this.fighter.id}`, 0).setOrigin(BURST_FEET.x, BURST_FEET.y).setScale(0.5);
    body.setDepth(Math.max(this.feetY, feetY) + 1);

    ground(scene, 'burst-circle', this.x, this.feetY - 6, 300, landing);
    ground(scene, 'burst-light', this.x, this.feetY - 110, 190, landing);
    after(scene, 120, () => {
      body.setFrame(1);
      flash(scene, 'burst-flare', this.x + 4, this.feetY - 322, 190, 420);
    });
    after(scene, leap, () => {
      body.setFrame(2);
      this.shadow.setVisible(false);
      scene.tweens.add({ targets: body, x, duration: landing - leap, ease: 'Sine.in' });
      // Up and over: the jump rises first, then drops onto the enemy.
      scene.tweens.chain({
        targets: body,
        tweens: [
          { y: Math.min(this.feetY, feetY) - 90, duration: (landing - leap) * 0.55, ease: 'Quad.out' },
          { y: feetY, duration: (landing - leap) * 0.45, ease: 'Quad.in' },
        ],
      });
    });
    after(scene, leap + (landing - leap) * 0.6, () => body.setFrame(3));
    times.forEach((time, i) => {
      after(scene, time, () => {
        if (i === 0) {
          body.setFrame(4).setPosition(x, feetY);
          ground(scene, 'burst-dust', x - 78, feetY - 14, 420, 520);
          flash(scene, 'burst-star', x - 78, feetY - 40, 330, 420);
        }
        onHit(i);
      });
    });

    await wait(scene, (times.at(-1) ?? 0) + 170);
    body.setFrame(5);
    onShield?.();
    await wait(scene, 330);
    body.setFrame(6);
    await wait(scene, 330);
    body.setFrame(7);
    await wait(scene, 130);
    body.setFrame(8);
    this.shadow.setVisible(true);
    scene.tweens.add({ targets: body, x: this.x, y: this.feetY, duration: 240, ease: 'Quad.inOut' });
    await wait(scene, 250);
    body.setFrame(9);
    await wait(scene, 90);
    body.destroy();
    this.rest();
  }

  /** The team shield closing around this hero. */
  shield(): void {
    if (this.fighter.hp > 0) flash(this.scene, 'burst-dome', this.x, this.feetY - this.height * 0.52, 400, 900);
  }

  hurt(): void {
    shake(this.scene, this.fighter.guarding ? this.sprite : this.standing, this.x);
  }

  async fall(): Promise<void> {
    this.scene.tweens.add({ targets: [this.standing, this.sprite, this.shadow], alpha: 0, duration: 450 });
    await wait(this.scene, 450);
    this.rest();
  }
}

/** An enemy on the field. Its sheet has 4 standing frames, then 8 attack frames. */
export class EnemyView {
  readonly height: number;
  private readonly sprite: GameObjects.Sprite;
  private readonly shadow: GameObjects.Graphics;
  private life: GameObjects.Container | undefined;
  private aura: GameObjects.Image | undefined;

  constructor(
    private readonly scene: Scene,
    readonly fighter: EnemyFighter,
    readonly x: number,
    readonly feetY: number,
    private readonly showLife = true,
  ) {
    const { id } = fighter;
    const boss = 'boss' in ENEMIES[id];
    this.height = boss ? 335 : 251;
    this.shadow = scene.add.graphics().fillStyle(0x0b121b, 0.4).fillEllipse(x, feetY - 4, this.height * 0.7, this.height * 0.13);
    this.sprite = scene.add.sprite(x, feetY, `battle-${id}`, 0).setOrigin(373 / 636, 668 / 693).setScale(boss ? 0.6 : 0.5).setDepth(feetY);
    const standing = `${id}-standing`;
    if (!scene.anims.exists(standing)) {
      scene.anims.create({ key: standing, frames: scene.anims.generateFrameNumbers(`battle-${id}`, { start: 0, end: 3 }), frameRate: 5, repeat: -1, yoyo: true });
    }
    this.sprite.play(standing);
    this.refresh();
  }

  get middleY(): number {
    return this.feetY - this.height / 2;
  }

  /** Redraws the small HP bar (bosses have a large one) and the warning glow. */
  refresh(): void {
    const { scene, fighter, x } = this;
    this.life?.destroy();
    this.life = undefined;
    const alive = fighter.hp > 0;
    if (alive && this.showLife && !('boss' in ENEMIES[fighter.id])) {
      const y = this.feetY - this.height - 24;
      const line = bar(scene, x - 40, y, 104, 12, fighter.hp / fighter.maxHp, 0xe8604c);
      this.life = scene.add.container(0, 0, [line, scene.add.image(x - 56, y, elementIcon(fighter)).setDisplaySize(32, 32)]).setDepth(DEPTH.effects - 1);
    }
    if (alive && fighter.preparing && !this.aura) {
      this.aura = scene.add.image(x, this.middleY, 'fx-ring').setTint(0xff5a3c).setDisplaySize(this.height * 1.25, this.height * 1.25).setDepth(this.feetY - 1);
      scene.tweens.add({ targets: this.aura, alpha: { from: 0.95, to: 0.35 }, duration: 420, yoyo: true, repeat: -1 });
    } else if (!(alive && fighter.preparing)) {
      this.aura?.destroy();
      this.aura = undefined;
    }
  }

  /** Lunges to (x, feetY) and swings. `onHit` is called when the blade lands. */
  async strike(x: number, feetY: number, onHit: () => void): Promise<void> {
    const { scene, sprite } = this;
    sprite.stop().setFrame(4).setDepth(Math.max(this.feetY, feetY) + 1);
    scene.tweens.add({ targets: sprite, x, y: feetY, duration: 260, ease: 'Quad.inOut' });
    [5, 6, 7, 8, 9, 10].forEach((frame, i) => after(scene, 130 + i * 75, () => sprite.setFrame(frame)));
    await wait(scene, 370);
    onHit();
    await wait(scene, 330);
    sprite.setFrame(11);
    scene.tweens.add({ targets: sprite, x: this.x, y: this.feetY, duration: 240, ease: 'Quad.inOut' });
    await wait(scene, 250);
    sprite.setPosition(this.x, this.feetY).setDepth(this.feetY).play(`${this.fighter.id}-standing`);
  }

  hurt(): void {
    shake(this.scene, this.sprite, this.x);
  }

  fall(): void {
    this.refresh();
    this.scene.tweens.killTweensOf(this.sprite);
    this.scene.tweens.add({ targets: [this.sprite, this.shadow], alpha: 0, duration: 450 });
  }

  destroy(): void {
    this.life?.destroy();
    this.aura?.destroy();
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
