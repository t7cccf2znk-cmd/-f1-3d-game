export class FrameTimer {
  private lastTime: number | null = null;
  private paused = false;

  constructor(private readonly now: () => number = () => performance.now()) {}

  getDelta(): number {
    const currentTime = this.now();
    if (this.lastTime === null) {
      this.lastTime = currentTime;
      return 0;
    }
    const delta = Math.max(0, (currentTime - this.lastTime) / 1000);
    this.lastTime = currentTime;
    return this.paused ? 0 : delta;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.lastTime = this.now();
  }

  reset(): void {
    this.lastTime = null;
  }
}
