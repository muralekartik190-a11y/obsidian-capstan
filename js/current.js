const PROFILES = [
  { base: 12, variation: 3, surge: 5, changeRate: .10, surgeEvery: 17, surgeLength: 2.6, predictability: .9 },
  { base: 20, variation: 8, surge: 14, changeRate: .22, surgeEvery: 13, surgeLength: 3.2, predictability: .55 },
  { base: 34, variation: 8, surge: 26, changeRate: .22, surgeEvery: 13, surgeLength: 3.5, predictability: .65 },
];

export class Current {
  constructor(level = 1) {
    this.level = Math.max(1, Math.floor(level));
    this.profile = PROFILES[Math.min(PROFILES.length - 1, this.level - 1)];
    this.time = 0; this.angle = 0; this.targetAngle = 0;
    this.strength = this.profile.base; this.targetStrength = this.profile.base;
    this.surge = 0; this.nextChange = 4; this.nextSurge = this.profile.surgeEvery;
    this.surgeWarning = 0;
    this.particles = Array.from({ length: 44 }, (_, i) => ({ x: (i * 197 + 31) % 960, y: 283 + ((i * 83) % 188), speed: 20 + (i % 5) * 7, length: 8 + (i % 4) * 3 }));
  }

  update(dt) {
    this.time += dt;
    const p = this.profile;
    this.surgeWarning = this.level >= 3 ? Math.max(0, 3 - (this.nextSurge - this.time)) : 0;
    if (this.time >= this.nextChange) {
      const unpredictability = 1 - p.predictability;
      this.targetAngle += (Math.random() - .5) * (.25 + unpredictability * .85);
      this.targetAngle = Math.max(-.7, Math.min(.7, this.targetAngle));
      this.targetStrength = p.base + (Math.random() * 2 - 1) * p.variation;
      this.nextChange = this.time + (2.8 + Math.random() * 4.2) * (1 + p.predictability);
    }
    if (this.time >= this.nextSurge) {
      this.surge = p.surge;
      this.surgeWarning = 0;
      this.nextSurge = this.time + p.surgeEvery * (.55 + Math.random() * (1.2 + (1-p.predictability)));
    }
    this.surge *= Math.exp(-dt / p.surgeLength);
    this.angle += (this.targetAngle - this.angle) * (1 - Math.exp(-p.changeRate * dt * 5));
    this.strength += (this.targetStrength - this.strength) * (1 - Math.exp(-p.changeRate * dt));
    for (const particle of this.particles) {
      particle.x -= Math.cos(this.angle) * (particle.speed + this.surge) * dt;
      particle.y -= Math.sin(this.angle) * (particle.speed + this.surge) * dt;
      if (particle.x < -20 || particle.y < 278 || particle.y > 490) { particle.x = 980; particle.y = 285 + Math.random() * 190; }
    }
  }

  get magnitude() { return Math.max(0, this.strength + this.surge); }
  horizontalAt() { return Math.cos(this.angle) * this.magnitude; }
  verticalAt() { return Math.sin(this.angle) * this.magnitude * .48; }
  directionText() { return this.angle < -.12 ? '↗' : this.angle > .12 ? '↘' : '→'; }

  render(ctx) {
    ctx.save(); ctx.strokeStyle = `rgba(177,219,194,${.22 + Math.min(.28, this.surge / 60)})`; ctx.lineWidth = 1;
    for (const particle of this.particles) {
      ctx.beginPath(); ctx.moveTo(particle.x, particle.y);
      ctx.lineTo(particle.x + Math.cos(this.angle) * particle.length, particle.y + Math.sin(this.angle) * particle.length); ctx.stroke();
    }
    ctx.restore();
  }
}
