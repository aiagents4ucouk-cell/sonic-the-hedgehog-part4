import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Ring } from '../entities/Ring';
import { Enemy } from '../entities/Enemy';
import { Spring, SpringType } from '../entities/Spring';
import { Goal } from '../entities/Goal';
import { HUD } from '../ui/HUD';
import { GameOverOverlay } from '../ui/GameOverOverlay';
import { SoundManager } from '../utils/SoundManager';

export default class Level1 extends Phaser.Scene {
  private player!: Player;
  private rings: Ring[] = [];
  private enemies: Enemy[] = [];
  private springs: Spring[] = [];
  private goal!: Goal;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private hud!: HUD;
  private overlay!: GameOverOverlay;
  private soundManager!: SoundManager;
  private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: Record<string, Phaser.Input.Keyboard.Key>;
  private paused = false;
  private levelComplete = false;
  private ringCount = 0;
  private cameraShake = 0;
  private cameraBaseX = 0;
  private cameraBaseY = 0;

  constructor() {
    super({ key: 'Level1' });
  }

  create(): void {
    // Set a background color first to ensure something renders
    this.cameras.main.setBackgroundColor(0x9b59b6);
    
    const worldWidth = 4000;
    this.physics.world.setBounds(0, 0, worldWidth, 600);

    // Create parallax background
    this.createBackground();

    // Create platforms
    this.createLevelGeometry();

    // Create player
    this.player = new Player(this, 100, 200);
    this.player.setLastSafePosition(100, 200);

    // Create rings
    this.createRings();

    // Create enemies
    this.createEnemies();

    // Create springs
    this.createSprings();

    // Create goal
    this.goal = new Goal(this, worldWidth - 100, 400);

    // Create UI
    this.hud = new HUD(this);
    this.overlay = new GameOverOverlay(this, () => this.restartLevel());

    // Sound manager
    this.soundManager = new SoundManager();

    // Input
    this.keys = this.input.keyboard!.createCursorKeys();
    this.wasdKeys = this.input.keyboard!.addKeys('W,S,A,D,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;

    // Collisions
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.rings, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.overlap(this.player, this.rings, (o1: any, o2: any) => {
      this.collectRing(o1 as Player, o2 as Ring);
    }, undefined, this);
    this.physics.add.overlap(this.player, this.enemies, (o1: any, o2: any) => {
      this.hitEnemy(o1, o2);
    }, undefined, this);
    this.physics.add.overlap(this.player, this.springs, (o1: any, o2: any) => {
      this.hitSpring(o1, o2);
    }, undefined, this);
    this.physics.add.overlap(this.player, this.goal, () => {
      this.reachGoal();
    }, undefined, this);

    // Camera follow with look-ahead
    this.cameras.main.setBounds(0, 0, worldWidth, 600);
    this.cameras.main.startFollow(this.player, false, 0.1, 0.1);
    this.cameras.main.setDeadzone(100, 100);

    // Pause handler
    this.input.keyboard!.on('keydown-P', () => this.togglePause());
    this.input.keyboard!.on('keydown-D', () => this.hud.toggleDebug());
    this.input.keyboard!.on('keydown-R', () => {
      if (this.levelComplete) {
        this.restartLevel();
      }
    });
  }

  private createBackground(): void {
    // Simple parallax background layers
    const bg1 = this.add.graphics();
    bg1.fillStyle(0x9b59b6);
    bg1.fillRect(0, 0, 4000, 600);
    bg1.generateTexture('bg1', 4000, 600);
    const bg1Image = this.add.tileSprite(0, 0, 4000, 600, 'bg1');
    bg1Image.setOrigin(0);
    bg1Image.setScrollFactor(0.1);
    bg1.destroy();

    // Ground pattern
    const ground = this.add.graphics();
    ground.fillStyle(0x8b4513);
    ground.fillRect(0, 0, 4000, 100);
    ground.generateTexture('ground_bg', 4000, 100);
    const groundImage = this.add.tileSprite(0, 500, 4000, 100, 'ground_bg');
    groundImage.setOrigin(0);
    groundImage.setScrollFactor(0.2);
    ground.destroy();
  }

  private createLevelGeometry(): void {
    this.platforms = this.physics.add.staticGroup();

    // Ground
    this.createPlatform(0, 550, 2000, 50);
    this.createPlatform(2200, 550, 1800, 50);

    // Elevated platforms
    this.createPlatform(500, 450, 200, 20);
    this.createPlatform(900, 350, 200, 20);
    this.createPlatform(1400, 400, 300, 20);
    this.createPlatform(1900, 300, 200, 20);
    this.createPlatform(2400, 400, 200, 20);
    this.createPlatform(2900, 450, 300, 20);
    this.createPlatform(3400, 350, 200, 20);
    this.createPlatform(3700, 250, 200, 20);

    // Stair-step slopes
    for (let i = 0; i < 5; i++) {
      this.createPlatform(2600 + i * 40, 480 - i * 30, 40, 20);
    }

    for (let i = 0; i < 4; i++) {
      this.createPlatform(3200 + i * 40, 480 - i * 25, 40, 20);
    }
  }

  private createPlatform(x: number, y: number, width: number, height: number): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x90ee90);
    graphics.fillRect(0, 0, width, height);
    graphics.fillStyle(0x228b22);
    graphics.fillRect(0, 0, width, 4);
    const textureKey = `platform_${x}_${y}`;
    graphics.generateTexture(textureKey, width, height);
    const platform = this.platforms.create(x + width / 2, y + height / 2, textureKey) as Phaser.Physics.Arcade.Sprite;
    platform.setOrigin(0.5);
    platform.refreshBody();
    graphics.destroy();
  }

  private createRings(): void {
    const ringPositions = [
      { x: 300, y: 400 },
      { x: 400, y: 400 },
      { x: 500, y: 400 },
      { x: 600, y: 380 },
      { x: 700, y: 360 },
      { x: 800, y: 340 },
      { x: 1000, y: 300 },
      { x: 1100, y: 300 },
      { x: 1200, y: 300 },
      { x: 1500, y: 350 },
      { x: 1600, y: 350 },
      { x: 1700, y: 350 },
      { x: 2000, y: 250 },
      { x: 2100, y: 250 },
      { x: 2500, y: 400 },
      { x: 2700, y: 380 },
      { x: 3000, y: 400 },
      { x: 3100, y: 400 },
      { x: 3500, y: 300 },
      { x: 3600, y: 300 },
      { x: 3700, y: 280 },
      { x: 3800, y: 260 },
      { x: 3850, y: 200 }
    ];

    ringPositions.forEach(pos => {
      const ring = new Ring(this, pos.x, pos.y);
      this.rings.push(ring);
    });
  }

  private createEnemies(): void {
    this.enemies.push(new Enemy(this, 700, 450, 150));
    this.enemies.push(new Enemy(this, 1600, 500, 200));
    this.enemies.push(new Enemy(this, 2700, 450, 180));
    this.enemies.push(new Enemy(this, 3600, 300, 150));
  }

  private createSprings(): void {
    this.springs.push(new Spring(this, 1300, 450, SpringType.VERTICAL));
    this.springs.push(new Spring(this, 2300, 400, SpringType.DIAGONAL_RIGHT));
    this.springs.push(new Spring(this, 3100, 450, SpringType.DIAGONAL_LEFT));
  }

  private collectRing(_player: Player, ring: Ring): void {
    if (ring.active) {
      this.soundManager.playRingCollect();
      ring.destroy();
      this.ringCount++;
      this.hud.updateRings(this.ringCount);
      this.rings = this.rings.filter(r => r !== ring);
    }
  }

  private hitEnemy(object1: Phaser.Types.Physics.Arcade.GameObjectWithBody, object2: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
    const player = object1 as Player;
    const enemy = object2 as Enemy;
    const body = player.bodyArcade;
    if (!player.isInvincible() && body.touching.down && body.velocity.y > 0) {
      // Player is above enemy - bounce off
      body.setVelocityY(-400);
      enemy.destroy();
      this.enemies = this.enemies.filter(e => e !== enemy);
      this.soundManager.playHit();
    } else if (!player.isInvincible()) {
      // Player takes damage
      this.soundManager.playHit();
      const hadRings = this.ringCount > 0;
      this.scatterRings();
      if (player.takeDamage()) {
        this.cameraShake = 0.3;
        this.ringCount = 0;
        this.hud.updateRings(0);
        
        if (!hadRings) {
          // Respawn at last safe position if player had no rings
          player.respawn();
        }
      }
    }
  }

  private scatterRings(): void {
    const scatterCount = Math.min(this.ringCount, 20);
    const scatterAngle = (Math.PI * 2) / scatterCount;

    for (let i = 0; i < scatterCount; i++) {
      const angle = scatterAngle * i;
      const velocityX = Math.cos(angle) * 300 + (Math.random() * 200 - 100);
      const velocityY = Math.sin(angle) * 300 - 200;
      const ring = Ring.createScatteredRing(
        this,
        this.player.x,
        this.player.y,
        velocityX,
        velocityY
      );
      this.rings.push(ring);
      this.physics.add.collider(ring, this.platforms);
      this.physics.add.overlap(this.player, ring, (o1, o2) => {
        this.collectRing(o1 as Player, o2 as Ring);
      }, undefined, this);
    }
  }

  private hitSpring(object1: Phaser.Types.Physics.Arcade.GameObjectWithBody, object2: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
    const player = object1 as Player;
    const spring = object2 as Spring;
    const body = player.bodyArcade;
    if (body.touching.down || Math.abs(body.velocity.y) < 50) {
      this.soundManager.playSpring();
      spring.launch(player);
    }
  }

  private reachGoal(): void {
    if (!this.levelComplete) {
      this.levelComplete = true;
      this.soundManager.playGoal();
      const time = this.hud.getElapsedTime();
      this.overlay.show(time, this.ringCount);
      this.physics.pause();
    }
  }

  private togglePause(): void {
    this.paused = !this.paused;
    if (this.paused) {
      this.physics.pause();
    } else {
      this.physics.resume();
    }
  }

  private restartLevel(): void {
    this.scene.restart();
  }

  update(time: number, delta: number): void {
    if (this.paused || this.levelComplete) return;

    // Handle delta when tab is unfocused
    const clampedDelta = Phaser.Math.Clamp(delta, 0, 100);

    // Update player
    this.player.update(time, clampedDelta, this.keys, this.wasdKeys);

    // Update enemies
    this.enemies.forEach(enemy => enemy.update());

    // Update rings
    this.rings.forEach(ring => ring.update(time, clampedDelta));

    // Update HUD
    this.hud.updateTime(time);
    this.hud.updateDebug(this.player.getDebugInfo());

    // Camera shake
    if (this.cameraShake > 0) {
      const intensity = 10;
      this.cameraBaseX = this.cameras.main.scrollX;
      this.cameraBaseY = this.cameras.main.scrollY;
      this.cameras.main.setScroll(
        this.cameraBaseX + (Math.random() - 0.5) * intensity,
        this.cameraBaseY + (Math.random() - 0.5) * intensity
      );
      this.cameraShake -= clampedDelta / 1000;
      if (this.cameraShake <= 0) {
        this.cameras.main.setScroll(this.cameraBaseX, this.cameraBaseY);
        this.cameraShake = 0;
      }
    }
  }
}

