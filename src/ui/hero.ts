import { Scenes, type GameObjects, type Scene } from 'phaser';
import { HEROES, type HeroId } from '../heroes';
import { HERO_HEIGHT, HERO_WIDTH, idleOffset } from '../idle';

const COLUMNS = 40;
const ROWS = 46;
/** The middle of the hero's feet in the picture. */
const FEET = { x: 416, y: 912 };

/** A hero standing at (x, feetY) with the idle animation playing. */
export function hero(scene: Scene, id: HeroId, x: number, feetY: number, scale: number): GameObjects.Mesh2D {
  const points: { x: number; y: number }[] = [];
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row <= ROWS; row++) {
    for (let column = 0; column <= COLUMNS; column++) {
      const u = column / COLUMNS;
      const v = row / ROWS;
      points.push({ x: u * HERO_WIDTH, y: HERO_HEIGHT - (1 - v) * HEROES[id].artHeight });
      vertices.push(0, 0, u, v);
      if (row === ROWS || column === COLUMNS) continue;
      const a = row * (COLUMNS + 1) + column;
      const below = a + COLUMNS + 1;
      indices.push(a, below, a + 1, 0, below, a + 1, below + 1, 0);
    }
  }

  const mesh = scene.add.mesh2d(x, feetY, id, vertices, indices, true).setScale(scale);
  const move = (time: number) => {
    points.forEach((point, i) => {
      const { dx, dy } = idleOffset(point.x, point.y, time, HEROES[id].gear);
      vertices[i * 4] = point.x + dx - FEET.x;
      vertices[i * 4 + 1] = point.y + dy - FEET.y;
    });
  };
  move(0);
  scene.events.on(Scenes.Events.UPDATE, move);
  scene.events.once(Scenes.Events.SHUTDOWN, () => scene.events.off(Scenes.Events.UPDATE, move));
  return mesh;
}
