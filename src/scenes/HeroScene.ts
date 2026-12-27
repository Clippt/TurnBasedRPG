import { Scene, type GameObjects } from 'phaser';
import {
  ELEMENTS,
  HEROES,
  HERO_IDS,
  NEW_HERO,
  STAT_BAR_MAX,
  elementIcon,
  heroesOf,
  type Element,
  type Hero,
  type HeroId,
  type Stats,
} from '../heroes';
import { WIDTH, heroLayout, type HeroLayout, type Rect } from '../layout';
import { SAMPLE_PLAYER } from '../sample';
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

const ELEMENT_COLORS: Readonly<Record<Element, string>> = {
  Fire: '#ff8a70',
  Water: '#74bdf5',
  Wind: '#7fdc8f',
  Earth: '#e2b274',
};

export interface HeroSceneData {
  id: HeroId;
  /** Shows only heroes of this element in the list. */
  filter?: Element;
  /** Set when opened from Edit Team, so Back returns there with unsaved changes intact. */
  team?: TeamSceneData;
}

export class HeroScene extends Scene {
  private view: HeroSceneData = { id: 'dorran' };

  constructor() {
    super('Hero');
  }

  create(data: HeroSceneData): void {
    this.view = data;
    const { id, team } = data;
    const height = openPage(this);
    const layout = heroLayout(height);
    arena(this, height, layout.hero.feetY);
    this.add.image(layout.hero.x, layout.hero.feetY - 98, 'magic-circle').setDisplaySize(430, 297);
    hero(this, id, layout.hero.x, layout.hero.feetY, 0.42);

    header(this, layout.back, 'HERO', () => (team ? this.scene.start('Team', team) : this.scene.start('Home')));
    this.addPurse(layout.back.y);
    this.addStatus(HEROES[id], layout.status);
    this.addList(layout);
  }

  private show(change: Partial<HeroSceneData>): void {
    this.scene.restart({ ...this.view, ...change } satisfies HeroSceneData);
  }

  private addPurse(y: number): void {
    let end = WIDTH - 22;
    const { gems, coins } = SAMPLE_PLAYER;
    for (const [icon, name, amount] of [['icon-gem', '', gems], ['icon-coin', 'Gold: ', coins]] as const) {
      const text = left(this, end - 16, y, NUMBER.format(amount), 26).setOrigin(1, 0.5).setDepth(1);
      const title = left(this, text.x - text.width, y, name, 26, GOLD).setOrigin(1, 0.5).setDepth(1);
      const width = text.width + title.width + 66;
      this.panel({ x: end - width / 2, y, width, height: 44 }, 22, 0.85);
      this.add.image(end - width + 26, y, icon).setDisplaySize(32, 32);
      end -= width + 12;
    }
  }

  private addStatus(who: Hero, area: Rect): void {
    // The picture has a soft shadow around the panel, so it is a little larger than the panel itself.
    this.add.image(area.x, area.y, 'panel-status').setDisplaySize(area.width * 1.04, area.height * 1.049);
    const start = area.x - area.width / 2 + 20;
    const end = area.x + area.width / 2 - 20;
    const top = area.y - area.height / 2;

    this.add.image(start + 17, top + 40, elementIcon(who)).setDisplaySize(36, 36);
    left(this, start + 42, top + 30, who.name, 27);
    left(this, start + 42, top + 54, `${who.element} • ${who.role}`, 20, GOLD);

    const { level, exp, nextLevelExp } = NEW_HERO;
    left(this, start, top + 80, `Lv. ${level}`, 21);
    left(this, end, top + 80, `EXP ${NUMBER.format(exp)}/${NUMBER.format(nextLevelExp)}`, 20, MUTED).setOrigin(1, 0.5);
    if (exp > 0) bar(this, start, top + 99, end - start, 8, exp / nextLevelExp, 0xe9b04f);

    STATS.forEach(({ key, name, color }, i) => {
      const y = top + 121 + i * 24;
      left(this, start, y, name, 20, MUTED);
      bar(this, start + 72, y, 86, 10, who.base[key] / STAT_BAR_MAX[key], color);
      left(this, end, y, NUMBER.format(who.base[key]), 20).setOrigin(1, 0.5);
    });

    this.addBurst(who, { x: area.x, y: top + 244, width: area.width - 24, height: 96 }, start);
  }

