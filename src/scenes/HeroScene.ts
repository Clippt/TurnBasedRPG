import { Scene } from 'phaser';
import { DORRAN, NEW_HERO, STAT_BAR_MAX, type Stats } from '../heroes';
import { WIDTH, heroLayout, type Rect } from '../layout';
import { bar } from '../ui/bar';
import { hero } from '../ui/hero';
import { openPage } from '../ui/page';
import { pressable } from '../ui/press';
import { GOLD, MUTED, NUMBER, left } from '../ui/text';

const NAVY = 0x121b28;
const STATS: readonly { key: keyof Stats; name: string; color: number }[] = [
  { key: 'hp', name: 'HP', color: 0x6fce5a },
  { key: 'attack', name: 'Attack', color: 0xe8604c },
  { key: 'defense', name: 'Defense', color: 0x4fa8ea },
];

export class HeroScene extends Scene {
  constructor() {
    super('Hero');
  }

  create(): void {
    const height = openPage(this);
    const layout = heroLayout(height);
    this.addArena(height, layout.feetY);
    hero(this, WIDTH / 2, layout.feetY, 0.44);

    const { back } = layout;
    pressable(this.add.container(back.x, back.y, [this.add.image(0, 0, 'button-back')]), back, () => this.scene.start('Home'));
    left(this, 114, back.y, 'HERO', 42, GOLD).setShadow(0, 3, '#0b1219', 6, false, true);

    this.addInfo(layout.info);
    this.addBurst(layout.burst);
  }

  /** The Home arena, moved up so its stone circle stays under the feet, fading into the page colour. */
  private addArena(height: number, feetY: number): void {
    const arena = this.add.image(WIDTH / 2, feetY - 14, 'bg-home');
    arena.setScale(Math.max(WIDTH / arena.width, (2 * feetY) / arena.height));
    const shade = this.add.graphics();
    shade.fillGradientStyle(NAVY, NAVY, NAVY, NAVY, 0, 0, 1, 1).fillRect(0, feetY - 60, WIDTH, 150);
    shade.fillStyle(NAVY).fillRect(0, feetY + 90, WIDTH, height - feetY - 90);
  }

  private addInfo({ x, y, width, height }: Rect): void {
    this.add.image(x, y, 'panel-earth');
    const start = x - width / 2 + 36;
    const end = x + width / 2 - 36;
    const top = y - height / 2;

    this.add.image(start + 30, top + 58, 'element-earth').setDisplaySize(64, 64);
    left(this, start + 76, top + 44, DORRAN.name, 46);
    left(this, start + 76, top + 82, `${DORRAN.element} • ${DORRAN.role}`, 25, GOLD);

    const { level, exp, nextLevelExp } = NEW_HERO;
    left(this, end, top + 42, `Lv. ${level}`, 40, GOLD).setOrigin(1, 0.5);
    left(this, end, top + 80, `EXP ${NUMBER.format(exp)} / ${NUMBER.format(nextLevelExp)}`, 24, MUTED).setOrigin(1, 0.5);
    bar(this, start, top + 122, end - start, 14, exp / nextLevelExp, 0xe9b04f);
    this.add.graphics().fillStyle(0xc99a55, 0.45).fillRect(start, top + 156, end - start, 2);

    STATS.forEach(({ key, name, color }, i) => {
      const rowY = top + 204 + i * 68;
      left(this, start, rowY, name, 30, '#e8e1d6');
      left(this, start + 230, rowY, NUMBER.format(DORRAN.base[key]), 32).setOrigin(1, 0.5);
      bar(this, start + 260, rowY, end - start - 260, 22, DORRAN.base[key] / STAT_BAR_MAX[key], color);
    });
  }

  private addBurst({ x, y, width, height }: Rect): void {
    this.add.image(x, y, 'panel-earth-small');
    const start = x - width / 2 + 36;
    const top = y - height / 2;
    left(this, start, top + 42, 'BURST', 32, GOLD);
    left(this, start, top + 74, DORRAN.burst, 28)
      .setOrigin(0)
      .setWordWrapWidth(width - 170);
  }
}
