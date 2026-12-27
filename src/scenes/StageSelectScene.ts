import { Scene, type GameObjects } from 'phaser';
import { MAX_ENERGY, loadEnergy, nextEnergyIn, spendEnergy } from '../energy';
import { WIDTH, stageSelectLayout, type Rect, type StageSelectLayout } from '../layout';
import { loadCleared, lockedBy } from '../progress';
import { CHAPTER, STAGES, progressLabel, type Stage } from '../stages';
import { TEAM_SIZE, loadTeam } from '../team';
import { pressable } from '../ui/press';
import { GOLD, MUTED, label, left } from '../ui/text';
import { dialog } from '../ui/dialog';
import { openPage } from '../ui/page';
import { toast } from '../ui/toast';

const RED = '#f0705f';

export class StageSelectScene extends Scene {
  constructor() {
    super('StageSelect');
  }

  create(): void {
    const height = openPage(this);
    const layout = stageSelectLayout(height);

    this.add.image(WIDTH / 2, height / 2, 'bg-stage');
    this.addHeader(layout);
    const cleared = loadCleared();
    this.addMap(layout.map, cleared.size);
    STAGES.forEach((stage, i) => {
      const area = layout.cards[i];
      if (area) this.addCard(stage, area, cleared.has(stage.id), lockedBy(stage.id, cleared));
    });
    this.addTeam(layout);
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
    this.imageButton(back, 'button-back', '', 0, () => this.scene.start('Home'));
    left(this, 114, headerY - 16, 'STAGE SELECT', 42, GOLD);
    left(this, 114, headerY + 22, CHAPTER, 20, MUTED);
    this.addEnergy(headerY);
  }

  private addEnergy(y: number): void {
    const end = WIDTH - 18;
    const amount = left(this, end - 18, y, `${MAX_ENERGY}/${MAX_ENERGY}`, 27).setOrigin(1, 0.5).setDepth(1);
    const name = left(this, amount.x - amount.width - 8, y, 'Energy', 23, MUTED).setOrigin(1, 0.5).setDepth(1);
    const start = name.x - name.width - 50;
    const pill = this.add.graphics();
    pill.fillStyle(0x1b2838).fillRoundedRect(start, y - 26, end - start, 52, 26);
    pill.lineStyle(2, 0x4a6076).strokeRoundedRect(start, y - 26, end - start, 52, 26);
    this.add.image(start + 28, y, 'icon-energy');

    const next = label(this, (start + end) / 2, y + 40, '', 18, { color: MUTED });
    const refresh = () => {
      const energy = loadEnergy();
      const time = nextEnergyIn(energy);
      amount.setText(`${energy.amount}/${MAX_ENERGY}`);
      next.setText(time ? `+1 in ${time}` : '');
    };
    refresh();
    this.time.addEvent({ delay: 1000, loop: true, callback: refresh });
  }

  /** Says what the battle costs before it starts. */
  private confirm(stage: Stage): void {
    const { amount } = loadEnergy();
    const cost = stage.energy;
    if (amount < cost) {
      const window = dialog(this, 'LOW ENERGY', `Stage ${stage.id} needs ${cost} Energy, you have ${amount}\nEnergy comes back over time`, [
        { text: 'OK', skin: 'gold', onPress: () => window.destroy() },
      ]);
      return;
    }
    const window = dialog(this, `STAGE ${stage.id}`, `This battle uses ${cost} Energy\nEnergy after: ${amount - cost}/${MAX_ENERGY}`, [
      {
        text: 'Challenge',
        skin: 'gold',
        onPress: () => {
          if (spendEnergy(cost)) this.scene.start('Battle', { stageId: stage.id });
        },
      },
      { text: 'Cancel', skin: 'steel', onPress: () => window.destroy() },
    ]);
  }

  private addMap({ x, y }: Rect, cleared: number): void {
    this.add.image(x, y, 'chapter-map');
    const shadow = { stroke: '#101820', strokeThickness: 5 };
    [150, 361, 572].forEach((nameX, i) => {
      const stage = STAGES[i];
      if (!stage) return;
      label(this, nameX, y + 30, stage.name, 25, shadow);
      if (stage.boss) label(this, nameX, y + 52, '(BOSS)', 20, { ...shadow, color: RED });
    });
    const [title, status] = progressLabel(cleared, STAGES.length);
    const first = left(this, 0, y + 84, title, 24, MUTED);
    const second = left(this, 0, y + 84, status, 24, GOLD);
    first.x = x - (first.width + second.width) / 2;
    second.x = first.x + first.width;
  }

