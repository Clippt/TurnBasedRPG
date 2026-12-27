import { Scene, Textures } from 'phaser';
import { WIDTH, homeLayout } from '../layout';
import { button } from '../ui/button';
import { title } from '../ui/text';
import { toast } from '../ui/toast';

export class HomeScene extends Scene {
  constructor() {
    super('Home');
  }

  create(): void {
    const { height } = this.scale;
    const layout = homeLayout(height);

    this.add.image(WIDTH / 2, height / 2, 'bg-home');
    title(this, WIDTH / 2, layout.nameY, 'Dorran', 44);

    const { pedestal } = layout;
    this.add.image(pedestal.x, pedestal.y, 'pedestal').setDisplaySize(pedestal.width, pedestal.height);

    // Nearest filtering and a whole-number scale keep the pixel art crisp.
    this.textures.get('dorran-idle').setFilter(Textures.FilterMode.NEAREST);
    this.add.sprite(WIDTH / 2, layout.feetY, 'dorran-idle').setOrigin(0.5, 1).setScale(5).play('dorran-idle');

    button(this, layout.play, 'PLAY', 'gold', () => this.scene.start('StageSelect'));
    button(this, layout.editTeam, 'Edit Team', 'blue', () => toast(this, 'Edit Team is coming soon'));
    button(this, layout.hero, 'Hero', 'blue', () => toast(this, 'Hero is coming soon'));
  }
}
