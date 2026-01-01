import Phaser from 'phaser';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  private patrolStart: number;
  private patrolEnd: number;
  private patrolSpeed = 80;
  private direction = 1;

  constructor(scene: Phaser.Scene, x: number, y: number, patrolDistance: number = 200) {
    super(scene, x, y, 'enemy');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.patrolStart = x - patrolDistance / 2;
    this.patrolEnd = x + patrolDistance / 2;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(32, 32);
    body.setImmovable(true);

    // Create enemy graphic
    const graphics = scene.add.graphics();
    graphics.fillStyle(0xff0000);
    graphics.fillRect(0, 0, 32, 32);
    graphics.fillStyle(0xffff00);
    graphics.fillRect(4, 4, 8, 8);
    graphics.fillRect(20, 4, 8, 8);
    graphics.fillStyle(0x000000);
    graphics.fillRect(12, 16, 8, 4);
    graphics.generateTexture('enemy', 32, 32);
    this.setTexture('enemy');
    graphics.destroy();
  }

  update(): void {
    // Patrol movement
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(this.patrolSpeed * this.direction);

    // Flip direction at patrol boundaries
    if (this.x <= this.patrolStart) {
      this.direction = 1;
      this.setFlipX(false);
    } else if (this.x >= this.patrolEnd) {
      this.direction = -1;
      this.setFlipX(true);
    }
  }
}

