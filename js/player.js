export class Player {
  constructor() {
    this.steering = 0;
    this.cranking = false;
    this.stamina = 1;
  }

  update(input, dt) {
    const up = input.isDown('w', 'arrowup');
    const down = input.isDown('s', 'arrowdown');
    this.steering = (down ? 1 : 0) - (up ? 1 : 0);
    this.cranking = input.isDown(' ', 'e') || input.pointer.down;
    this.stamina = Math.min(1, this.stamina + dt * (this.cranking ? -0.07 : 0.19));
  }
}
