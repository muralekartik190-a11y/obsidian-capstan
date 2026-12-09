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

export class CleavagePlane extends Hazard {
  constructor(x, y, width, height, offset = 0) {
    super(x,y,width,height,12,'cleavage'); this.phaseTime = 0; this.offset = offset; this.phase = 'safe';
  }
  update(dt) {
    this.phaseTime += dt + (this.offset && this.phaseTime === 0 ? this.offset : 0);
    const cycle = this.phaseTime % 18;
    this.phase = cycle < 10 ? 'safe' : cycle < 14 ? 'warning' : cycle < 16.5 ? 'active' : 'cooldown';
  }
  get dangerous() { return this.phase === 'active'; }
  get warning() { return this.phase === 'warning'; }
  render(ctx) {
    super.render(ctx);
    ctx.save(); ctx.translate(this.x,this.y);
    ctx.strokeStyle = this.dangerous ? '#ff704d' : this.warning ? '#f0c56e' : 'rgba(202,225,216,.52)';
    ctx.lineWidth = this.dangerous ? 4 : 2; ctx.setLineDash(this.phase === 'warning' ? [5,4] : []);
    ctx.beginPath(); ctx.moveTo(-this.width*.48,-this.height*.48); ctx.lineTo(-this.width*.1,-this.height*.08); ctx.lineTo(this.width*.15,-this.height*.2); ctx.lineTo(this.width*.48,this.height*.48); ctx.stroke();
    if (this.warning || this.dangerous) { ctx.fillStyle=this.dangerous?'rgba(255,82,56,.22)':'rgba(240,197,110,.14)'; ctx.fillRect(-this.width/2,-this.height/2,this.width,this.height); }
    if (this.phase === 'cooldown') {
      const burst = this.phaseTime % 18 - 16.5;
      ctx.fillStyle='rgba(232,176,117,.78)';
      for(let i=0;i<7;i++) { const a=i*Math.PI*2/7 + this.offset; const r=10+burst*18; ctx.fillRect(Math.cos(a)*r-2,Math.sin(a)*r-2,4,4); }
    }
    ctx.restore();
  }
}
