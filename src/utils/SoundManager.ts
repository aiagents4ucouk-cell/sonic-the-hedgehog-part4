export class SoundManager {
  private context: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'AudioContext' in window) {
      this.context = new AudioContext();
    }
  }

  private beep(frequency: number, duration: number, type: OscillatorType = 'sine'): void {
    if (!this.context) return;

    const oscillator = this.context.createOscillator();
    const gainNode = this.context.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.context.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

    oscillator.start(this.context.currentTime);
    oscillator.stop(this.context.currentTime + duration);
  }

  playRingCollect(): void {
    this.beep(800, 0.1, 'square');
  }

  playSpring(): void {
    this.beep(400, 0.2, 'sawtooth');
  }

  playHit(): void {
    this.beep(200, 0.3, 'square');
  }

  playGoal(): void {
    this.beep(600, 0.1, 'sine');
    setTimeout(() => this.beep(800, 0.1, 'sine'), 100);
    setTimeout(() => this.beep(1000, 0.3, 'sine'), 200);
  }
}

