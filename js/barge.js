export class Barge {
  constructor(config = {}) {
    this.x = config.x ?? 800;
    this.y = config.y ?? 360;
    this.vx = 0;
    this.vy = 0;
    this.accelerationX = 0; this.accelerationY = 0;
    this.mass = 8.5; this.friction = 0.22; this.waterResistance = 0.48;
    this.chainStiffness = 30; this.maxChainForce = 310; this.currentScale = 1;
    this.chainTension = 0; this.wakeStrength = 0;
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
    const wake = this.wakeStrength || 0;
    ctx.strokeStyle = `rgba(166, 218, 202, ${.12 + wake * .23})`;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const phase = time * (2.2 + i * .3) + i * 1.7;
      const spread = 67 + i * 12 + Math.sin(phase) * 4 + wake * 10;
      ctx.beginPath(); ctx.ellipse(this.x - 18, this.y + 17, spread, 7 + i * 2, 0, .12, Math.PI * 1.88); ctx.stroke();
    }
    ctx.translate(this.x, this.y + Math.sin(time * 2.2) * 2);
    ctx.fillStyle = 'rgba(7, 16, 19, .45)';
    ctx.beginPath(); ctx.ellipse(0, 27, 68, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#101b20';
    ctx.beginPath();
    ctx.moveTo(-62, -21); ctx.lineTo(62, -21); ctx.lineTo(53, 14);
    ctx.lineTo(40, 25); ctx.quadraticCurveTo(0, 32, -45, 24); ctx.lineTo(-59, 12); ctx.closePath(); ctx.fill();
    const hull = ctx.createLinearGradient(0, -20, 0, 28);
    hull.addColorStop(0, '#bd8b59');
    hull.addColorStop(.5, '#986d49');
    hull.addColorStop(1, '#624d3b');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(-57, -20); ctx.lineTo(57, -20); ctx.lineTo(49, 12);
    ctx.lineTo(39, 20); ctx.quadraticCurveTo(0, 27, -43, 19); ctx.lineTo(-53, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(229, 188, 128, .75)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-52, -11); ctx.lineTo(53, -11); ctx.stroke();
    ctx.strokeStyle = 'rgba(68, 48, 34, .68)';
    ctx.lineWidth = 1;
    for (const y of [-3, 5, 13]) {
      ctx.beginPath(); ctx.moveTo(-48, y); ctx.lineTo(47, y); ctx.stroke();
    }
    ctx.fillStyle = '#303d3b';
    ctx.fillRect(-4, -45, 43, 23);
    ctx.fillStyle = '#485550';
    ctx.fillRect(-7, -47, 49, 5);
    ctx.fillStyle = '#a7b2a1';
    ctx.fillRect(1, -40, 13, 9);
    ctx.fillStyle = '#71837b';
    ctx.fillRect(19, -40, 13, 9);
    ctx.fillStyle = '#28312f';
    ctx.fillRect(-47, -38, 38, 15);
    ctx.fillStyle = '#af8753';
    ctx.fillRect(-43, -36, 16, 12);
    ctx.fillRect(-25, -36, 12, 12);
    ctx.fillStyle = '#d0aa70';
    ctx.fillRect(-41, -38, 12, 2);
    ctx.fillRect(-24, -38, 10, 2);
    ctx.fillStyle = '#3a4541';
    ctx.fillRect(45, -29, 8, 10);
    ctx.fillStyle = '#d5b06e';
    ctx.fillRect(47, -28, 4, 5);
    ctx.fillStyle = 'rgba(226, 180, 103, .22)';
    ctx.beginPath(); ctx.arc(49, -26, 14 + Math.sin(time * 4) * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d5b06e';
    ctx.fillRect(47, -28, 4, 5);
    ctx.fillStyle = '#758079';
    ctx.fillRect(-57, -19, 4, 34);
    ctx.fillRect(53, -19, 4, 33);
    for (const x of [-49, -18, 17, 47]) {
      ctx.fillStyle = '#c9a36b';
      ctx.beginPath(); ctx.arc(x, 17, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
