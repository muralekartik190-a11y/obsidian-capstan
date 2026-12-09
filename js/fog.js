const FOG_PROFILES = [
  { visibility: 100, floor: 82, speed: 5, density: .45, cycle: 48 },
  { visibility: 100, floor: 65, speed: 9, density: .7, cycle: 36 },
  { visibility: 100, floor: 48, speed: 14, density: 1, cycle: 27 },
];

export class Fog {
  constructor(level = 1) {
    this.time = 0; this.profile = FOG_PROFILES[Math.min(2, Math.max(0, level - 1))];
    this.visibility = 100; this.targetVisibility = 100; this.warning = false;
    this.nextBank = 12; this.banks = Array.from({ length: 5 }, (_, i) => ({ x: i * 260 - 100, y: 120 + (i % 3) * 140, radius: 150 + i % 2 * 90, speed: this.profile.speed * (i % 2 ? -1 : 1), alpha: .025 }));
    this.particles = Array.from({ length: 46 }, (_, i) => ({ x: (i * 137) % 960, y: 80 + (i * 71) % 430, r: 1 + (i % 4) }));
  }
  update(dt) {
    this.time += dt;
    if (this.time >= this.nextBank) {
      const p = this.profile;
      this.targetVisibility = p.floor + Math.random() * (100 - p.floor);
      this.nextBank = this.time + p.cycle * (.8 + Math.random() * .6);
    }
    this.visibility += (this.targetVisibility - this.visibility) * (1 - Math.exp(-dt * .055));
    this.warning = this.visibility < 82;
    for (const b of this.banks) { b.x += b.speed * dt; if (b.x > 1160) b.x = -200; if (b.x < -220) b.x = 1160; }
    for (const p of this.particles) { p.x += this.profile.speed * .35 * dt; p.y += Math.sin(this.time + p.r) * dt * 2; if (p.x > 980) p.x = -20; }
  }
  targetVisibilityAt(x, y) {
    const local = this.banks.reduce((sum, b) => sum + Math.max(0, 1 - Math.hypot(x-b.x,y-b.y)/b.radius) * b.alpha, 0);
    return Math.max(this.profile.floor, this.visibility - local * 190);
  }
  render(ctx) {
    const density = (100 - this.visibility) / 100 * this.profile.density;
    for (const b of this.banks) {
      const gradient = ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.radius);
      gradient.addColorStop(0, `rgba(208,227,204,${.035 + density * .12})`); gradient.addColorStop(1,'rgba(208,227,204,0)');
      ctx.fillStyle=gradient; ctx.fillRect(b.x-b.radius,b.y-b.radius,b.radius*2,b.radius*2);
    }
    ctx.fillStyle = `rgba(190,211,201,${.05 + density * .08})`;
    for (const p of this.particles) { ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); }
  }
}
