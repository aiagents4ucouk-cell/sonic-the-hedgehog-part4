import Phaser from 'phaser';

export enum SpringType {
  VERTICAL,
  DIAGONAL_RIGHT,
  DIAGONAL_LEFT
}

export class Spring extends Phaser.Physics.Arcade.Sprite {
  private springType: SpringType;
  private launchStrength = 800;
  private diagonalStrength = 600;
  private isPressed = false;

  constructor(scene: Phaser.Scene, x: number, y: number, type: SpringType = SpringType.VERTICAL) {
    super(scene, x, y, 'spring');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.springType = type;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(32, 16);
    body.setImmovable(true);

    // Create spring graphic
    const graphics = scene.add.graphics();
    graphics.fillStyle(0xffff00);
    graphics.fillRect(0, 0, 32, 16);
    graphics.fillStyle(0xffaa00);
    graphics.fillRect(4, 2, 24, 4);
    graphics.fillRect(4, 10, 24, 4);
    graphics.generateTexture('spring', 32, 16);
    this.setTexture('spring');
    graphics.destroy();

    if (type === SpringType.DIAGONAL_RIGHT) {
      this.setAngle(45);
    } else if (type === SpringType.DIAGONAL_LEFT) {
      this.setAngle(-45);
    }
  }

  launch(player: Phaser.Physics.Arcade.Sprite): void {
    if (this.isPressed) return;

    this.isPressed = true;

    // Squash/stretch effect
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.5,
      duration: 100,
      yoyo: true,
      onComplete: () => {
        this.isPressed = false;
      }
    });

    const body = player.body as Phaser.Physics.Arcade.Body;
    switch (this.springType) {
      case SpringType.VERTICAL:
        body.setVelocityY(-this.launchStrength);
        break;
      case SpringType.DIAGONAL_RIGHT:
        body.setVelocity(-this.diagonalStrength, -this.diagonalStrength);
        break;
      case SpringType.DIAGONAL_LEFT:
        body.setVelocity(this.diagonalStrength, -this.diagonalStrength);
        break;
    }
  }
}

