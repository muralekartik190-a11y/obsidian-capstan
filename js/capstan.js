export class Capstan {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 42;
    this.ropeLength = 640;
    this.angle = 0;
    this.lastTension = 0;
  }

  update(dt, cranking, barge) {
    const anchorX = barge.x - 42;
    const anchorY = barge.y;
    const distance = Math.hypot(anchorX - this.x, anchorY - this.y);
    const shortened = cranking && this.ropeLength > 88;
    if (shortened) {
      this.ropeLength = Math.max(88, this.ropeLength - 102 * dt);
      this.angle += dt * 5.3;
    } else {
      this.angle += dt * 0.18;
    }
    this.lastTension = Math.max(0, distance - this.ropeLength);
    return { anchorX, anchorY, distance, shortened };
  }

  render(ctx, inRange = false, operating = false) {
    ctx.save();
    ctx.translate(this.x, this.y);
    if (inRange) {
      ctx.strokeStyle = operating ? 'rgba(230, 190, 112, .68)' : 'rgba(182, 203, 160, .42)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = 'rgba(7, 15, 18, .42)';
    ctx.beginPath(); ctx.ellipse(0, 30, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#374342';
    ctx.fillRect(-22, 16, 44, 9);
    ctx.fillStyle = '#68736c';
    ctx.fillRect(-19, 13, 38, 4);
    ctx.fillStyle = '#76583e';
    ctx.fillRect(-9, -18, 18, 34);
    ctx.fillStyle = '#b88c57';
    ctx.beginPath(); ctx.ellipse(0, -18, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#323c3b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -18, 25, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.rotate(this.angle);
    ctx.strokeStyle = '#374342'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-37, 0); ctx.lineTo(37, 0); ctx.moveTo(0, -37); ctx.lineTo(0, 37); ctx.stroke();
    ctx.strokeStyle = '#c3a36c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-37, 0); ctx.lineTo(37, 0); ctx.moveTo(0, -37); ctx.lineTo(0, 37); ctx.stroke();
    ctx.fillStyle = '#48504a'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d5b879'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#9b7449';
    ctx.fillRect(-5, 23, 10, 4);
    ctx.fillStyle = '#d3b479';
    for (const x of [-15, 15]) {
      ctx.beginPath(); ctx.arc(x, 20, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
