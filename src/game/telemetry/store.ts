import type {
  LapTelemetry,
  PitStopTelemetry,
  RaceEvent,
  RaceEventInput,
  SectorTelemetry,
  StandingTelemetry,
  TelemetryReader,
  TelemetrySnapshot,
  TelemetryStoreOptions,
  TireTelemetry,
  VehicleTelemetry,
  VehicleTelemetryUpdate,
} from './types';

function assertFiniteNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number`);
  }
}

function assertPositiveInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${label} must be a positive integer`);
  }
}

function cloneTires(tires: TireTelemetry | null): TireTelemetry | null {
  return tires === null ? null : { ...tires };
}

function clonePitStop(pitStop: PitStopTelemetry | null): PitStopTelemetry | null {
  return pitStop === null ? null : { ...pitStop };
}

function cloneVehicle(vehicle: VehicleTelemetry): VehicleTelemetry {
  return {
    ...vehicle,
    position: { ...vehicle.position },
    tires: cloneTires(vehicle.tires),
    pitStop: clonePitStop(vehicle.pitStop),
  };
}

function cloneSector(sector: SectorTelemetry): SectorTelemetry {
  return { ...sector };
}

function cloneLap(lap: LapTelemetry): LapTelemetry {
  return {
    ...lap,
    sectors: lap.sectors.map(cloneSector),
  };
}

function cloneStanding(standing: StandingTelemetry): StandingTelemetry {
  return { ...standing };
}

export class TelemetryStore implements TelemetryReader {
  private readonly options: TelemetryStoreOptions;
  private vehicles = new Map<string, VehicleTelemetry>();
  private standings: StandingTelemetry[] = [];
  private completedLaps: LapTelemetry[] = [];
  private activeLaps = new Map<string, LapTelemetry>();
  private nextSectors = new Map<string, number>();
  private events: RaceEvent[] = [];
  private raceTime = 0;

  constructor(options: TelemetryStoreOptions) {
    assertFiniteNonNegative(options.trackLength, 'trackLength');
    assertPositiveInteger(options.totalLaps, 'totalLaps');
    assertPositiveInteger(options.sectorCount, 'sectorCount');
    if (options.trackLength <= 0) {
      throw new Error('trackLength must be greater than zero');
    }
    this.options = { ...options };
  }

  reset(): void {
    this.vehicles.clear();
    this.standings = [];
    this.completedLaps = [];
    this.activeLaps.clear();
    this.nextSectors.clear();
    this.events = [];
    this.raceTime = 0;
  }

  setRaceTime(raceTime: number): void {
    assertFiniteNonNegative(raceTime, 'raceTime');
    this.raceTime = raceTime;
  }

  upsertVehicles(updates: readonly VehicleTelemetryUpdate[]): void {
    for (const update of updates) {
      const previous = this.vehicles.get(update.id);
      const vehicle: VehicleTelemetry = {
        ...update,
        position: { ...update.position },
        tires: update.tires === undefined
          ? cloneTires(previous?.tires ?? null)
          : cloneTires(update.tires),
        pitStop: update.pitStop === undefined
          ? clonePitStop(previous?.pitStop ?? null)
          : clonePitStop(update.pitStop),
      };
      this.vehicles.set(update.id, vehicle);
    }
  }

  setTires(vehicleId: string, tires: TireTelemetry | null): void {
    const vehicle = this.requireVehicle(vehicleId);
    vehicle.tires = cloneTires(tires);
  }

  setPitStop(vehicleId: string, pitStop: PitStopTelemetry | null): void {
    const vehicle = this.requireVehicle(vehicleId);
    vehicle.pitStop = clonePitStop(pitStop);
  }

  setStandings(standings: readonly StandingTelemetry[]): void {
    this.standings = standings.map(cloneStanding);
  }

  startLap(vehicleId: string, lap: number, startedAt: number): void {
    assertPositiveInteger(lap, 'lap');
    assertFiniteNonNegative(startedAt, 'startedAt');
    const active = this.activeLaps.get(vehicleId);
    if (active) {
      if (active.lap === lap && active.startedAt === startedAt) {
        return;
      }
      throw new Error(`Lap ${lap} is already active for ${vehicleId}`);
    }
    this.activeLaps.set(vehicleId, {
      vehicleId,
      lap,
      startedAt,
      completedAt: null,
      duration: null,
      sectors: [],
      currentSector: 1,
    });
    this.nextSectors.set(vehicleId, 1);
  }

