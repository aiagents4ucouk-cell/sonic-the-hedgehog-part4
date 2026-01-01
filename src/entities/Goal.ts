import Phaser from 'phaser';

export class Goal extends Phaser.Physics.Arcade.Sprite {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'goal');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(32, 64);
    body.setImmovable(true);

    // Create goal graphic
    const graphics = scene.add.graphics();
    graphics.fillStyle(0x00ff00);
    graphics.fillRect(0, 0, 32, 64);
    graphics.fillStyle(0xffffff);
    graphics.fillRect(4, 4, 24, 56);
    graphics.fillStyle(0xffff00);
    graphics.fillRect(8, 8, 16, 48);
    graphics.generateTexture('goal', 32, 64);
    this.setTexture('goal');
    graphics.destroy();

    // Pulsing animation
    scene.tweens.add({
      targets: this,
      alpha: 0.7,
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }
}

