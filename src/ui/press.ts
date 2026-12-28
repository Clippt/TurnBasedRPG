import { Geom, type GameObjects } from 'phaser';
import type { Rect } from '../layout';

const HOLD_TIME = 450;

/**
 * Makes a container press like a button. It fires on release, and only if the finger is still on it.
 * With `onHold`, keeping the finger down does that instead.
 */
export function pressable(target: GameObjects.Container, area: Rect, onPress: () => void, onHold?: () => void): void {
  let down = false;
  let timer = 0;
  const release = () => {
    down = false;
    window.clearTimeout(timer);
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
    if (onHold) {
      // A browser timer, because Phaser's clock runs slow when frames drop.
      timer = window.setTimeout(() => {
        release();
        onHold();
      }, HOLD_TIME);
    }
  });
  target.on('pointerout', release);
  target.once('destroy', () => window.clearTimeout(timer));
  target.on('pointerup', () => {
    if (!down) return;
    release();
    onPress();
  });
}
