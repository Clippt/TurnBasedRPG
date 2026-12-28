import type { GameObjects, Scene } from 'phaser';
import { HITS, type EnemyFighter, type HeroFighter } from '../../battle';
import { ENEMIES, type EnemyId } from '../../enemies';
import { HEROES, elementIcon, type HeroId } from '../../heroes';
import { bar } from '../bar';
import { hero as idleHero } from '../hero';
import { GOLD, NUMBER } from '../text';
import { DEPTH, after, aura, elementFlash, flash, floatText, ground, sparks, wave } from './effects';

/** Frame sizes of the battle sheets, for the loader. */
export const HERO_FRAME = { frameWidth: 480, frameHeight: 730 };
export const enemyFrame = (id: EnemyId) =>
  id === 'malakar' ? { frameWidth: 636, frameHeight: 693 } : { frameWidth: 572, frameHeight: 624 };

interface Sheet {
  frameWidth: number;
  frameHeight: number;
  /** Where the feet are in a frame, as a share of its size. */
  feet: { x: number; y: number };
}

/** Which frames of a sheet show a normal attack. */
interface AttackPoses {
  start: number;
  windup: readonly [number, number, number];
  hits: readonly [number, number, number];
  back: number;
  /** Fired at the enemy with every hit, from a distance. `dx` left of the feet and `up` above them. */
  shot?: { key: string; dx: number; up: number; scale: number };
  /** Shown between two shots, while the next one is made ready. */
  reload?: number;
  /** Raising the guard and holding it, when the sheet has these too. There is no battle-<id> then. */
  guard?: readonly [number, number];
}

const HERO_FEET = { x: 208 / 400, y: 292 / 304 };
const HERO_GUARD = [10, 11] as const;
const HERO_POSES: AttackPoses = { start: 0, windup: [2, 3, 4], hits: [5, 6, 7], back: 9 };

const ELDRIN_SHEET: Sheet = { frameWidth: 877, frameHeight: 865, feet: { x: 135 / 223, y: 206 / 220 } };

const PICA_SHEET: Sheet = { frameWidth: 640, frameHeight: 640, feet: { x: 352 / 640, y: 614 / 640 } };

/** Heroes whose normal attack has its own sheet, attack-<id>. The others attack with their battle sheet. */
export const ATTACK_SHEETS: Partial<Record<HeroId, Sheet & AttackPoses>> = {
  // Frame 2 is not used: his head turns right there, away from the enemies.
  eldrin: { ...ELDRIN_SHEET, start: 0, windup: [1, 1, 1], hits: [3, 4, 4], back: 5 },
  clair: {
    frameWidth: 800,
    frameHeight: 630,
    feet: { x: 150 / 226, y: 166 / 178 },
    start: 0,
    windup: [0, 1, 2],
    hits: [3, 4, 3],
    back: 5,
    shot: { key: 'clair-bolt', dx: 210, up: 154, scale: 0.6 },
    guard: [7, 9],
  },
  pica: {
    ...PICA_SHEET,
    start: 0,
    windup: [1, 1, 2],
    hits: [3, 3, 3],
    back: 4,
    shot: { key: 'pica-shot', dx: 146, up: 193, scale: 0.42 },
    reload: 2,
    guard: [0, 5],
  },
};

/** A healing Burst, burst-<id>. The frames are: pray, raise. Water and light are pictures of their own, so they can move. */
interface HealSheet extends Sheet {
  /** On the ground under the healer. */
  circle: string;
  /** Behind the healer, and on every hero who is healed. */
  light: string;
  /** Turns behind the raised staff's tip, `dx` left of the feet and `up` above them. */
  halo: { key: string; dx: number; up: number };
  /** Sweeps around the raised staff. */
  water: string;
  spark: string;
}

export const HEAL_SHEETS: Partial<Record<HeroId, HealSheet>> = {
  clair: {
    frameWidth: 602,
    frameHeight: 772,
    feet: { x: 90 / 170, y: 204 / 218 },
    circle: 'clair-circle',
    light: 'clair-light',
    halo: { key: 'clair-halo', dx: 81, up: 287 },
    water: 'clair-water',
    spark: 'clair-spark',
  },
};

