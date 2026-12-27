interface LaneReservation {
  owner: string;
  minOffset: number;
  maxOffset: number;
  startProgress: number;
  endProgress: number;
  lastSeen: number;
}

function rangeGap(
  firstMin: number,
  firstMax: number,
  secondMin: number,
  secondMax: number,
): number {
  return Math.max(0, Math.max(firstMin, secondMin) - Math.min(firstMax, secondMax));
}

export class AIOvertakeCoordinator {
  private readonly reservations = new Map<string, LaneReservation>();
  private frameTime: number | null = null;

  reset(): void {
    this.reservations.clear();
    this.frameTime = null;
  }

  beginFrame(raceTime: number): void {
    if (this.frameTime === raceTime) {
      return;
    }
    if (this.frameTime !== null && raceTime < this.frameTime) {
      this.reset();
      this.frameTime = raceTime;
      return;
    }
    if (this.frameTime !== null) {
      for (const [owner, reservation] of this.reservations) {
        if (reservation.lastSeen !== this.frameTime) {
          this.reservations.delete(owner);
        }
      }
    }
    this.frameTime = raceTime;
  }

  canReserve(
    owner: string,
    minOffset: number,
    maxOffset: number,
    startProgress: number,
    endProgress: number,
    minSeparation: number,
  ): boolean {
    const minimumOffset = Math.min(minOffset, maxOffset);
    const maximumOffset = Math.max(minOffset, maxOffset);
    const minimumProgress = Math.min(startProgress, endProgress);
    const maximumProgress = Math.max(startProgress, endProgress);

    for (const reservation of this.reservations.values()) {
      if (reservation.owner === owner) {
        continue;
      }
      const longitudinalOverlap = minimumProgress <= reservation.endProgress
        && reservation.startProgress <= maximumProgress;
      const lateralGap = rangeGap(
        minimumOffset,
        maximumOffset,
        reservation.minOffset,
        reservation.maxOffset,
      );
      if (longitudinalOverlap && lateralGap + 0.0001 < minSeparation) {
        return false;
      }
    }
    return true;
  }

  reserve(
    owner: string,
    minOffset: number,
    maxOffset: number,
    startProgress: number,
    endProgress: number,
    minSeparation: number,
  ): boolean {
    if (!this.canReserve(owner, minOffset, maxOffset, startProgress, endProgress, minSeparation)) {
      return false;
    }
    this.reservations.set(owner, {
      owner,
      minOffset: Math.min(minOffset, maxOffset),
      maxOffset: Math.max(minOffset, maxOffset),
      startProgress: Math.min(startProgress, endProgress),
      endProgress: Math.max(startProgress, endProgress),
      lastSeen: this.frameTime ?? 0,
    });
    return true;
  }

  release(owner: string): void {
    this.reservations.delete(owner);
  }

  isRangeBusy(
    owner: string,
    minOffset: number,
    maxOffset: number,
    startProgress: number,
    endProgress: number,
    minSeparation: number,
  ): boolean {
    return !this.canReserve(owner, minOffset, maxOffset, startProgress, endProgress, minSeparation);
  }
}
