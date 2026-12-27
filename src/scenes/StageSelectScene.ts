import { Scene } from 'phaser';
import { WIDTH, stageSelectLayout, type Rect } from '../layout';
import { STAGES, stageLabel, type Stage } from '../stages';
import { button } from '../ui/button';
import { pressable } from '../ui/press';
import { label, title } from '../ui/text';
import { toast } from '../ui/toast';

export class StageSelectScene extends Scene {
  constructor() {
    super('StageSelect');
  }

  create(): void {
    const { height } = this.scale;
    const layout = stageSelectLayout(height, STAGES.length);

    this.add.image(WIDTH / 2, height / 2, 'bg-stage');
    title(this, WIDTH / 2, layout.titleY, 'Select Stage');
    button(this, layout.back, 'Back', 'glassSmall', () => this.scene.start('Home'));

    STAGES.forEach((stage, i) => {
      const area = layout.cards[i];
      if (area) this.addCard(stage, area);
    });
  }

  private addCard(stage: Stage, area: Rect): void {
    const image = this.add.image(0, 0, stage.card).setDisplaySize(area.width, area.height);
    const text = label(this, -28, -area.height / 2 + 34, stageLabel(stage), 45, {
      color: '#34261a',
      lineSpacing: -2,
    }).setOrigin(0);
    const card = this.add.container(area.x, area.y, [image, text]);
    pressable(card, area, () => toast(this, `Stage ${stage.id} is coming soon`));
  }
}
