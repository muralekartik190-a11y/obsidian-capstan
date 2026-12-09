export class Chain {
  constructor() {
    this.links = 28;
    this.phase = 0;
  }

  update(dt, cranking) {
    this.phase += dt * (cranking ? 5 : 1);
  }

  render(ctx, start, end, slack = 0) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const bend = Math.min(34, slack * 0.12);
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c5a96e';
    ctx.beginPath();
    for (let i = 0; i <= this.links; i++) {
      const t = i / this.links;
      const x = start.x + dx * t;
      const y = start.y + dy * t + Math.sin(t * Math.PI) * bend;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i <= this.links; i++) {
      const t = i / this.links;
      const x = start.x + dx * t;
      const y = start.y + dy * t + Math.sin(t * Math.PI) * bend;
      ctx.fillStyle = i % 2 ? '#e2c98c' : '#9a8155';
      ctx.beginPath(); ctx.arc(x, y, i % 2 ? 2 : 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
