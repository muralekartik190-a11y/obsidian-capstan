export class Current {
  constructor() {
    this.time = 0;
    this.particles = Array.from({ length: 44 }, (_, i) => ({
      x: (i * 197 + 31) % 960,
      y: 283 + ((i * 83) % 188),
      speed: 20 + (i % 5) * 7,
      length: 8 + (i % 4) * 3,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const particle of this.particles) {
      particle.x -= particle.speed * dt;
      if (particle.x < -20) particle.x = 980;
    }
  }

  horizontalAt(x, y) {
    return 17 + Math.sin(this.time * 0.9 + x * 0.006) * 9 + Math.cos(y * 0.025) * 3;
  }

  verticalAt(x, y) {
    return Math.sin(this.time * 1.2 + x * 0.01 + y * 0.02) * 7;
  }

  render(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(177, 219, 194, .27)';
    ctx.lineWidth = 1;
    for (const particle of this.particles) {
      ctx.beginPath();
      ctx.moveTo(particle.x, particle.y);
      ctx.lineTo(particle.x + particle.length, particle.y - 1);
      ctx.stroke();
    }
    ctx.restore();
  }
}
