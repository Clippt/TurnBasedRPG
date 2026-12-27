import { Scene, type GameObjects } from 'phaser';
import { WIDTH, stageSelectLayout, type Rect, type StageSelectLayout } from '../layout';
import { SAMPLE_PLAYER } from '../sample';
import { CHAPTER, STAGES, progressLabel, type Stage } from '../stages';
import { pressable } from '../ui/press';
import { label } from '../ui/text';
import { openPage } from '../ui/page';
import { toast } from '../ui/toast';

const GOLD = '#f3d08a';
const MUTED = '#c3ccd6';
const RED = '#f0705f';
const NUMBER = new Intl.NumberFormat('en-US');

export class StageSelectScene extends Scene {
  constructor() {
    super('StageSelect');
  }

  create(): void {
    const height = openPage(this);
    const layout = stageSelectLayout(height);

    this.add.image(WIDTH / 2, height / 2, 'bg-stage');
    this.addHeader(layout);
    this.addMap(layout.map);
    STAGES.forEach((stage, i) => {
      const area = layout.cards[i];
      if (area) this.addCard(stage, area);
    });
    this.addTeam(layout);
    this.imageButton(layout.proceed, 'button-proceed', 'PROCEED TO BATTLE', 34, () => this.battleSoon());
    this.left(WIDTH / 2, layout.costY, '-5 Energy', 22, MUTED).setOrigin(0.5);
  }

  private battleSoon(): void {
    toast(this, 'Battle is coming soon');
  }

  private left(x: number, y: number, text: string, size: number, color = '#ffffff'): GameObjects.Text {
    return label(this, x, y, text, size, { color }).setOrigin(0, 0.5);
  }

  /** A picture with a label. `area` is the part that reacts to touch, which can be larger than the picture. */
  private imageButton(
    area: Rect,
    texture: string,
    text: string,
    size: number,
    onPress: () => void,
    textX = 0,
    color = '#fff3d1',
  ): void {
    const parts: GameObjects.GameObject[] = [this.add.image(0, 0, texture)];
    if (text) parts.push(label(this, textX, 0, text, size, { color }));
    pressable(this.add.container(area.x, area.y, parts), area, onPress);
  }

  private addHeader({ back, headerY }: StageSelectLayout): void {
    const { level, levelProgress, energy, maxEnergy, coins, gems } = SAMPLE_PLAYER;
    this.imageButton(back, 'button-back', '', 0, () => this.scene.start('Home'));
    this.left(114, headerY - 16, 'STAGE SELECT', 42, GOLD);
    this.left(114, headerY + 22, CHAPTER, 20, MUTED);

    const x = 448;
    const panel = this.add.graphics();
    panel.fillStyle(0x1b2838).fillRoundedRect(x, headerY - 46, 290, 92, 22);
    panel.lineStyle(2, 0x4a6076).strokeRoundedRect(x, headerY - 46, 290, 92, 22);
    panel.fillStyle(0x0b121b).fillRoundedRect(x + 66, headerY - 7, 200, 9, 4);
    panel.fillStyle(0xe9b04f).fillRoundedRect(x + 66, headerY - 7, 200 * levelProgress, 9, 4);
    this.add.image(x + 34, headerY - 14, 'icon-player');
    this.left(x + 66, headerY - 26, `Player Lv. ${level}`, 23, MUTED);
    this.add.image(x + 192, headerY - 26, 'icon-energy').setScale(0.75);
    this.left(x + 206, headerY - 26, `${energy}/${maxEnergy}`, 23);
    this.add.image(x + 82, headerY + 24, 'icon-coin').setScale(0.8);
    this.left(x + 100, headerY + 24, NUMBER.format(coins), 24);
    this.add.image(x + 190, headerY + 24, 'icon-gem').setScale(0.8);
    this.left(x + 208, headerY + 24, NUMBER.format(gems), 24);
  }

