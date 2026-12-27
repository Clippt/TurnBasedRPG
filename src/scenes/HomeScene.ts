import { Scene } from 'phaser';
import { WIDTH, homeLayout } from '../layout';
import { button } from '../ui/button';
import { label } from '../ui/text';
import { openPage } from '../ui/page';
import { toast } from '../ui/toast';

export class HomeScene extends Scene {
  constructor() {
    super('Home');
  }

  create(): void {
    const height = openPage(this);
    const layout = homeLayout(height);

    // Cover the screen. The arena's stone circle is at the middle of the picture, so it stays under the hero.
    const background = this.add.image(WIDTH / 2, height / 2, 'bg-home');
    background.setScale(Math.max(WIDTH / background.width, height / background.height));

    const { namePlate } = layout;
    this.add.image(namePlate.x, namePlate.y, 'name-plate');
    this.add.image(namePlate.x - 92, namePlate.y, 'element-earth').setDisplaySize(56, 56);
    label(this, namePlate.x + 26, namePlate.y, 'Dorran', 42);

    // The picture is about twice the size it is shown at. Dorran breathes by stretching slightly from the feet up.
    const dorran = this.add.image(WIDTH / 2, layout.feetY, 'dorran').setOrigin(0.52, 0.995).setScale(0.45);
    this.tweens.add({ targets: dorran, scaleY: 0.456, duration: 1300, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });

    button(this, layout.play, 'PLAY', 'gold', () => this.scene.start('StageSelect'));
    button(this, layout.editTeam, 'Edit Team', 'glass', () => toast(this, 'Edit Team is coming soon'));
    button(this, layout.hero, 'Hero', 'glass', () => toast(this, 'Hero is coming soon'));
  }
}
