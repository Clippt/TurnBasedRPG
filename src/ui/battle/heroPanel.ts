import type { GameObjects, Scene } from 'phaser';
import { FULL_BURST, type HeroFighter } from '../../battle';
import { HEROES, NEW_HERO } from '../../heroes';
import type { Rect } from '../../layout';
import { bar } from '../bar';
import { GOLD, MUTED, NUMBER, label, left } from '../text';
import { DEPTH } from './effects';

/** A hero's place at the bottom of the screen: portrait, HP and Burst. */
export class HeroPanel {
  private changing: GameObjects.GameObject[] = [];
  private readonly root: GameObjects.Container;

  constructor(
    private readonly scene: Scene,
    readonly area: Rect,
    private readonly fighter: HeroFighter,
  ) {
    const { id } = fighter;
    const { width, height } = area;
    const { name, element } = HEROES[id];
    this.root = scene.add.container(area.x, area.y, [
      scene.add.image(0, 0, `battle-${element.toLowerCase()}`).setDisplaySize(width * 1.015, height * 1.046),
      scene.add.image(-116, 0, `card-${id}`).setDisplaySize(84, 84),
      left(scene, -60, -42, name, 25),
      left(scene, 156, -42, `Lv. ${NEW_HERO.level}`, 20, GOLD).setOrigin(1, 0.5),
      left(scene, -60, -13, 'HP', 20, MUTED),
    ]);
    this.root.setDepth(DEPTH.hud);
    this.refresh();
  }

  refresh(): void {
    const { scene, fighter } = this;
    const { hp, maxHp, gauge, acted, guarding } = fighter;
    for (const part of this.changing) part.destroy();
    const share = hp / maxHp;
    this.changing = [
      left(scene, 156, -13, `${NUMBER.format(hp)}/${NUMBER.format(maxHp)}`, 21).setOrigin(1, 0.5),
      bar(scene, -60, 6, 216, 12, share, share > 0.3 ? 0x6fce5a : 0xe8604c),
    ];
    if (gauge >= FULL_BURST && hp > 0) this.changing.push(scene.add.image(50, 44, 'burst-ready').setDisplaySize(228, 32));
    else {
      this.changing.push(left(scene, -60, 28, 'Burst', 20, MUTED));
      this.changing.push(bar(scene, -60, 47, 216, 10, gauge / FULL_BURST, 0x4fa8ea));
      this.changing.push(left(scene, 156, 28, `${Math.floor(gauge)}%`, 19, MUTED).setOrigin(1, 0.5));
    }
    if (hp <= 0) this.changing.push(label(scene, -116, 0, 'DOWN', 25, { color: '#ff8a70', stroke: '#1a0d0a', strokeThickness: 6 }));
    else if (guarding) this.changing.push(label(scene, -116, 28, 'GUARD', 22, { color: GOLD, stroke: '#1a0d0a', strokeThickness: 6 }));
    this.root.add(this.changing);
    this.root.setAlpha(hp <= 0 || acted ? 0.5 : 1);
  }
}

/** A team place without a hero. */
export function emptyPanel(scene: Scene, { x, y, width, height }: Rect): void {
  const box = scene.add.graphics().setDepth(DEPTH.hud);
  box.fillStyle(0x121b28, 0.75).fillRoundedRect(x - width / 2, y - height / 2, width, height, 14);
  box.lineStyle(2, 0x5b7288, 0.5).strokeRoundedRect(x - width / 2, y - height / 2, width, height, 14);
  label(scene, x, y, 'Empty', 25, { color: MUTED }).setAlpha(0.6).setDepth(DEPTH.hud);
}
