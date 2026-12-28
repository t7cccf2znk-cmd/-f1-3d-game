# Race telemetry

## Purpose

The telemetry layer provides a read-only view of real race data to future AI, career, strategy, weather, tire and race-engineer modules. It does not replace the physics or race simulation and does not estimate missing measurements.

## Architecture

```text
RaceManager / PlayerCar / AICar / Track
                  |
                  v
          RaceTelemetry adapter
                  |
                  v
               TelemetryStore
                  |
                  v
       TelemetryReader / TelemetrySnapshot
```

- `src/game/telemetry/types.ts` defines the public data contracts.
- `src/game/telemetry/store.ts` owns vehicles, standings, active and completed laps, sectors and events.
- `src/game/telemetry/raceTelemetry.ts` adapts the existing game objects and records actual race transitions.
- `src/game/telemetry/index.ts` is the public entry point.
- `src/main.ts` updates the adapter after each existing race update. The simulation and HUD behavior are unchanged.

Future modules should depend on `TelemetryReader`, not on Three.js objects or on the concrete race manager.

## Data and availability

| Data | Current source | Availability rule |
|---|---|---|
| Vehicle identity, name, player flag | `PlayerCar` and `AICar` | Always captured from the current game objects |
| Position, speed, lap, track distance and progress | Existing vehicle fields | Captured without modification |
| Player heading, steering, slip, yaw and track state | `PlayerCar` | Captured when supplied by the player model |
| AI heading | Existing AI visual rotation | Captured; unsupported AI dynamics remain `null` |
| Lap and best-lap times | Existing race/vehicle fields | Captured when present |
| Sector and completed-lap history | `RaceManager` checkpoint and lap progress | Player only in the current adapter |
| Standings and progress gaps | `RaceManager.getStandings()` | Captured from the current ordering |
| Finish-time gaps | Existing finish times | Available only when both times are known |
| Tires | `TelemetryStore.setTires()` | `null` until a real tire provider supplies data |
| Pit stops | `TelemetryStore.setPitStop()` | `null` until a real pit provider supplies data |

`null` means **not available**. It never means zero, a default tire compound, an estimated temperature or a simulated pit stop. Basic vehicle updates preserve previously supplied tire and pit data; a future provider can update it explicitly.

The current identifiers are `player` and the existing AI names (`IA 1`, etc.). They are sufficient for this game version but are not persistent career driver IDs.

## Timing model

The current track has three checkpoints, so the adapter configures four sectors: start to checkpoint 1, checkpoint 1 to 2, checkpoint 2 to 3, and checkpoint 3 to the finish line. The sector count is derived from `track.checkpoints.length + 1`, not hard-coded as an F1 standard.

- Sector timestamps use the race manager's current lap time.
- Completed lap duration uses `RaceManager.lastLapTime`.
- Event timestamps use `RaceManager.elapsedTime`.
- A lap is accepted only after all preceding sectors have been recorded.
- Out-of-order sectors, missing sectors and ambiguous multiple completions in one update throw an error instead of inventing timestamps.

`activeLaps` contains the current lap and its completed sectors. `laps` contains completed laps. A race reset clears the current session, including its in-memory event history.

## Standings and gaps

`standings` preserves the race manager's ordering. Two kinds of gaps are kept separate:

- `gapToLeaderMeters` and `gapToWinnerMeters` are differences of the existing **progress metric**, clamped at zero. They are not guaranteed physical distances.
- `gapToWinnerSeconds` is calculated only when the relevant finish times exist. It is `null` for running vehicles or incomplete timing data.

## Events and future interfaces

The event history currently contains `sectorCompleted`, `lapCompleted` and `raceFinished` events with sequential identifiers. `pitStopStarted` and `pitStopEnded` are reserved for a future real pit provider. `TelemetryStore.recordEvent()` is available for other real domain events.

`TelemetryReader` exposes snapshots, individual vehicles, standings and events. `TelemetryStore` also provides explicit setters for future tire and pit adapters.

## Integration example

```ts
const telemetry = new RaceTelemetry(race, CONFIG.race.laps);

race.update(deltaTime, input);
telemetry.update(race.getStandings());

const snapshot = telemetry.getSnapshot();
const player = telemetry.getVehicle(PLAYER_TELEMETRY_ID);
```

## Limits

- Sector and completed-lap history is currently collected for the player only. AI vehicles expose their existing basic data and lap times, but not sector history.
- The adapter expects at most one checkpoint or lap completion per race update, matching the current race manager. It rejects ambiguous bursts rather than fabricating intermediate times.
- Telemetry does not correct the existing frame-delta cap, physics model, checkpoint rules or AI behavior.
- Tire and pit data remain unavailable until real providers are connected.
- Event history is in memory only; there is no persistence, network transport or retention limit.
- Progress gaps are not lap-time gaps and must not be presented as such.
- Browser rendering, console output and runtime performance still require separate validation.

## Verification

```bash
npm run typecheck
npm test
npm run build
```
