import { Geom, type GameObjects } from 'phaser';
import type { Rect } from '../layout';

/** Makes a container press like a button. It fires on release, and only if the finger is still on it. */
export function pressable(target: GameObjects.Container, area: Rect, onPress: () => void): void {
  let down = false;
  const release = () => {
    down = false;
    target.setScale(1);
  };
  target.setSize(area.width, area.height);
  target.setInteractive({
    hitArea: new Geom.Rectangle(0, 0, area.width, area.height),
    hitAreaCallback: Geom.Rectangle.Contains,
    useHandCursor: true,
  });
  target.on('pointerdown', () => {
    down = true;
    target.setScale(0.96);
  });
  target.on('pointerout', release);
  target.on('pointerup', () => {
    if (!down) return;
    release();
    onPress();
  });
}
