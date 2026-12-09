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

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = '#172d2a';
    ctx.beginPath(); ctx.ellipse(0, 23, 58, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#856b47';
    ctx.fillRect(-9, -18, 18, 44);
    ctx.fillStyle = '#c9a66c';
    ctx.beginPath(); ctx.ellipse(0, -19, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.rotate(this.angle);
    ctx.strokeStyle = '#d1b782'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-37, 0); ctx.lineTo(37, 0); ctx.moveTo(0, -37); ctx.lineTo(0, 37); ctx.stroke();
    ctx.fillStyle = '#5e4935'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dbbd81'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#314744'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, -19, 24, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}
