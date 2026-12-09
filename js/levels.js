import { Hazard } from './hazards.js';

export function createLevel() {
  return {
    start: { x: 785, y: 360 },
    capstan: { x: 132, y: 355 },
    dock: { x: 176, y: 356, width: 168, height: 102 },
    hazards: [
      new Hazard(650, 337, 75, 43, 19),
      new Hazard(360, 413, 82, 50, 22),
    ],
  };
}
