export class RaceClock {
  private accumulator = 0;
  private paused = false;

  constructor(readonly fixedStep: number) {
    if (fixedStep <= 0) {
      throw new Error('Le pas de simulation doit être strictement positif');
    }
  }

  get remainder(): number {
    return this.accumulator;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  reset(): void {
    this.accumulator = 0;
    this.paused = false;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.accumulator = 0;
    }
  }

  advance(deltaTime: number): number {
    if (this.paused || deltaTime <= 0) {
      return 0;
    }
    this.accumulator += deltaTime;
    let steps = 0;
    while (this.accumulator + 0.000000001 >= this.fixedStep) {
      this.accumulator -= this.fixedStep;
      if (this.accumulator < 0) {
        this.accumulator = 0;
      }
      steps += 1;
    }
    return steps;
  }
}
