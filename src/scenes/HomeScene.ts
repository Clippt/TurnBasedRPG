import { Scene } from 'phaser';
import { HEROES, elementIcon } from '../heroes';
import { WIDTH, homeLayout } from '../layout';
import { teamLeader } from '../team';
import { button } from '../ui/button';
import { hero } from '../ui/hero';
import { playerPanel } from '../ui/player';
import { label } from '../ui/text';
import { openPage } from '../ui/page';

export class HomeScene extends Scene {
  constructor() {
    super('Home');
  }

  create(): void {
    const height = openPage(this);
    const layout = homeLayout(height);
    const leader = teamLeader();

    // Cover the screen. The arena's stone circle is at the middle of the picture, so it stays under the hero.
    const background = this.add.image(WIDTH / 2, height / 2, 'bg-home');
    background.setScale(Math.max(WIDTH / background.width, height / background.height));

    playerPanel(this, layout.playerY);

    const { namePlate } = layout;
    this.add.image(namePlate.x, namePlate.y, 'name-plate');
    this.add.image(namePlate.x - 92, namePlate.y, elementIcon(HEROES[leader])).setDisplaySize(56, 56);
    const name = label(this, namePlate.x + 26, namePlate.y, HEROES[leader].name, 42);
    name.setScale(Math.min(1, 170 / name.width)); // long names shrink to fit the plate

    hero(this, leader, WIDTH / 2, layout.feetY, 0.45);

    button(this, layout.play, 'PLAY', 'gold', () => this.scene.start('StageSelect'));
    button(this, layout.editTeam, 'Edit Team', 'glass', () => this.scene.start('Team', { from: 'Home' }));
    button(this, layout.hero, 'Hero', 'glass', () => this.scene.start('Hero', { id: leader }));
  }
}
