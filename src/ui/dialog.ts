import type { GameObjects, Scene } from 'phaser';
import { WIDTH } from '../layout';
import { DEPTH } from './battle/effects';
import { button } from './button';
import { pageHeight } from './page';
import { GOLD, MUTED, label } from './text';

export interface Choice {
  text: string;
  skin: 'gold' | 'steel';
  onPress: () => void;
}

/** A panel over the page that must be answered. `note` can have two lines. */
export function dialog(scene: Scene, title: string, note: string, choices: Choice[]): GameObjects.Container {
  const height = pageHeight(scene);
  const extra = note.includes('\n') ? 34 : 0;
  const boxHeight = 210 + extra + choices.length * 116;
  const top = -boxHeight / 2;
  const shade = scene.add.rectangle(0, 0, WIDTH, height, 0x060a10, 0.7).setInteractive();
  const box = scene.add.graphics();
  box.fillStyle(0x1b2736, 0.98).fillRoundedRect(-290, top, 580, boxHeight, 24);
  box.lineStyle(3, 0xe9b04f, 0.9).strokeRoundedRect(-290, top, 580, boxHeight, 24);
  const parts = [shade, box, label(scene, 0, top + 72, title, 62, { color: GOLD }), label(scene, 0, top + 136 + extra / 2, note, 26, { color: MUTED, align: 'center', lineSpacing: 6 })];
  const root = scene.add.container(WIDTH / 2, height / 2, parts).setDepth(DEPTH.dialog);
  choices.forEach(({ text, skin, onPress }, i) => {
    root.add(button(scene, { x: 0, y: top + 228 + extra + i * 116, width: 420, height: 92 }, text, skin, onPress));
  });
  return root;
}