  completeSector(vehicleId: string, sector: number, completedAt: number): SectorTelemetry {
    assertPositiveInteger(sector, 'sector');
    assertFiniteNonNegative(completedAt, 'completedAt');
    if (sector > this.options.sectorCount) {
      throw new Error(`Sector ${sector} exceeds the configured sector count`);
    }
    const lap = this.requireActiveLap(vehicleId);
    const expected = this.nextSectors.get(vehicleId) ?? 1;
    if (sector < expected) {
      const existing = lap.sectors.find((item) => item.sector === sector);
      if (!existing) {
        throw new Error(`Sector ${sector} is missing for ${vehicleId}`);
      }
      return cloneSector(existing);
    }
    if (sector !== expected) {
      throw new Error(`Sector ${sector} is out of order for ${vehicleId}; expected ${expected}`);
    }
    const previous = lap.sectors[lap.sectors.length - 1];
    const startedAt = previous?.completedAt ?? lap.startedAt;
    if (completedAt < startedAt) {
      throw new Error(`Sector ${sector} completes before it starts`);
    }
    const completed: SectorTelemetry = {
      sector,
      lap: lap.lap,
      startedAt,
      completedAt,
      duration: completedAt - startedAt,
    };
    lap.sectors.push(completed);
    lap.currentSector = sector + 1;
    this.nextSectors.set(vehicleId, sector + 1);
    return cloneSector(completed);
  }

  completeLap(
    vehicleId: string,
    completedAt: number,
    duration?: number,
  ): LapTelemetry {
    assertFiniteNonNegative(completedAt, 'completedAt');
    const lap = this.requireActiveLap(vehicleId);
    const lapDuration = duration ?? completedAt - lap.startedAt;
    assertFiniteNonNegative(lapDuration, 'lap duration');
    const nextSector = this.nextSectors.get(vehicleId) ?? 1;
    if (nextSector === this.options.sectorCount) {
      this.completeSector(vehicleId, this.options.sectorCount, completedAt);
    } else if (nextSector !== this.options.sectorCount + 1) {
      throw new Error(`Cannot complete lap ${lap.lap} for ${vehicleId} with missing sectors`);
    }
    lap.completedAt = completedAt;
    lap.duration = lapDuration;
    lap.currentSector = null;
    this.completedLaps.push(cloneLap(lap));
    this.activeLaps.delete(vehicleId);
    this.nextSectors.delete(vehicleId);
    return cloneLap(lap);
  }

  recordEvent(input: RaceEventInput): RaceEvent {
    assertFiniteNonNegative(input.raceTime, 'raceTime');
    assertPositiveInteger(input.lap, 'lap');
    const event: RaceEvent = {
      ...input,
      sequence: this.events.length + 1,
    };
    this.events.push(event);
    return { ...event };
  }

  getSnapshot(): TelemetrySnapshot {
    return {
      raceTime: this.raceTime,
      trackLength: this.options.trackLength,
      totalLaps: this.options.totalLaps,
      sectorCount: this.options.sectorCount,
      vehicles: Array.from(this.vehicles.values(), cloneVehicle),
      standings: this.standings.map(cloneStanding),
      laps: this.completedLaps.map(cloneLap),
      activeLaps: Array.from(this.activeLaps.values(), cloneLap),
      events: this.events.map((event) => ({ ...event })),
    };
  }

  getVehicle(vehicleId: string): VehicleTelemetry | undefined {
    const vehicle = this.vehicles.get(vehicleId);
    return vehicle ? cloneVehicle(vehicle) : undefined;
  }

  getStandings(): StandingTelemetry[] {
    return this.standings.map(cloneStanding);
  }

  getEvents(): RaceEvent[] {
    return this.events.map((event) => ({ ...event }));
  }

  private requireVehicle(vehicleId: string): VehicleTelemetry {
    const vehicle = this.vehicles.get(vehicleId);
    if (!vehicle) {
      throw new Error(`Unknown telemetry vehicle: ${vehicleId}`);
    }
    return vehicle;
  }

  private requireActiveLap(vehicleId: string): LapTelemetry {
    const lap = this.activeLaps.get(vehicleId);
    if (!lap) {
      throw new Error(`No active telemetry lap for ${vehicleId}`);
    }
    return lap;
  }
}