  private addMap({ x, y }: Rect): void {
    this.add.image(x, y, 'chapter-map');
    const shadow = { stroke: '#101820', strokeThickness: 5 };
    [150, 361, 572].forEach((nameX, i) => {
      const stage = STAGES[i];
      if (!stage) return;
      label(this, nameX, y + 30, stage.name, 25, shadow);
      if (stage.boss) label(this, nameX, y + 52, '(BOSS)', 20, { ...shadow, color: RED });
    });
    const cleared = STAGES.filter(({ id }) => id in SAMPLE_PLAYER.stars).length;
    const [title, status] = progressLabel(cleared, STAGES.length);
    const first = this.left(0, y + 84, title, 24, MUTED);
    const second = this.left(0, y + 84, status, 24, GOLD);
    first.x = x - (first.width + second.width) / 2;
    second.x = first.x + first.width;
  }

  private addCard(stage: Stage, area: Rect): void {
    const top = area.y - area.height / 2;
    const bottom = area.y + area.height / 2;
    const x = area.x - area.width / 2 + 24;
    // The textures keep room for shadows: 8 px all round, and 40 px above the boss card for its crest.
    this.add.image(area.x, stage.boss ? top - 40 : top - 8, stage.card).setOrigin(0.5, 0);

    const titleY = top + (stage.boss ? 40 : 32);
    const name = this.left(x, titleY, `STAGE ${stage.id} - ${stage.name.toUpperCase()}`, 31);
    const stars = SAMPLE_PLAYER.stars[stage.id];
    // Without the CLEAR badge the details move up into its place.
    const detailY = top + (stage.boss ? 116 : stars ? 112 : 76);
    this.left(x, detailY, `Cost: ${stage.energy} Energy • Difficulty: ${stage.difficulty}`, 22, MUTED);
    if (stage.boss) {
      label(this, area.x, top + 1, 'BOSS CHALLENGE', 23, { color: '#ff9a86' });
      this.left(name.x + name.width + 8, titleY, '[BOSS]', 31, RED);
      this.add.image(x + 14, top + 79, 'boss-skull').setScale(0.9);
      this.left(x + 36, top + 79, `BOSS: ${stage.boss.toUpperCase()}`, 24, RED);
    }

    if (stars) {
      this.add.image(x + 60, top + 73, 'badge-clear').setScale(0.9);
      this.left(x + 41, top + 73, 'CLEAR', 22, GOLD);
      for (let i = 0; i < stars; i++) this.add.image(x + 146 + i * 30, top + 73, 'star');
    }

    const rowY = bottom - (stage.boss ? 45 : 33);
    this.add.image(x + 57, rowY, 'chip');
    const exp = this.left(x + 10, rowY, 'EXP', 22, GOLD);
    this.left(exp.x + exp.width + 6, rowY, `+${stage.exp}`, 24);
    this.add.image(x + 180, rowY, 'chip');
    this.add.image(x + 146, rowY, 'icon-coin').setScale(0.75);
    this.left(x + 166, rowY, `+${stage.coins}`, 24);

    const act = () => this.battleSoon();
    if (stars) this.imageButton({ x: 616, y: rowY, width: 150, height: 88 }, 'button-replay', 'Replay', 25, act, 18, '#ffffff');
    else this.imageButton({ x: 586, y: rowY, width: 200, height: 88 }, 'button-challenge', 'CHALLENGE', 27, act);
  }

  private addTeam({ team, editTeam }: StageSelectLayout): void {
    const { y } = team;
    const bar = this.add.graphics();
    bar.fillStyle(0x1d2a39).fillRect(0, y - team.height / 2, WIDTH, team.height);
    bar.fillStyle(0x4a6076).fillRect(0, y - team.height / 2, WIDTH, 2).fillRect(0, y + team.height / 2 - 2, WIDTH, 2);

    this.left(20, y, 'Active Team:', 24);
    // Dorran is the only hero so far; the other three places stay empty.
    for (let i = 0; i < 4; i++) this.add.image(180 + i * 68, y, 'team-slot').setScale(0.8);
    this.add.image(180, y, 'portrait-dorran').setScale(0.365);
    this.left(426, y - 17, 'Team Power', 21, MUTED);
    this.left(426, y + 14, NUMBER.format(SAMPLE_PLAYER.teamPower), 28, GOLD);
    this.imageButton(editTeam, 'button-dark', 'EDIT TEAM', 25, () => toast(this, 'Edit Team is coming soon'), 0, '#ffffff');
  }
}
