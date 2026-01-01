import Phaser from 'phaser';

export class HUD extends Phaser.GameObjects.Container {
  private ringsText: Phaser.GameObjects.Text;
  private timeText: Phaser.GameObjects.Text;
  private debugText: Phaser.GameObjects.Text;
  private startTime: number;
  private showDebug = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.startTime = scene.time.now;

    // Rings display
    this.ringsText = scene.add.text(20, 20, 'RINGS: 0', {
      fontSize: '24px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    });

    // Timer display
    this.timeText = scene.add.text(20, 60, 'TIME: 0.0', {
      fontSize: '24px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    });

    // Debug display (hidden by default)
    this.debugText = scene.add.text(20, 100, '', {
      fontSize: '16px',
      color: '#00ff00',
      stroke: '#000000',
      strokeThickness: 2
    });
    this.debugText.setVisible(false);
  }

  updateRings(count: number): void {
    this.ringsText.setText(`RINGS: ${count}`);
  }

  updateTime(currentTime: number): void {
    const elapsed = (currentTime - this.startTime) / 1000;
    this.timeText.setText(`TIME: ${elapsed.toFixed(1)}`);
  }

  toggleDebug(): void {
    this.showDebug = !this.showDebug;
    this.debugText.setVisible(this.showDebug);
  }

  updateDebug(info: { vx: number; vy: number; grounded: boolean; state: string }): void {
    if (this.showDebug) {
      this.debugText.setText(
        `VX: ${info.vx}\n` +
        `VY: ${info.vy}\n` +
        `GROUNDED: ${info.grounded}\n` +
        `STATE: ${info.state}`
      );
    }
  }

  getElapsedTime(): number {
    return (this.scene.time.now - this.startTime) / 1000;
  }

  resetTimer(): void {
    this.startTime = this.scene.time.now;
  }
}

