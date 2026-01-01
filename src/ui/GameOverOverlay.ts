import Phaser from 'phaser';

export class GameOverOverlay extends Phaser.GameObjects.Container {
  private timeText: Phaser.GameObjects.Text;
  private ringsText: Phaser.GameObjects.Text;
  private onRestartCallback: () => void;

  constructor(scene: Phaser.Scene, onRestart: () => void) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.onRestartCallback = onRestart;

    const width = scene.scale.width;
    const height = scene.scale.height;

    // Background overlay
    scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);

    // Title
    scene.add.text(width / 2, height / 2 - 120, 'LEVEL COMPLETE!', {
      fontSize: '48px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Time
    this.timeText = scene.add.text(width / 2, height / 2 - 40, '', {
      fontSize: '32px',
      color: '#ffff00',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // Rings
    this.ringsText = scene.add.text(width / 2, height / 2 + 20, '', {
      fontSize: '32px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // Restart instruction
    scene.add.text(width / 2, height / 2 + 100, 'Press R to Restart', {
      fontSize: '24px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.setVisible(false);
  }

  show(time: number, rings: number): void {
    this.timeText.setText(`Time: ${time.toFixed(1)}s`);
    this.ringsText.setText(`Rings: ${rings}`);
    this.setVisible(true);
  }

  hide(): void {
    this.setVisible(false);
  }

  handleRestart(): void {
    if (this.visible) {
      this.onRestartCallback();
    }
  }
}