/** A leaping Burst, burst-<id>. The frames are: stand, raise, leap, drop, slam, burst out, two of settling, step back, stand. */
interface BurstSheet extends Sheet {
  /** The slam's middle, left of the feet. */
  reach: number;
  /** On the ground under the hero while the weapon goes up. */
  circle: string;
  /** Rising light around the hero. */
  light?: string;
  /** Around the raised weapon, `dx` right of the feet and `up` above them. */
  flare: { key: string; dx: number; up: number };
  impact: string;
  dust?: string;
  /** Rolls over the enemies after the slam. */
  wave?: string;
  /** Rises at every enemy with the last hit. */
  splash?: string;
}

export const BURST_SHEETS: Partial<Record<HeroId, BurstSheet>> = {
  dorran: {
    frameWidth: 745,
    frameHeight: 951,
    feet: { x: 250 / 390, y: 440 / 498 },
    reach: 78,
    circle: 'burst-circle',
    light: 'burst-light',
    flare: { key: 'burst-flare', dx: 4, up: 322 },
    impact: 'burst-star',
    dust: 'burst-dust',
  },
  eldrin: {
    ...ELDRIN_SHEET,
    reach: 145,
    circle: 'eldrin-circle',
    flare: { key: 'eldrin-sword', dx: 30, up: 330 },
    impact: 'eldrin-slash',
    wave: 'eldrin-wave',
    splash: 'eldrin-splash',
  },
};

/** A Burst shot from where the hero stands. It uses the attack sheet; everything around the hero is a picture of its own and keeps moving. */
interface BowSheet {
  /** Milliseconds of gathering wind before the shot is made ready as in a normal attack. */
  intro: number;
  frames: { ready: number; draw: number; full: number; release: number; land: number };
  /** On the ground under the hero. */
  circle: string;
  /** Turns behind the hero. */
  vortex: string;
  /** Sweeps around the hero. */
  ribbon: string;
  /** Gathers at the arrow's tip, `dx` left of the feet and `up` above them. */
  tip: { key: string; dx: number; up: number };
  /** Leaves the bow with the arrows. */
  gust: string;
  arrow: string;
  impact: string;
  /** Around every hero whose attack goes up. */
  boost: string;
}

export const BOW_SHEETS: Partial<Record<HeroId, BowSheet>> = {
  pica: {
    intro: 1350,
    frames: { ready: 0, draw: 1, full: 2, release: 3, land: 6 },
    circle: 'pica-circle',
    vortex: 'pica-vortex',
    ribbon: 'pica-ribbon',
    tip: { key: 'pica-flash', dx: 146, up: 193 },
    gust: 'pica-crescent',
    arrow: 'pica-arrow',
    impact: 'pica-star',
    boost: 'pica-loop',
  },
};

/** The attacker's element at an enemy hit by a Burst, and the hero's own splash with the last hit. */
export function burstHit(scene: Scene, id: HeroId, enemy: EnemyView, index: number): void {
  const { splash, wave: rolling } = BURST_SHEETS[id] ?? {};
  const bow = BOW_SHEETS[id];
  if (bow && index < HITS - 1) {
    const [key, size, turn] = index === 0 ? [bow.impact, 340, 0.25] : [bow.vortex, 330, -1.6];
    return aura(scene, key, enemy.x, enemy.middleY, { from: size * 0.45, to: size, duration: 620, depth: DEPTH.effects, turn: [0, turn] });
  }
  if (rolling && index === 1) return; // the wave is passing over them
  if (splash && index === HITS - 1) flash(scene, splash, enemy.x, enemy.middleY + 20, 330, 560);
  else elementFlash(scene, HEROES[id].element, enemy.x, enemy.middleY + 20, 300, true);
}

/** Where enemies stand, measured from the ground line. */
export const ENEMY_PLACES = [
  { x: 130, up: 20 },
  { x: 225, up: 220 },
];
export const LONE_ENEMY = { x: 180, up: 70 };

interface Place {
  x: number;
  feetY: number;
  /** The middle of the enemy, for shots. */
  aim: { x: number; y: number };
  /** The middle of every enemy, for a Burst that shoots at all of them. */
  aims?: { x: number; y: number }[];
}

