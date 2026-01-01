import Phaser from 'phaser';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private groundAccel = 2400;
  private airAccel = 1200;
  private friction = 1800;
  private maxSpeed = 500;
  private jumpVelocity = -800;
  private minJumpVelocity = -400;
  private coyoteTime = 0.15;
  private coyoteTimer = 0;
  private jumpBufferTime = 0.1;
  private jumpBufferTimer = 0;
  private isJumping = false;
  private isGrounded = false;
  private invincible = false;
  private invincibleTimer = 0;
  private invincibleDuration = 1.5;
  private lastSafeX = 0;
  private lastSafeY = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.bodyArcade.setSize(32, 48);
    this.bodyArcade.setCollideWorldBounds(true);

    // Create player graphic
    const graphics = scene.add.graphics();
    graphics.fillStyle(0x00aaff);
    graphics.fillRect(0, 0, 32, 48);
    graphics.fillStyle(0xffffff);
    graphics.fillRect(4, 8, 8, 8);
    graphics.fillRect(20, 8, 8, 8);
    graphics.fillStyle(0xff0000);
    graphics.fillRect(12, 20, 8, 12);
    graphics.generateTexture('player', 32, 48);
    this.setTexture('player');
    graphics.destroy();

    this.lastSafeX = x;
    this.lastSafeY = y;
  }

  get bodyArcade(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  update(_time: number, delta: number, keys: Phaser.Types.Input.Keyboard.CursorKeys, wasd: Record<string, Phaser.Input.Keyboard.Key> | undefined): void {
    const deltaSeconds = delta / 1000;
    const body = this.bodyArcade;
    
    // Update timers
    this.coyoteTimer += deltaSeconds;
    this.jumpBufferTimer += deltaSeconds;
    if (this.invincible) {
      this.invincibleTimer += deltaSeconds;
      if (this.invincibleTimer >= this.invincibleDuration) {
        this.invincible = false;
        this.invincibleTimer = 0;
        this.setAlpha(1);
      } else {
        // Blinking effect
        this.setAlpha(Math.floor(this.invincibleTimer * 20) % 2);
      }
    }

    // Check if grounded
    this.isGrounded = body.touching.down;

    if (this.isGrounded) {
      this.coyoteTimer = 0;
    }

    // Input
    const left = keys.left?.isDown || wasd?.A?.isDown;
    const right = keys.right?.isDown || wasd?.D?.isDown;
    const jump = keys.up?.isDown || keys.space?.isDown || wasd?.W?.isDown || wasd?.SPACE?.isDown;

    // Horizontal movement
    let accel = this.isGrounded ? this.groundAccel : this.airAccel;
    let direction = 0;

    if (left && !right) {
      direction = -1;
    } else if (right && !left) {
      direction = 1;
    }

    if (direction !== 0) {
      const currentSpeed = body.velocity.x;

      // Skid when reversing at speed
      if ((direction > 0 && currentSpeed < -100) || (direction < 0 && currentSpeed > 100)) {
        accel *= 1.5;
      }

      body.setAccelerationX(direction * accel);
    } else {
      // Apply friction
      if (this.isGrounded) {
        const friction = Math.min(this.friction * deltaSeconds, Math.abs(body.velocity.x));
        body.setVelocityX(body.velocity.x > 0 ? 
          body.velocity.x - friction : 
          body.velocity.x + friction);
      }
      body.setAccelerationX(0);
    }

    // Clamp max speed
    if (Math.abs(body.velocity.x) > this.maxSpeed) {
      body.setVelocityX(Math.sign(body.velocity.x) * this.maxSpeed);
    }

    // Jumping
    if (jump) {
      // Start jump buffer window
      this.jumpBufferTimer = 0;
      
      // Jump immediately if able
      if (!this.isJumping && (this.isGrounded || this.coyoteTimer < this.coyoteTime)) {
        body.setVelocityY(this.jumpVelocity);
        this.isJumping = true;
        this.coyoteTimer = this.coyoteTime;
        this.jumpBufferTimer = this.jumpBufferTime; // Consume buffer
      }
    } else {
      // Variable jump height - limit upward velocity when releasing jump early
      if (this.isJumping && body.velocity.y < this.minJumpVelocity) {
        body.setVelocityY(this.minJumpVelocity);
      }
      this.isJumping = false;

      // Jump buffer - execute jump if buffer window is active and we're now able
      if (this.jumpBufferTimer < this.jumpBufferTime && (this.isGrounded || this.coyoteTimer < this.coyoteTime)) {
        body.setVelocityY(this.jumpVelocity);
        this.isJumping = true;
        this.jumpBufferTimer = this.jumpBufferTime; // Consume buffer
        this.coyoteTimer = this.coyoteTime;
      }
    }

    // Update safe position when grounded
    if (this.isGrounded) {
      this.lastSafeX = this.x;
      this.lastSafeY = this.y;
    }
  }

  takeDamage(): boolean {
    if (this.invincible) return false;
    
    this.invincible = true;
    this.invincibleTimer = 0;
    return true;
  }

  isInvincible(): boolean {
    return this.invincible;
  }

  respawn(): void {
    this.setPosition(this.lastSafeX, this.lastSafeY);
    this.bodyArcade.setVelocity(0, 0);
    this.invincible = false;
    this.invincibleTimer = 0;
    this.setAlpha(1);
  }

  getLastSafePosition(): { x: number; y: number } {
    return { x: this.lastSafeX, y: this.lastSafeY };
  }

  setLastSafePosition(x: number, y: number): void {
    this.lastSafeX = x;
    this.lastSafeY = y;
  }

  getDebugInfo(): { vx: number; vy: number; grounded: boolean; state: string } {
    const body = this.bodyArcade;
    return {
      vx: Math.round(body.velocity.x),
      vy: Math.round(body.velocity.y),
      grounded: this.isGrounded,
      state: this.invincible ? 'INVINCIBLE' : 'NORMAL'
    };
  }
}

