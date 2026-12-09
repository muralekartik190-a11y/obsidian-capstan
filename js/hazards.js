export class Hazard {
  constructor(x, y, width, height, damage = 18, kind = 'reef') {
    this.x = x; this.y = y; this.width = width; this.height = height;
    this.damage = damage; this.kind = kind;
  }

  get bounds() {
    return {
      left: this.x - this.width / 2 + 5,
      right: this.x + this.width / 2 - 5,
      top: this.y - this.height / 2 + 7,
      bottom: this.y + this.height / 2 - 3,
    };
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = '#17262b';
    ctx.beginPath();
    ctx.moveTo(-this.width / 2, this.height / 2);
    ctx.lineTo(-this.width * .42, -this.height * .1);
    ctx.lineTo(-this.width * .15, -this.height / 2);
    ctx.lineTo(this.width * .1, -this.height * .18);
    ctx.lineTo(this.width * .32, -this.height * .42);
    ctx.lineTo(this.width / 2, this.height / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#283b3c';
    ctx.beginPath();
    ctx.moveTo(-this.width * .42, this.height * .24);
    ctx.lineTo(-this.width * .15, -this.height * .34);
    ctx.lineTo(this.width * .08, -this.height * .12);
    ctx.lineTo(this.width * .3, -this.height * .3);
    ctx.lineTo(this.width * .43, this.height * .25);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(136, 179, 166, .72)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-this.width * .38, -this.height * .06); ctx.lineTo(-this.width * .15, -this.height / 2); ctx.lineTo(this.width * .02, -this.height * .15); ctx.stroke();
    ctx.strokeStyle = 'rgba(93, 143, 143, .46)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(this.width * .08, -this.height * .18); ctx.lineTo(this.width * .29, this.height * .28); ctx.lineTo(this.width * .06, this.height * .4); ctx.stroke();
    ctx.fillStyle = 'rgba(201, 165, 104, .28)';
    ctx.beginPath(); ctx.ellipse(0, this.height / 2 - 2, this.width * .58, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