/** Where a hero stands to hit this enemy. `order` keeps heroes a little apart when they attack together. */
export function attackPlace(enemy: EnemyView, order: number): Place {
  return { x: enemy.x + enemy.height * 0.6 + order * 34, feetY: enemy.feetY + 8 - order * 30, aim: { x: enemy.x, y: enemy.middleY } };
}

/** The standing picture is 920 tall or more, the sheet's heroes about 552. */
const STANDING_SCALE = 0.3;

/** Milliseconds from the tap to the first hit. Different for each hero, so a spark needs timing. */
const WINDUP: Readonly<Record<HeroId, number>> = { dorran: 400, eldrin: 310, clair: 515, pica: 457 };
/** How long a shot flies, and how far from the enemy the hero stands to fire it. */
const FLIGHT = 130;
const RANGE = 350;
/** The arrows of a Burst fly further. */
const BURST_FLIGHT = 210;
export const HIT_GAP = 160;
export const BURST_INTRO = 500;

export function hitTimes(id: HeroId, action: 'attack' | 'burst'): number[] {
  const first = WINDUP[id] + (action === 'burst' ? (BOW_SHEETS[id]?.intro ?? BURST_INTRO) : 0);
  return Array.from({ length: HITS }, (_, i) => first + i * HIT_GAP);
}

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
  private readonly guardFrames: readonly [number, number];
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
    const own = ATTACK_SHEETS[id];
    const { x: footX, y: footY } = own?.guard ? own.feet : HERO_FEET;
    this.guardFrames = own?.guard ?? HERO_GUARD;
    this.sprite = scene.add.sprite(x, feetY, own?.guard ? `attack-${id}` : `battle-${id}`).setOrigin(footX, footY).setScale(0.5).setDepth(feetY);
    this.rest();
  }

  get middleY(): number {
    return this.feetY - this.height / 2;
  }

  /** Back to standing, or guarding, or gone when defeated. */
  rest(): void {
    const { hp, guarding } = this.fighter;
    this.sprite.setPosition(this.x, this.feetY).setDepth(this.feetY).setFrame(this.guardFrames[1]).setVisible(hp > 0 && guarding);
    this.standing.setVisible(hp > 0 && !guarding);
    this.shadow.setVisible(hp > 0);
  }

  guard(): void {
    this.rest();
    this.sprite.setFrame(this.guardFrames[0]);
    after(this.scene, 110, () => this.sprite.setFrame(this.guardFrames[1]));
    if (this.guardFrames === HERO_GUARD) flash(this.scene, 'fx-shield', this.x - 30, this.middleY, 170, 700);
    const gust = BOW_SHEETS[this.fighter.id]?.gust;
    if (gust) aura(this.scene, gust, this.x - 105, this.middleY, { from: 100, to: 175, duration: 1000, depth: DEPTH.effects, turn: [-0.5, 0.1] });
  }

  /** Plays this hero's Burst at `place`. `onHit` is called for each hit, `onTeam` when it strengthens the team. */
  async burst(place: Place, onHit: (index: number) => void, onTeam?: () => void): Promise<void> {
    const bow = BOW_SHEETS[this.fighter.id];
    const sheet = BURST_SHEETS[this.fighter.id];
    floatText(this.scene, this.x - 20, this.middleY - (sheet || bow ? 230 : 150), 'BURST!', 52, GOLD);
    if (sheet) return this.slam(sheet, place, onHit, onTeam);
    if (bow) return this.volley(bow, place.aims ?? [place.aim], onHit, onTeam);
    onTeam?.();
    return this.attack('burst', place, onHit);
  }

  /** Gathers the wind, strengthens the team, then shoots an arrow at every enemy. */
  private async volley(sheet: BowSheet, aims: Place['aim'][], onHit: (index: number) => void, onTeam?: () => void): Promise<void> {
    const { scene, x, feetY } = this;
    const { frames, tip } = sheet;
    const times = hitTimes(this.fighter.id, 'burst');
    const release = (times[0] ?? 0) - BURST_FLIGHT;
    const body = this.actor(`attack-${this.fighter.id}`, PICA_SHEET.feet, feetY).setAlpha(0).setFrame(frames.ready);
    const behind = body.depth - 0.7;
    const middle = feetY - 120;
    this.standing.setVisible(true);
    scene.tweens.add({ targets: body, alpha: 1, duration: 220, onComplete: () => this.standing.setVisible(false) });
    // The body breathes the whole time, so no pose ever stands still.
    scene.tweens.add({ targets: body, scaleY: 0.51, duration: release / 4, yoyo: true, repeat: 1, ease: 'Sine.inOut' });

    aura(scene, sheet.circle, x, feetY - 14, { from: 190, to: 340, duration: release + 500, depth: 1 });
    aura(scene, sheet.vortex, x, middle, { from: 130, to: 330, duration: release + 250, depth: behind, turn: [2.4, -2.4] });
    for (const [delay, lift] of [[150, 20], [500, 90], [850, 160]] as const) {
      after(scene, delay, () => aura(scene, sheet.ribbon, x, feetY - lift, { from: 170, to: 300, duration: 950, depth: body.depth + 0.5, rise: 70, turn: [0.25, -0.2] }));
    }
    after(scene, 300, () => onTeam?.());
    after(scene, 420, () => this.blend(body, frames.draw, 260));
    after(scene, 950, () => {
      this.blend(body, frames.full, 260);
      aura(scene, tip.key, x - tip.dx, feetY - tip.up, { from: 40, to: 190, duration: release - 950 + 160, depth: DEPTH.effects, turn: [0, -0.8] });
      scene.tweens.add({ targets: body, x: x + 10, duration: release - 950, ease: 'Sine.inOut' });
    });
    after(scene, release, () => {
      this.blend(body, frames.release, 90);
      scene.tweens.add({ targets: body, x: x + 24, duration: 90, yoyo: true, ease: 'Quad.out' });
      aura(scene, sheet.gust, x - tip.dx, feetY - tip.up, { from: 120, to: 260, duration: 420, depth: DEPTH.effects - 2 });
      for (const aim of aims) this.arrow(sheet.arrow, { x: x - tip.dx, y: feetY - tip.up }, aim);
    });
    times.forEach((time, i) => after(scene, time, () => onHit(i)));

    await wait(scene, (times.at(-1) ?? 0) + 60);
    this.blend(body, frames.land, 260);
    scene.tweens.add({ targets: body, x, duration: 300, ease: 'Sine.inOut' });
    await wait(scene, 480);
    this.standing.setVisible(true);
    scene.tweens.add({ targets: body, alpha: 0, duration: 260, ease: 'Sine.inOut' });
    await wait(scene, 270);
    body.destroy();
    this.rest();
  }

  /** A big arrow flying straight at `to`, its tip first. The picture points left. */
  private arrow(key: string, from: Place['aim'], to: Place['aim']): void {
    const image = this.scene.add.image(from.x, from.y, key).setOrigin(0.1, 0.5).setDepth(DEPTH.effects + 1);
    image.setScale(270 / image.width).setRotation(Math.atan2(from.y - to.y, from.x - to.x));
    this.scene.tweens.add({ targets: image, x: to.x, y: to.y, duration: BURST_FLIGHT, ease: 'Quad.in' });
    this.scene.tweens.add({ targets: image, alpha: 0, delay: BURST_FLIGHT, duration: 120, onComplete: () => image.destroy() });
  }

  /** Prays, then calls the healing water. `onHeal` is called when it reaches the team. */
  async heal(onHeal: () => void): Promise<void> {
    const { scene, x, feetY } = this;
    const sheet = HEAL_SHEETS[this.fighter.id];
    floatText(scene, x - 20, this.middleY - 210, 'BURST!', 52, GOLD);
    if (!sheet) return onHeal();
    const { halo } = sheet;
    const body = this.actor(`burst-${this.fighter.id}`, sheet.feet, feetY).setAlpha(0);
    const behind = body.depth - 0.7;
    this.standing.setVisible(true);
    scene.tweens.add({ targets: body, alpha: 1, duration: 280, onComplete: () => this.standing.setVisible(false) });
    // She breathes and floats up the whole time, so no pose ever stands still.
    scene.tweens.add({ targets: body, scaleY: 0.51, duration: 430, yoyo: true, repeat: 2, ease: 'Sine.inOut' });
    scene.tweens.add({ targets: body, y: feetY - 16, delay: 150, duration: 1500, ease: 'Sine.inOut' });
    aura(scene, sheet.circle, x, feetY - 20, { from: 200, to: 350, duration: 2300, depth: 1 });
    aura(scene, sheet.light, x, feetY - 110, { from: 190, to: 290, duration: 1500, depth: behind, rise: 30 });
    sparks(scene, sheet.spark, x, feetY, 16, 1500);
    after(scene, 850, () => {
      this.blend(body, 1, 320);
      aura(scene, halo.key, x - halo.dx, feetY - halo.up - 14, { from: 110, to: 210, duration: 1700, depth: behind, turn: [-0.6, 0.9] });
    });
    // The water comes up from below and sweeps around her, twice.
    const middle = [0.95, 0.42] as const;
    after(scene, 950, () => aura(scene, sheet.water, x - 80, feetY - 200, { from: 130, to: 250, duration: 1350, depth: behind, turn: [-1.7, 0.7], origin: middle }));
    after(scene, 1250, () => aura(scene, sheet.water, x - 80, feetY - 200, { from: 90, to: 200, duration: 1250, depth: behind, turn: [-1.9, 0.9], origin: middle }));
    await wait(scene, 1450);
    aura(scene, sheet.circle, x, feetY - 20, { from: 330, to: 640, duration: 900, depth: 1 });
    onHeal();
    await wait(scene, 550);
    scene.tweens.add({ targets: body, y: feetY, duration: 550, ease: 'Sine.inOut' });
    await wait(scene, 300);
    this.standing.setVisible(true);
    scene.tweens.add({ targets: body, alpha: 0, duration: 340, ease: 'Sine.inOut' });
    await wait(scene, 350);
    body.destroy();
    this.rest();
  }

  /** Changes the frame of `body` softly: the new pose appears over the old one, which then fades. */
  private blend(body: GameObjects.Sprite, frame: number, duration: number): void {
    const { scene } = this;
    const old = scene.add
      .sprite(body.x, body.y, body.texture.key, body.frame.name)
      .setOrigin(body.originX, body.originY)
      .setScale(body.scaleX, body.scaleY)
      .setDepth(body.depth - 0.5);
    body.setFrame(frame).setAlpha(0);
    scene.tweens.add({ targets: body, alpha: 1, duration: duration * 0.7 });
    scene.tweens.add({ targets: old, alpha: 0, delay: duration * 0.4, duration: duration * 0.6, onUpdate: () => old.setY(body.y), onComplete: () => old.destroy() });
  }

  /** The light of `healer` falls on this hero. */
  healed(healer: HeroId, amount: number): void {
    const sheet = HEAL_SHEETS[healer];
    if (sheet) {
      aura(this.scene, sheet.light, this.x, this.feetY - 105, { from: 170, to: 230, duration: 1150, depth: DEPTH.effects, rise: 30 });
      sparks(this.scene, sheet.spark, this.x, this.feetY, 9, 600);
    }
    if (amount > 0) floatText(this.scene, this.x, this.middleY - 60, `+${NUMBER.format(amount)}`, 48, '#a8f59a');
  }

  defenseUp(x = this.x): void {
    floatText(this.scene, x, this.middleY, 'DEFENSE UP', 28, '#8fd0ff');
  }

  /** The wind of `helper` strengthens this hero. */
  attackUp(helper: HeroId): void {
    const boost = BOW_SHEETS[helper]?.boost;
    if (boost) aura(this.scene, boost, this.x, this.middleY + 30, { from: 110, to: 210, duration: 1100, depth: DEPTH.effects, rise: 30 });
    floatText(this.scene, this.x, this.middleY, 'ATTACK UP', 28, '#ffd34d');
  }

  /** Runs to `place`, swings, and returns. A hero with a shot fires from a distance, level with the enemy. `onHit` is called for each hit. */
  async attack(action: 'attack' | 'burst', target: Place, onHit: (index: number) => void): Promise<void> {
    const { scene, fighter } = this;
    const times = hitTimes(fighter.id, action);
    const intro = action === 'burst' ? BURST_INTRO : 0;
    const windup = (times[0] ?? 0) - intro;
    const own = ATTACK_SHEETS[fighter.id];
    const poses = own ?? HERO_POSES;
    const { shot } = poses;
    const { x, feetY } = shot ? { x: target.aim.x + RANGE, feetY: target.aim.y + shot.up } : target;
    const body = this.actor(own ? `attack-${fighter.id}` : `battle-${fighter.id}`, own?.feet ?? HERO_FEET, feetY);
    body.setFrame(action === 'burst' ? poses.windup[1] : poses.start);
    if (shot) body.setDepth(DEPTH.effects - 3); // a teammate may stand on the firing spot
    if (intro) flash(scene, 'fx-ring', this.x, this.middleY, 300, intro + 150);

    scene.tweens.add({ targets: body, x, y: feetY, delay: intro, duration: windup - 110, ease: 'Quad.inOut' });
    // A shot leaves before it hits, so the windup is shorter.
    const ready = windup - (shot ? FLIGHT : 0);
    after(scene, intro + ready * 0.3, () => body.setFrame(poses.windup[0]));
    after(scene, intro + ready * 0.55, () => body.setFrame(poses.windup[1]));
    after(scene, intro + ready - 70, () => body.setFrame(poses.windup[2]));
    times.forEach((time, i) => {
      const swing = () => body.setFrame(poses.hits[i] ?? poses.hits[2]);
      if (shot) {
        after(scene, time - FLIGHT, () => {
          swing();
          this.shoot(shot, x - shot.dx, target.aim);
        });
        const { reload } = poses;
        if (reload !== undefined && i < HITS - 1) after(scene, time - FLIGHT + HIT_GAP * 0.55, () => body.setFrame(reload));
      }
      after(scene, time, () => {
        if (!shot) swing();
        onHit(i);
      });
    });
    await wait(scene, (times.at(-1) ?? 0) + 150);
    body.setFrame(poses.back);
    scene.tweens.add({ targets: body, x: this.x, y: this.feetY, duration: 220, ease: 'Quad.inOut' });
    await wait(scene, 230);
    body.destroy();
    this.rest();
  }

  /** Sends a shot flying left to the middle of an enemy. */
  private shoot({ key, scale }: { key: string; scale: number }, from: number, { x, y }: Place['aim']): void {
    const bolt = this.scene.add.image(from, y, key).setScale(scale).setDepth(DEPTH.effects - 1);
    this.scene.tweens.add({ targets: bolt, x, duration: FLIGHT, onComplete: () => bolt.destroy() });
  }

  /** Hides the standing hero and puts a moving one in its place, in front of an enemy at `feetY`. */
  private actor(texture: string, feet: Sheet['feet'], feetY: number): GameObjects.Sprite {
    this.standing.setVisible(false);
    this.sprite.setVisible(false);
    return this.scene.add
      .sprite(this.x, this.feetY, texture, 0)
      .setOrigin(feet.x, feet.y)
      .setScale(0.5)
      .setDepth(Math.max(this.feetY, feetY) + 1);
  }

  /** Raises the weapon, leaps to `place` and slams the ground. Then the shield goes up or the wave rolls out. */
  private async slam(sheet: BurstSheet, { x, feetY }: Place, onHit: (index: number) => void, onShield?: () => void): Promise<void> {
    const { scene } = this;
    const times = hitTimes(this.fighter.id, 'burst');
    const landing = times[0] ?? 0;
    const leap = 440;
    const body = this.actor(`burst-${this.fighter.id}`, sheet.feet, feetY);
    const { flare } = sheet;

    ground(scene, sheet.circle, this.x, this.feetY - 6, 300, landing);
    if (sheet.light) ground(scene, sheet.light, this.x, this.feetY - 110, 190, landing);
    after(scene, 120, () => {
      body.setFrame(1);
      flash(scene, flare.key, this.x + flare.dx, this.feetY - flare.up, 190, 420);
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
          if (sheet.dust) ground(scene, sheet.dust, x - sheet.reach, feetY - 14, 420, 520);
          flash(scene, sheet.impact, x - sheet.reach, feetY - 40, 330, 420);
        } else if (i === 1 && sheet.wave) {
          body.setFrame(5);
          wave(scene, sheet.wave, x - sheet.reach, feetY + 10);
        }
        onHit(i);
      });
    });

    await wait(scene, (times.at(-1) ?? 0) + 170);
    if (!sheet.wave) body.setFrame(5);
    onShield?.();
    await wait(scene, sheet.wave ? 220 : 330);
    body.setFrame(6);
    await wait(scene, sheet.wave ? 160 : 330);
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
