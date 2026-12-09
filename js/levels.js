import { Hazard } from './hazards.js';

export function createLevel() {
  return {
    start: { x: 785, y: 360 },
    capstan: { x: 132, y: 355 },
    dock: { x: 176, y: 356, width: 168, height: 102 },
    target: { x: 176, y: 356, width: 98, height: 70, requiredSpeed: 13, settleTime: 1.1 },
    platforms: [
      { id: 'station', left: 22, right: 246, top: 388 },
      { id: 'quay', left: 88, right: 267, top: 288 },
    ],
    ladder: { x: 244, top: 288, bottom: 388 },
    hazards: [
      new Hazard(650, 337, 75, 43, 19),
      new Hazard(360, 413, 82, 50, 22),
    ],
  };
}
