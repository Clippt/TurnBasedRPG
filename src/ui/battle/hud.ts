import type { GameObjects, Scene } from 'phaser';
import type { EnemyFighter } from '../../battle';
import { ENEMIES } from '../../enemies';
import type { Rect } from '../../layout';
import { bar } from '../bar';
import { pressable } from '../press';
import { NUMBER, label, left } from '../text';
import { DEPTH } from './effects';

/** A picture button in the top row. */
export function hudButton(scene: Scene, area: Rect, texture: string, onPress: () => void, text = ''): GameObjects.Text {
  const image = scene.add.image(0, 0, texture);
  image.setScale(area.width / image.width);
  const words = label(scene, 0, 0, text, 25);
  pressable(scene.add.container(area.x, area.y, [image, words]).setDepth(DEPTH.hud), area, onPress);
  return words;
}

/** The boss's name and HP across the top. */
export class BossPanel {
  private changing: GameObjects.GameObject[] = [];
  private readonly root: GameObjects.Container;

  constructor(
    private readonly scene: Scene,
    area: Rect,
    private readonly fighter: EnemyFighter,
  ) {
    this.root = scene.add
      .container(area.x - area.width / 2, area.y - area.height / 2, [
        scene.add.image(area.width / 2, area.height / 2, 'boss-panel').setDisplaySize(area.width, area.height),
        left(scene, 119, 40, `BOSS: ${ENEMIES[fighter.id].name.toUpperCase()}`, 29, '#ff7a68'),
      ])
      .setDepth(DEPTH.hud);
    this.refresh();
  }

  refresh(): void {
    const { scene, fighter } = this;
    for (const part of this.changing) part.destroy();
    this.changing = [
      left(scene, 119, 73, `${NUMBER.format(fighter.hp)} / ${NUMBER.format(fighter.maxHp)}`, 29),
      bar(scene, 32, 108, 628, 18, fighter.hp / fighter.maxHp, 0xe8483c),
    ];
    this.root.add(this.changing);
  }

  destroy(): void {
    this.root.destroy();
  }
}
