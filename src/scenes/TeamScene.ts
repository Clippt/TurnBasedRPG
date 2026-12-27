import { Scene } from 'phaser';
import { HEROES, HERO_IDS, NEW_HERO, type HeroId } from '../heroes';
import { WIDTH, teamLayout, type Rect, type TeamLayout } from '../layout';
import { TEAM_SIZE, loadTeam, saveTeam, setLeader, teamPower, toggleHero, type Team } from '../team';
import { arena } from '../ui/arena';
import { button } from '../ui/button';
import { header } from '../ui/header';
import { hero } from '../ui/hero';
import { openPage } from '../ui/page';
import { pressable } from '../ui/press';
import { GOLD, MUTED, NUMBER, label, left } from '../ui/text';
import { toast } from '../ui/toast';

export interface TeamSceneData {
  /** The page to go back to. */
  from: 'Home' | 'StageSelect';
  /** Changes that are not saved yet. Without it the page opens with the saved team. */
  draft?: Team;
}

export class TeamScene extends Scene {
  private from: TeamSceneData['from'] = 'Home';
  private draft: Team = [];

  constructor() {
    super('Team');
  }

  create({ from, draft }: TeamSceneData): void {
    this.from = from;
    this.draft = draft ?? loadTeam();

    const height = openPage(this);
    const layout = teamLayout(height);
    arena(this, height, layout.feetY);
    header(this, layout.back, 'EDIT TEAM', () => this.scene.start(this.from));
    this.addTeam(layout);
    this.addList(layout);

    const ready = this.draft.length > 0;
    button(this, layout.save, 'SAVE TEAM', 'gold', () => {
      if (!ready) return toast(this, 'Add at least one hero first');
      saveTeam(this.draft);
      this.scene.start(this.from);
    }).setAlpha(ready ? 1 : 0.45);
  }

  private change(draft: Team): void {
    this.scene.restart({ from: this.from, draft } satisfies TeamSceneData);
  }

  private toggle(id: HeroId): void {
    this.change(toggleHero(this.draft, id));
  }

  private showDetail(id: HeroId): void {
    this.scene.start('Hero', { id, from: 'Team', team: { from: this.from, draft: this.draft } });
  }

  private addTeam({ slots, leaders, feetY, summaryY }: TeamLayout): void {
    slots.forEach((slot, i) => {
      const id = this.draft[i];
      const ring = this.add.graphics();
      ring.fillStyle(0x0b121b, id ? 0.45 : 0.35).fillEllipse(slot.x, feetY - 4, 142, 40);
      ring.lineStyle(3, id ? 0xe9b04f : 0xc3ccd6, id ? 0.9 : 0.4).strokeEllipse(slot.x, feetY - 4, 142, 40);
      label(this, slot.x, feetY + 40, id ? HEROES[id].name : 'Empty', 25, { color: id ? '#ffffff' : MUTED });
      if (!id) return;

      hero(this, id, slot.x, feetY, 0.235);
      const area = this.add.container(slot.x, slot.y);
      pressable(area, slot, () => this.toggle(id), () => this.showDetail(id));
      const place = leaders[i];
      if (place) this.addLeaderControl(id, place, i === 0);
    });

    const power = left(this, 0, summaryY, `Team Power ${NUMBER.format(teamPower(this.draft))}`, 28, GOLD);
    power.x = WIDTH - 36 - power.width;
    left(this, 36, summaryY, `Team ${this.draft.length}/${TEAM_SIZE}`, 28);
  }

  private addLeaderControl(id: HeroId, area: Rect, leads: boolean): void {
    const pill = this.add.graphics();
    pill.fillStyle(leads ? 0xf3d08a : 0x26364a, leads ? 1 : 0.95).fillRoundedRect(-74, -20, 148, 40, 20);
    pill.lineStyle(2, leads ? 0xfff3d1 : 0xe9b04f).strokeRoundedRect(-74, -20, 148, 40, 20);
    const text = label(this, 0, 0, leads ? 'LEADER' : 'SET LEADER', 21, { color: leads ? '#2a1c08' : GOLD });
    const control = this.add.container(area.x, area.y, [pill, text]);
    if (!leads) pressable(control, area, () => this.change(setLeader(this.draft, id)));
  }

  private addList({ list, cards }: TeamLayout): void {
    const top = list.y - list.height / 2;
    this.add.image(list.x, list.y, 'panel-list');
    left(this, 54, top + 42, 'HEROES', 30, GOLD);
    left(this, WIDTH - 54, top + 42, 'Tap to add or remove • Hold for details', 21, MUTED).setOrigin(1, 0.5);
    cards.forEach((card, i) => {
      const id = HERO_IDS[i];
      if (id) this.addCard(id, card);
      else this.addEmptyCard(card);
    });
  }

  private addCard(id: HeroId, card: Rect): void {
    const inTeam = this.draft.includes(id);
    const { width, height } = card;
    const frame = this.add.graphics();
    frame.fillStyle(0x141d29).fillRoundedRect(-width / 2, -height / 2, width, height, 14);
    frame.lineStyle(3, inTeam ? 0xe9b04f : 0x5b7288).strokeRoundedRect(-width / 2, -height / 2, width, height, 14);
    const portrait = this.add.image(0, -height / 2 + 72, `card-${id}`).setDisplaySize(132, 132);
    const name = label(this, 0, height / 2 - 43, HEROES[id].name, 25);
    const level = label(this, 0, height / 2 - 17, `Lv. ${NEW_HERO.level}`, 21, { color: GOLD });
    const parts = [frame, portrait, name, level];
    if (inTeam) {
      parts.push(label(this, 0, -height / 2 + 124, 'IN TEAM', 20, { color: '#2a1c08', backgroundColor: '#f3d08a', padding: { x: 10, y: 3 } }));
    }
    pressable(this.add.container(card.x, card.y, parts), card, () => this.toggle(id), () => this.showDetail(id));
  }

  /** A place for a hero that does not exist yet. */
  private addEmptyCard({ x, y, width, height }: Rect): void {
    const frame = this.add.graphics();
    frame.fillStyle(0x0b121b, 0.45).fillRoundedRect(x - width / 2, y - height / 2, width, height, 14);
    frame.lineStyle(2, 0x5b7288, 0.4).strokeRoundedRect(x - width / 2, y - height / 2, width, height, 14);
  }
}
