const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Verlet chain with fixed endpoints and distance constraints. Length is the
// sum of segment rest lengths, so it can never become negative or stretch.
export class Chain {
  constructor(segments = 36) {
    this.count = segments;
    this.points = Array.from({ length: segments + 1 }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
    this.length = 0;
    this.segmentLength = 0;
    this.tension = 0;
    this.slack = 0;
    this.anchor = { x: 0, y: 0 };
    this.attachment = { x: 0, y: 0 };
    this.phase = 0;
  }

  update(dt, start, end, length, cranking = false, obstacles = []) {
    this.anchor = { ...start }; this.attachment = { ...end };
    this.length = Math.max(0, length);
    this.segmentLength = this.length / this.count;
    this.phase += dt * (cranking ? 8 : 1.2);
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    this.slack = Math.max(0, this.length - distance);
    this.tension = Math.max(0, distance - this.length);

    const pts = this.points;
    if (distance > this.length && distance > 0) {
      const scale = this.length / distance;
      const corrected = { x: start.x + (end.x - start.x) * scale, y: start.y + (end.y - start.y) * scale };
      end.x = corrected.x; end.y = corrected.y;
    }
    for (let i = 0; i <= this.count; i++) {
      const t = i / this.count;
      const sag = this.slack > 0 ? Math.min(90, Math.sqrt(this.slack) * 2.3) : 0;
      const x = start.x + (end.x - start.x) * t;
      const y = start.y + (end.y - start.y) * t + Math.sin(Math.PI * t) * sag;
      const p = pts[i];
      if (!this.initialized || cranking) { p.x = x; p.y = y; p.px = x; p.py = y; }
      else {
        const vx = (p.x - p.px) * .96, vy = (p.y - p.py) * .96;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + 180 * dt * dt;
      }
    }
    this.initialized = true;
    // Constraint passes preserve the segment lengths and pinned endpoints.
    for (let pass = 0; pass < 7; pass++) {
      pts[0].x = start.x; pts[0].y = start.y;
      pts[this.count].x = end.x; pts[this.count].y = end.y;
      for (let i = 0; i < this.count; i++) {
        const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const error = (d - this.segmentLength) / d;
        if (i > 0) { a.x += dx * error * .5; a.y += dy * error * .5; }
        if (i + 1 < this.count) { b.x -= dx * error * .5; b.y -= dy * error * .5; }
      }
      this.resolveObstacles(obstacles);
    }
    pts[0].x = start.x; pts[0].y = start.y;
    pts[this.count].x = end.x; pts[this.count].y = end.y;
  }

  resolveObstacles(obstacles) {
    for (const p of this.points.slice(1, -1)) for (const o of obstacles) {
      if (o.kind === 'cleavage' && !o.dangerous) continue;
      const cx = clamp(p.x, o.x - o.width / 2, o.x + o.width / 2);
      const cy = clamp(p.y, o.y - o.height / 2, o.y + o.height / 2);
      let dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
      if (d < 3) { if (!d) dy = -1, d = 1; p.x = cx + dx / d * 3; p.y = cy + dy / d * 3; }
    }
  }

  render(ctx) {
    const pts = this.points;
    ctx.save(); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = this.tension > 0 ? '#e0b978' : '#b59a6b';
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    for (let i = 0; i < pts.length; i += 2) {
      ctx.fillStyle = i % 4 ? '#d9bf82' : '#8c7652';
      ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
