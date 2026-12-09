export class Barge {
  constructor(config = {}) {
    this.x = config.x ?? 800;
    this.y = config.y ?? 360;
    this.vx = 0;
    this.vy = 0;
    this.width = 124;
    this.height = 54;
    this.hull = 100;
    this.damageCooldown = 0;
    this.hitHazards = new Set();
    this.bob = 0;
  }

  get bounds() {
    return {
      left: this.x - this.width / 2 + 8,
      right: this.x + this.width / 2 - 8,
      top: this.y - this.height / 2 + 5,
      bottom: this.y + this.height / 2 - 4,
    };
  }

  render(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y + Math.sin(time * 2.2) * 2);
    ctx.fillStyle = '#0d2427';
    ctx.beginPath();
    ctx.moveTo(-61, -20); ctx.lineTo(61, -20); ctx.lineTo(48, 23);
    ctx.quadraticCurveTo(0, 37, -49, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a7774e';
    ctx.beginPath();
    ctx.moveTo(-57, -22); ctx.lineTo(57, -22); ctx.lineTo(46, 17);
    ctx.quadraticCurveTo(0, 28, -46, 17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d3a875'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-49, -12); ctx.lineTo(50, -12); ctx.stroke();
    ctx.fillStyle = '#354845'; ctx.fillRect(-21, -37, 42, 15);
    ctx.fillStyle = '#b7c8b0'; ctx.fillRect(-16, -33, 13, 8);
    ctx.fillStyle = '#71877a'; ctx.fillRect(2, -33, 12, 8);
    ctx.fillStyle = '#e0bd7d'; ctx.fillRect(47, -26, 8, 8);
    ctx.restore();
  }
}
