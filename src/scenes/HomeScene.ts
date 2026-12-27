import { Scene, type GameObjects } from 'phaser';
import { HEROES, NEW_HERO, type HeroId } from '../heroes';
import { WIDTH, homeLayout, homeSpots, type HomeLayout, type Rect, type Spot } from '../layout';
import { SAMPLE_PLAYER } from '../sample';
import { CHAPTER_SHORT, nextStage } from '../stages';
import { TEAM_SIZE, loadTeam, teamPower, type Team } from '../team';
import { bar } from '../ui/bar';
import { hero } from '../ui/hero';
import { openPage } from '../ui/page';
import { pressable } from '../ui/press';
import { GOLD, MUTED, NUMBER, label, left } from '../ui/text';
import { toast } from '../ui/toast';

/** Middle of each entry in the menu picture. Home is first and already open. */
const MENU = [
  { name: 'Story', x: 278 },
  { name: 'Shop', x: 439 },
  { name: 'Quests', x: 600 },
];

export class HomeScene extends Scene {
  constructor() {
    super('Home');
  }

  create(): void {
    const height = openPage(this);
    const layout = homeLayout(height);
    const team = loadTeam();
    const leader = team[0] ?? 'dorran';
    const spots = homeSpots(team.length, height);

    this.addBackground(height, (spots[0]?.feetY ?? height / 2) - 40);
    this.addTopBar(layout.barY, leader);
    this.addTeamPanel(layout.team, team);
    this.addHeroes(team, spots);
    this.addButtons(layout, team, leader);
    this.addMenu(layout.menu, height);
  }

  /** Covers the screen with the arena, its stone circle (the middle of the picture) at `centerY`. */
  private addBackground(height: number, centerY: number): void {
    const picture = this.add.image(WIDTH / 2, centerY, 'bg-home');
    const reach = 2 * Math.max(centerY, height - centerY);
    picture.setScale(Math.max(WIDTH / picture.width, reach / picture.height));
  }

  private addTopBar(y: number, leader: HeroId): void {
    const { level, levelProgress, coins, gems } = SAMPLE_PLAYER;
    const strip = this.add.graphics();
    strip.fillStyle(0x1b2534, 0.94).fillRect(0, 0, WIDTH, y + 46);
    strip.fillStyle(0x5b7288).fillRect(0, y + 44, WIDTH, 2);
    strip.fillStyle(0x5b7288, 0.6).fillRect(248, y - 26, 2, 52).fillRect(464, y - 26, 2, 52);

    this.add.image(124, y, 'player-plate').setDisplaySize(238, 72);
    this.add.image(40, y, `portrait-${leader}`).setDisplaySize(56, 56);
    left(this, 80, y - 10, `Player Lv. ${level}`, 23);
    bar(this, 80, y + 12, 130, 9, levelProgress, 0xe9b04f);

    label(this, 356, y - 15, CHAPTER_SHORT[0], 21, { color: MUTED });
    label(this, 356, y + 12, CHAPTER_SHORT[1], 26);

    let end = WIDTH - 10;
    for (const [icon, amount] of [['icon-gem', gems], ['icon-coin', coins]] as const) {
      const text = left(this, end - 12, y, NUMBER.format(amount), 23).setOrigin(1, 0.5).setDepth(1);
      const width = text.width + 52;
      const pill = this.add.graphics();
      pill.fillStyle(0x101824).fillRoundedRect(end - width, y - 19, width, 38, 19);
      pill.lineStyle(2, 0x5b7288).strokeRoundedRect(end - width, y - 19, width, 38, 19);
      this.add.image(end - width + 21, y, icon).setDisplaySize(28, 28);
      end -= width + 8;
    }
  }

  private addTeamPanel({ x, y }: Rect, team: Team): void {
    this.add.image(x, y, 'team-panel').setScale(0.5);
    const count = label(this, 0, y - 36, `ACTIVE TEAM (${team.length}/${TEAM_SIZE})`, 22).setOrigin(0, 0.5);
    const power = left(this, 0, y - 36, ` • Team Power: ${NUMBER.format(teamPower(team))}`, 22, GOLD);
    count.x = x - (count.width + power.width) / 2;
    power.x = count.x + count.width;
    team.forEach((id, i) => this.add.image(x - 107 + i * 71, y + 16, `portrait-${id}`).setDisplaySize(62, 62));
  }

