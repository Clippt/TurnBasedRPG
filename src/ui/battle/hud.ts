import type { GameObjects, Scene } from 'phaser';
import type { EnemyFighter } from '../../battle';
import { ENEMIES } from '../../enemies';
import type { Rect } from '../../layout';
import { bar } from '../bar';
import { button } from '../button';
import { pageHeight } from '../page';
import { pressable } from '../press';
import { GOLD, MUTED, NUMBER, label, left } from '../text';
import { WIDTH } from '../../layout';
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

export interface Choice {
  text: string;
  skin: 'gold' | 'steel';
  onPress: () => void;
}

/** A panel over the battle that must be answered. */
export function dialog(scene: Scene, title: string, note: string, choices: Choice[]): GameObjects.Container {
  const height = pageHeight(scene);
  const boxHeight = 210 + choices.length * 116;
  const top = -boxHeight / 2;
  const shade = scene.add.rectangle(0, 0, WIDTH, height, 0x060a10, 0.7).setInteractive();
  const box = scene.add.graphics();
  box.fillStyle(0x1b2736, 0.98).fillRoundedRect(-290, top, 580, boxHeight, 24);
  box.lineStyle(3, 0xe9b04f, 0.9).strokeRoundedRect(-290, top, 580, boxHeight, 24);
  const parts = [shade, box, label(scene, 0, top + 72, title, 62, { color: GOLD }), label(scene, 0, top + 136, note, 26, { color: MUTED })];
  const root = scene.add.container(WIDTH / 2, height / 2, parts).setDepth(DEPTH.dialog);
  choices.forEach(({ text, skin, onPress }, i) => {
    root.add(button(scene, { x: 0, y: top + 228 + i * 116, width: 420, height: 92 }, text, skin, onPress));
  });
  return root;
}