  /** The whole Burst box is the button, so it is easy to hit. */
  private addBurst(who: Hero, area: Rect, start: number): void {
    const x = start - area.x;
    const right = area.width / 2 - 8;
    const pill = this.add.graphics();
    pill.fillStyle(0xe9b04f).fillRoundedRect(right - 74, -48, 74, 28, 14);
    pill.fillStyle(0x2a1c08).fillTriangle(right - 62, -41, right - 62, -27, right - 51, -34);
    const parts = [
      this.add.image(x + 10, -34, 'icon-burst').setDisplaySize(26, 25),
      left(this, x + 28, -34, 'BURST', 20, GOLD),
      pill,
      left(this, right - 46, -34, 'VIEW', 19, '#2a1c08'),
      left(this, x, -20, who.burst, 19).setOrigin(0).setLineSpacing(-3).setWordWrapWidth(area.width - 16),
    ];
    pressable(this.add.container(area.x, area.y, parts), area, () => this.scene.start('Burst', this.view));
  }

  private addList({ list, filters, cards, hintY }: HeroLayout): void {
    const start = list.x - list.width / 2;
    const top = list.y - list.height / 2;
    this.panel(list, 16, 0.96);
    this.add.graphics().fillStyle(0x5b7288, 0.6).fillRect(start, top + 64, list.width, 2);
    left(this, start + 20, top + 32, `Heroes (${HERO_IDS.length}/${cards.length})`, 27);

    [undefined, ...ELEMENTS].forEach((element, i) => {
      const area = filters[i];
      if (area) this.addFilter(element, area);
    });

    const { filter } = this.view;
    const shown = heroesOf(filter);
    cards.forEach((card, i) => {
      const id = shown[i];
      if (id) this.addCard(id, card);
      else this.addEmptyCard(card);
    });
    label(this, list.x, hintY, shown.length ? 'Tap a hero to see their status' : `No ${filter} heroes yet`, 22, { color: MUTED });
  }

  private addFilter(element: Element | undefined, area: Rect): void {
    const parts: GameObjects.GameObject[] = [];
    if (element === this.view.filter) {
      parts.push(this.add.graphics().fillStyle(0x4a5f75).fillRoundedRect(-area.width / 2 + 1, -21, area.width - 2, 42, 21));
    }
    const text = label(this, 14, 0, element ?? 'All', 21);
    const icon = this.add.image(text.x - text.width / 2 - 17, 0, `filter-${(element ?? 'all').toLowerCase()}`);
    parts.push(text, icon.setScale(26 / icon.height));
    pressable(this.add.container(area.x, area.y, parts), area, () => this.show({ filter: element }));
  }

  private addCard(id: HeroId, card: Rect): void {
    const { width, height } = card;
    const who = HEROES[id];
    const active = id === this.view.id;
    const edge = -width / 2;
    const parts: GameObjects.GameObject[] = [
      this.add.image(0, 0, `tall-${id}`).setDisplaySize(width, height),
      left(this, edge + 12, height / 2 - 70, `Lv. ${NEW_HERO.level}`, 20),
      label(this, 0, height / 2 - 45, who.name, 25),
    ];
    const element = left(this, 0, height / 2 - 19, who.element, 20, ELEMENT_COLORS[who.element]);
    const role = left(this, 0, element.y, ` | ${who.role}`, 20, MUTED);
    element.x = -(element.width + role.width) / 2;
    role.x = element.x + element.width;
    parts.push(element, role);

    if (active) {
      const glow = this.add.graphics();
      glow.lineStyle(9, 0xf3d08a, 0.3).strokeRoundedRect(edge - 2, -height / 2 - 2, width + 4, height + 4, 11);
      glow.lineStyle(4, 0xf3d08a).strokeRoundedRect(edge, -height / 2, width, height, 9);
      // The tag's picture has a glow around it; its right edge sits on the card's edge.
      const tag = this.add.image(width / 2 + 5, -height / 2 + 1, 'tag-active').setOrigin(1, 0).setDisplaySize(80, 35);
      parts.push(glow, tag);
    }
    pressable(this.add.container(card.x, card.y, parts), card, () => this.show({ id }));
  }

  /** A place for a hero that does not exist yet. */
  private addEmptyCard({ x, y, width, height }: Rect): void {
    this.add.image(x, y, 'tall-empty').setDisplaySize(width, height).setAlpha(0.45);
  }

  /** Dark glass with a thin edge. */
  private panel({ x, y, width, height }: Rect, radius: number, alpha: number): void {
    const glass = this.add.graphics();
    glass.fillStyle(0x1b2736, alpha).fillRoundedRect(x - width / 2, y - height / 2, width, height, radius);
    glass.lineStyle(2, 0x5b7288, 0.9).strokeRoundedRect(x - width / 2, y - height / 2, width, height, radius);
  }
}
