export class Fog {
  constructor() {
    this.time = 0;
    this.banks = [
      { x: 270, y: 180, radius: 190, speed: 9, alpha: 0.08 },
      { x: 700, y: 225, radius: 230, speed: -6, alpha: 0.075 },
      { x: 500, y: 490, radius: 170, speed: 5, alpha: 0.06 },
    ];
  }

  update(dt) {
    this.time += dt;
    for (const bank of this.banks) {
      bank.x += bank.speed * dt;
      if (bank.x > 1120) bank.x = -150;
      if (bank.x < -180) bank.x = 1110;
    }
  }

  render(ctx) {
    for (const bank of this.banks) {
      const gradient = ctx.createRadialGradient(bank.x, bank.y, 0, bank.x, bank.y, bank.radius);
      gradient.addColorStop(0, `rgba(208, 227, 204, ${bank.alpha})`);
      gradient.addColorStop(1, 'rgba(208, 227, 204, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(bank.x - bank.radius, bank.y - bank.radius, bank.radius * 2, bank.radius * 2);
    }
  }
}