  /** The team in the arena. Heroes at the back are drawn first, name tags last. */
  private addHeroes(team: Team, spots: Spot[]): void {
    const standing = team.flatMap((id, i) => {
      const spot = spots[i];
      return spot ? [{ id, spot, leads: i === 0 }] : [];
    });
    for (const { id, spot, leads } of [...standing].sort((a, b) => a.spot.feetY - b.spot.feetY)) {
      const { x, feetY, scale } = spot;
      if (leads) this.add.image(x, feetY - 96, 'magic-circle').setDisplaySize(420, 290);
      else this.add.graphics().fillStyle(0x0b121b, 0.4).fillEllipse(x, feetY - 6, 560 * scale, 110 * scale);
      hero(this, id, x, feetY, scale);
    }
    const tagScale = team.length > 2 ? 0.8 : 1; // three or more stand close together
    for (const { id, spot, leads } of standing) {
      this.addTag(id, spot.x, spot.feetY - HEROES[id].artHeight * spot.scale - 34, tagScale, leads);
    }
  }

  private addTag(id: HeroId, x: number, y: number, scale: number, leads: boolean): void {
    // The leader's tag has the word LEADER above the name, so its name sits lower in the picture.
    const tag = this.add.image(0, leads ? -11 : 0, leads ? 'tag-leader' : `tag-${HEROES[id].element.toLowerCase()}`);
    tag.setScale(0.5);
    const text = label(this, 20, 0, `${HEROES[id].name} • Lv. ${NEW_HERO.level}`, 22);
    text.setScale(Math.min(1, 144 / text.width)); // long names shrink to fit the tag
    this.add.container(x, y, [tag, text]).setScale(scale);
  }

  private addButtons({ play, editTeam, hero: heroButton }: HomeLayout, team: Team, leader: HeroId): void {
    const stage = nextStage(SAMPLE_PLAYER.stars);
    const shadow = { stroke: '#7a460e', strokeThickness: 8 };
    const parts: GameObjects.GameObject[] = [this.add.image(0, 0, 'button-play').setScale(0.5)];
    parts.push(label(this, 0, stage ? -17 : 0, 'PLAY', 52, { color: '#fff6d6', ...shadow }));
    if (stage) parts.push(label(this, 0, 27, `Stage ${stage.id}: ${stage.name}`, 25, { color: '#ffe9b8' }));
    pressable(this.add.container(play.x, play.y, parts), play, () => this.scene.start('StageSelect'));

    this.steelButton(editTeam, 'icon-team', `Edit Team (${team.length}/${TEAM_SIZE})`, () => this.scene.start('Team', { from: 'Home' }));
    this.steelButton(heroButton, 'icon-helmet', 'Hero', () => this.scene.start('Hero', { id: leader }));
  }

  private steelButton(area: Rect, icon: string, text: string, onPress: () => void): void {
    const frame = this.add.image(0, 0, 'button-steel').setDisplaySize(area.width + 14, area.height + 14);
    const picture = this.add.image(0, 0, icon).setScale(0.62);
    const words = label(this, 0, 0, text, 28);
    const width = picture.displayWidth + 12 + words.width;
    picture.x = -width / 2 + picture.displayWidth / 2;
    words.x = width / 2 - words.width / 2;
    pressable(this.add.container(area.x, area.y, [frame, picture, words]), area, onPress);
  }

  private addMenu({ x, y, width, height }: Rect, pageBottom: number): void {
    this.add.graphics().fillStyle(0x121b28, 0.9).fillRect(0, y, WIDTH, pageBottom - y);
    this.add.image(x, y, 'home-menu').setDisplaySize(width, height + 13);
    for (const { name, x: center } of MENU) {
      const area = { x: center, y, width: 156, height: 100 };
      pressable(this.add.container(area.x, area.y), area, () => toast(this, `${name} is coming soon`));
    }
  }
}
