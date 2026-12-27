import { Scene, Textures } from 'phaser';
import { WIDTH, homeLayout } from '../layout';
import { button } from '../ui/button';
import { label } from '../ui/text';
import { toast } from '../ui/toast';

export class HomeScene extends Scene {
  constructor() {
    super('Home');
  }

  create(): void {
    const { height } = this.scale;
    const layout = homeLayout(height);

    // Cover the screen. The arena's stone circle is at the middle of the picture, so it stays under the hero.
    const background = this.add.image(WIDTH / 2, height / 2, 'bg-home');
    background.setScale(Math.max(WIDTH / background.width, height / background.height));

    const { namePlate } = layout;
    this.add.image(namePlate.x, namePlate.y, 'name-plate');
    this.add.image(namePlate.x - 92, namePlate.y, 'element-earth').setDisplaySize(56, 56);
    label(this, namePlate.x + 26, namePlate.y, 'Dorran', 42);

    // Nearest filtering and a whole-number scale keep the pixel art crisp.
    this.textures.get('dorran-idle').setFilter(Textures.FilterMode.NEAREST);
    this.add.sprite(WIDTH / 2, layout.feetY, 'dorran-idle').setOrigin(0.5, 1).setScale(5).play('dorran-idle');

    button(this, layout.play, 'PLAY', 'gold', () => this.scene.start('StageSelect'));
    button(this, layout.editTeam, 'Edit Team', 'glass', () => toast(this, 'Edit Team is coming soon'));
    button(this, layout.hero, 'Hero', 'glass', () => toast(this, 'Hero is coming soon'));
  }
}
