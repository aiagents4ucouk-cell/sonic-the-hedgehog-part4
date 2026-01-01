import Phaser from 'phaser';

export class Ring extends Phaser.Physics.Arcade.Sprite {
  private rotateSpeed = 300;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'ring');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(24, 24);
    body.setCircle(12);

    // Create ring graphic
    const graphics = scene.add.graphics();
    graphics.lineStyle(4, 0xffd700);
    graphics.strokeCircle(16, 16, 12);
    graphics.lineStyle(2, 0xffaa00);
    graphics.strokeCircle(16, 16, 10);
    graphics.generateTexture('ring', 32, 32);
    this.setTexture('ring');
    graphics.destroy();

    // Animation
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }

  update(_time: number, delta: number): void {
    this.angle += this.rotateSpeed * (delta / 1000);
  }

  static createScatteredRing(scene: Phaser.Scene, x: number, y: number, velocityX: number, velocityY: number): Ring {
    const ring = new Ring(scene, x, y);
    const body = ring.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(velocityX, velocityY);
    body.setBounce(0.6, 0.6);

    // Despawn after 5 seconds
    scene.time.delayedCall(5000, () => {
      ring.destroy();
    });

    return ring;
  }
}

