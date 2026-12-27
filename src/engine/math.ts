export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

export function damp(current: number, target: number, response: number, deltaTime: number): number {
  return lerp(current, target, 1 - Math.exp(-response * deltaTime));
}

export function wrap(value: number, length: number): number {
  return ((value % length) + length) % length;
}
