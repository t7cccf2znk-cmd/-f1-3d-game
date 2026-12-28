export interface PositionTelemetry {
  x: number;
  y: number;
  z: number;
}

export interface TireTelemetry {
  compound: string;
  temperatureC: number;
  pressureBar: number;
  wearPercent: number;
}

export interface PitStopTelemetry {
  entryRaceTime: number;
  exitRaceTime: number | null;
  duration: number | null;
}

export interface VehicleTelemetry {
  id: string;
  name: string;
  isPlayer: boolean;
  lap: number;
  trackDistance: number;
  progress: number;
  speed: number;
  speedKmh: number;
  position: PositionTelemetry;
  heading: number | null;
  steering: number | null;
  slipAngle: number | null;
  yawRate: number | null;
  onTrack: boolean | null;
  lateral: number | null;
  finished: boolean;
  finishTime: number | null;
  lastLapTime: number | null;
  bestLapTime: number | null;
  tires: TireTelemetry | null;
  pitStop: PitStopTelemetry | null;
}

export type VehicleTelemetryUpdate = Omit<VehicleTelemetry, 'tires' | 'pitStop'> & {
  tires?: TireTelemetry | null;
  pitStop?: PitStopTelemetry | null;
};

export interface SectorTelemetry {
  sector: number;
  lap: number;
  startedAt: number;
  completedAt: number;
  duration: number;
}

export interface LapTelemetry {
  vehicleId: string;
  lap: number;
  startedAt: number;
  completedAt: number | null;
  duration: number | null;
  sectors: SectorTelemetry[];
  currentSector: number | null;
}

export interface StandingTelemetry {
  vehicleId: string;
  position: number;
  lap: number;
  progress: number;
  gapToLeaderMeters: number | null;
  gapToWinnerMeters: number | null;
  gapToWinnerSeconds: number | null;
  finished: boolean;
  finishTime: number | null;
  bestLapTime: number | null;
}

export type RaceEventType =
  | 'sectorCompleted'
  | 'lapCompleted'
  | 'raceFinished'
  | 'pitStopStarted'
  | 'pitStopEnded';

export interface RaceEvent {
  sequence: number;
  raceTime: number;
  type: RaceEventType;
  vehicleId: string;
  lap: number;
  sector: number | null;
  duration: number | null;
}

export type RaceEventInput = Omit<RaceEvent, 'sequence'>;

export interface TelemetrySnapshot {
  raceTime: number;
  trackLength: number;
  totalLaps: number;
  sectorCount: number;
  vehicles: VehicleTelemetry[];
  standings: StandingTelemetry[];
  laps: LapTelemetry[];
  activeLaps: LapTelemetry[];
  events: RaceEvent[];
}

export interface TelemetryStoreOptions {
  trackLength: number;
  totalLaps: number;
  sectorCount: number;
}

export interface TelemetryReader {
  getSnapshot(): TelemetrySnapshot;
  getVehicle(vehicleId: string): VehicleTelemetry | undefined;
  getStandings(): StandingTelemetry[];
  getEvents(): RaceEvent[];
}
