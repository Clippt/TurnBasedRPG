import { Scene } from 'phaser';
import { HEROES, HERO_IDS, elementIcon, NEW_HERO, STAT_BAR_MAX, type Hero, type HeroId, type Stats } from '../heroes';
import { WIDTH, heroLayout, type HeroLayout, type Rect } from '../layout';
import { arena } from '../ui/arena';
import { bar } from '../ui/bar';
import { header } from '../ui/header';
import { hero } from '../ui/hero';
import { openPage } from '../ui/page';
import { pressable } from '../ui/press';
import { GOLD, MUTED, NUMBER, label, left } from '../ui/text';
import type { TeamSceneData } from './TeamScene';

const STATS: readonly { key: keyof Stats; name: string; color: number }[] = [
  { key: 'hp', name: 'HP', color: 0x6fce5a },
  { key: 'attack', name: 'Attack', color: 0xe8604c },
  { key: 'defense', name: 'Defense', color: 0x4fa8ea },
];

export interface HeroSceneData {
  id: HeroId;
  /** Set when opened from Edit Team, so Back returns there with unsaved changes intact. */
  team?: TeamSceneData;
}

export class HeroScene extends Scene {
  constructor() {
    super('Hero');
  }

  create({ id, team }: HeroSceneData): void {
    const height = openPage(this);
    const layout = heroLayout(height);
    arena(this, height, layout.feetY);
    hero(this, id, WIDTH / 2, layout.feetY, 0.44);

    header(this, layout.back, 'HERO', () => (team ? this.scene.start('Team', team) : this.scene.start('Home')));
    this.addArrows(id, team, layout.arrows);
    this.addInfo(HEROES[id], layout.info);
    this.addBurst(HEROES[id], layout.burst);
  }

  /** Steps through the owned heroes, going round at both ends. */
  private addArrows(id: HeroId, team: TeamSceneData | undefined, [previous, next]: HeroLayout['arrows']): void {
    const step = (by: number) => () => {
      const other = HERO_IDS[(HERO_IDS.indexOf(id) + by + HERO_IDS.length) % HERO_IDS.length];
      if (other) this.scene.restart({ id: other, team } satisfies HeroSceneData);
    };
    for (const [area, sign, by] of [[previous, '‹', -1], [next, '›', 1]] as const) {
      const parts = [this.add.image(0, 0, 'team-slot'), label(this, 0, -5, sign, 56, { color: GOLD })];
      pressable(this.add.container(area.x, area.y, parts), area, step(by));
    }
  }

  private addInfo(who: Hero, { x, y, width, height }: Rect): void {
    this.add.image(x, y, `panel-${who.element.toLowerCase()}`);
    const start = x - width / 2 + 36;
    const end = x + width / 2 - 36;
    const top = y - height / 2;

    this.add.image(start + 30, top + 58, elementIcon(who)).setDisplaySize(64, 64);
    left(this, start + 76, top + 44, who.name, 46);
    left(this, start + 76, top + 82, `${who.element} • ${who.role}`, 25, GOLD);

    const { level, exp, nextLevelExp } = NEW_HERO;
    left(this, end, top + 42, `Lv. ${level}`, 40, GOLD).setOrigin(1, 0.5);
    left(this, end, top + 80, `EXP ${NUMBER.format(exp)} / ${NUMBER.format(nextLevelExp)}`, 24, MUTED).setOrigin(1, 0.5);
    bar(this, start, top + 122, end - start, 14, exp / nextLevelExp, 0xe9b04f);
    this.add.graphics().fillStyle(0xc99a55, 0.45).fillRect(start, top + 156, end - start, 2);

    STATS.forEach(({ key, name, color }, i) => {
      const rowY = top + 204 + i * 68;
      left(this, start, rowY, name, 30, '#e8e1d6');
      left(this, start + 230, rowY, NUMBER.format(who.base[key]), 32).setOrigin(1, 0.5);
      bar(this, start + 260, rowY, end - start - 260, 22, who.base[key] / STAT_BAR_MAX[key], color);
    });
  }

  private addBurst(who: Hero, { x, y, width, height }: Rect): void {
    this.add.image(x, y, `panel-${who.element.toLowerCase()}-small`);
    const start = x - width / 2 + 36;
    const top = y - height / 2;
    left(this, start, top + 42, 'BURST', 32, GOLD);
    left(this, start, top + 74, who.burst, 28)
      .setOrigin(0)
      .setWordWrapWidth(width - 170);
  }
}
