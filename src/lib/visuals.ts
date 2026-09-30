/* Pure geometry and ranges of the animated components (testable without React Native). */

/** Slider range for an estimated portion: from 5 g up to three times the estimate. */
export function portionRange(estimateGrams: number): { min: number; max: number } {
  const max = Math.max(50, Math.ceil((Math.max(estimateGrams, 0) * 3) / 5) * 5);
  return { min: 5, max };
}

/** Size of the water tank on the Today screen. */
export const TANK_W = 44;
export const TANK_H = 60;

/** Surface of the water: a sine wave around height `y`, closed along the bottom of the tank. */
export function wavePath(y: number, amplitude: number, phase: number, width = TANK_W, height = TANK_H): string {
  const points: string[] = [];
  for (let x = 0; x <= width; x += 4) {
    const wy = y + amplitude * Math.sin((x / width) * Math.PI * 3 + phase);
    points.push(`${x === 0 ? 'M' : 'L'}${x},${wy.toFixed(2)}`);
  }
  return `${points.join(' ')} L${width},${height} L0,${height} Z`;
}
