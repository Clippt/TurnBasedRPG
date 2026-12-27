import type { GameObjects, Scene } from 'phaser';
import { HITS, type EnemyFighter, type HeroFighter } from '../../battle';
import { ENEMIES, type EnemyId } from '../../enemies';
import { HEROES, elementIcon, type HeroId } from '../../heroes';
import { bar } from '../bar';
import { hero as idleHero } from '../hero';
import { DEPTH, flash } from './effects';

/** Frame sizes of the battle sheets, for the loader. */
export const HERO_FRAME = { frameWidth: 480, frameHeight: 730 };
export const enemyFrame = (id: EnemyId) =>
  id === 'malakar' ? { frameWidth: 636, frameHeight: 693 } : { frameWidth: 572, frameHeight: 624 };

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

  /** Runs to (x, feetY), swings, and returns. `onHit` is called for each hit. */
  async attack(action: 'attack' | 'burst', x: number, feetY: number, onHit: (index: number) => void): Promise<void> {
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
    if (alive && !('boss' in ENEMIES[fighter.id])) {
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