  private addCard(stage: Stage, area: Rect, cleared: boolean, lock: Stage | undefined): void {
    const top = area.y - area.height / 2;
    const bottom = area.y + area.height / 2;
    const x = area.x - area.width / 2 + 24;
    // The textures keep room for shadows: 8 px all round, and 40 px above the boss card for its crest.
    const card = this.add.image(area.x, stage.boss ? top - 40 : top - 8, stage.card).setOrigin(0.5, 0);
    const details = this.children.length;

    const titleY = top + (stage.boss ? 40 : 32);
    const name = left(this, x, titleY, `STAGE ${stage.id} - ${stage.name.toUpperCase()}`, 31);
    // Without the CLEAR badge the details move up into its place.
    const detailY = top + (stage.boss ? 116 : cleared ? 112 : 76);
    left(this, x, detailY, `Cost: ${stage.energy} Energy • Difficulty: ${stage.difficulty}`, 22, MUTED);
    if (stage.boss) {
      label(this, area.x, top + 1, 'BOSS CHALLENGE', 23, { color: '#ff9a86' });
      left(this, name.x + name.width + 8, titleY, '[BOSS]', 31, RED);
      this.add.image(x + 14, top + 79, 'boss-skull').setScale(0.9);
      const boss = left(this, x + 36, top + 79, `BOSS: ${stage.boss.toUpperCase()}`, 24, RED);
      if (cleared) this.addClearBadge(boss.x + boss.width + 14, top + 79);
    } else if (cleared) {
      this.addClearBadge(x, top + 73);
    }

    const rowY = bottom - (stage.boss ? 45 : 33);
    this.add.image(x + 57, rowY, 'chip');
    const exp = left(this, x + 10, rowY, 'EXP', 22, GOLD);
    left(this, exp.x + exp.width + 6, rowY, `+${stage.exp}`, 24);
    this.add.image(x + 180, rowY, 'chip');
    this.add.image(x + 146, rowY, 'icon-coin').setScale(0.75);
    left(this, x + 166, rowY, `+${stage.coins}`, 24);

    if (lock) {
      card.setTint(0x59626e);
      for (const part of this.children.list.slice(details)) (part as GameObjects.Image | GameObjects.Text).setAlpha(0.5);
      this.addLockedButton(596, rowY, lock);
      return;
    }
    this.imageButton({ x: 586, y: rowY, width: 200, height: 88 }, 'button-challenge', 'CHALLENGE', 27, () => this.confirm(stage));
  }

  /** Takes the place of CHALLENGE. Tapping it says which stage to win first. */
  private addLockedButton(x: number, y: number, lock: Stage): void {
    const icon = this.add.graphics();
    icon.lineStyle(4, 0xc3ced9).beginPath().arc(-48, -5, 7, Math.PI, 0).strokePath();
    icon.fillStyle(0xc3ced9).fillRoundedRect(-59, -5, 22, 17, 4);
    icon.fillStyle(0x1f3044).fillCircle(-48, 3, 3);
    const parts = [this.add.image(0, 0, 'button-dark'), icon, label(this, 14, 0, 'LOCKED', 25, { color: '#c3ced9' })];
    const area = { x, y, width: 160, height: 88 };
    pressable(this.add.container(x, y, parts), area, () => toast(this, `Clear Stage ${lock.id} first`));
  }

  private addClearBadge(x: number, y: number): void {
    this.add.image(x + 60, y, 'badge-clear').setScale(0.9);
    left(this, x + 41, y, 'CLEAR', 22, GOLD);
  }

  private addTeam({ team: teamBar, editTeam }: StageSelectLayout): void {
    const { y } = teamBar;
    const bar = this.add.graphics();
    bar.fillStyle(0x1d2a39).fillRect(0, y - teamBar.height / 2, WIDTH, teamBar.height);
    bar.fillStyle(0x4a6076).fillRect(0, y - teamBar.height / 2, WIDTH, 2).fillRect(0, y + teamBar.height / 2 - 2, WIDTH, 2);

    left(this, 20, y, 'Active Team:', 24);
    const team = loadTeam();
    for (let i = 0; i < TEAM_SIZE; i++) {
      const slotX = 196 + i * 78;
      this.add.image(slotX, y, 'team-slot').setScale(0.8);
      const id = team[i];
      if (id) this.add.image(slotX, y, `portrait-${id}`).setScale(0.365);
    }
    this.imageButton(editTeam, 'button-dark', 'EDIT TEAM', 25, () => this.scene.start('Team', { from: 'StageSelect' }), 0, '#ffffff');
  }
}
