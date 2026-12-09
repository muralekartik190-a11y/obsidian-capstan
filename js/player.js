export class Player {
  constructor() {
    this.x = 205;
    this.footY = 388;
    this.velocityX = 0;
    this.width = 18;
    this.height = 52;
    this.facing = -1;
    this.platformIndex = 0;
    this.onLadder = false;
    this.interacting = false;
    this.cranking = false;
    this.state = 'idle';
    this.animationTime = 0;
    this.interactionRange = 90;
    this.notice = '';
    this.noticeTime = 0;
    this.nearCapstan = false;
  }

  get centerY() {
    return this.footY - this.height / 2;
  }

  get bounds() { return { left: this.x-this.width/2, right: this.x+this.width/2, top: this.footY-this.height, bottom: this.footY }; }

  isNear(mechanism) {
    const zone = mechanism.interactionZone;
    return !this.onLadder &&
      this.x >= zone.x-zone.radius && this.x <= zone.x+zone.radius && this.centerY >= zone.y-zone.radius && this.centerY <= zone.y+zone.radius;
  }

  update(input, dt, platforms, ladder, capstan) {
    this.animationTime += dt;
    this.noticeTime = Math.max(0, this.noticeTime - dt);
    const horizontal = (input.isDown('d', 'arrowright') ? 1 : 0) -
      (input.isDown('a', 'arrowleft') ? 1 : 0);
    const up = input.isDown('w', 'arrowup');
    const down = input.isDown('s', 'arrowdown');

    if (this.onLadder) {
      this.velocityX = 0;
      this.x = ladder.x;
      if (up) this.footY -= 96 * dt;
      if (down) this.footY += 96 * dt;
      if (this.footY <= ladder.top) {
        this.footY = ladder.top;
        this.platformIndex = 1;
        this.onLadder = false;
      } else if (this.footY >= ladder.bottom) {
        this.footY = ladder.bottom;
        this.platformIndex = 0;
        this.onLadder = false;
      }
      this.state = 'climb';
      return;
    }

    const platform = platforms[this.platformIndex];
    this.footY = platform.top;
    this.velocityX += horizontal * 440 * dt;
    this.velocityX *= Math.exp(-7.5 * dt);
    this.velocityX = Math.max(-118, Math.min(118, this.velocityX));
    this.x += this.velocityX * dt;
    this.x = Math.max(platform.left + this.width / 2, Math.min(platform.right - this.width / 2, this.x));

    const atLadder = Math.abs(this.x - ladder.x) <= 17;
    if (atLadder && ((up && this.platformIndex === 0) || (down && this.platformIndex === 1))) {
      this.onLadder = true;
      this.x = ladder.x;
      this.velocityX = 0;
      this.state = 'climb';
      return;
    }

    if (Math.abs(horizontal) > 0) {
      this.facing = horizontal;
      this.state = Math.hypot(this.x - capstan.x, this.centerY - capstan.y) <= this.interactionRange + 12
        ? 'walk'
        : 'reposition';
    } else if (Math.abs(this.velocityX) > 5) {
      this.state = Math.hypot(this.x - capstan.x, this.centerY - capstan.y) <= this.interactionRange + 12
        ? 'walk'
        : 'reposition';
    } else {
      this.velocityX = 0;
      this.state = this.interacting ? 'operate' : 'idle';
    }
  }

  render(ctx) {
    const walking = this.state === 'walk' || this.state === 'reposition';
    const climbing = this.state === 'climb';
    const operating = this.state === 'operate';
    const repositioning = this.state === 'reposition';
    const cycle = this.animationTime * (climbing ? 8 : repositioning ? 13 : 10);
    const stride = walking || climbing ? Math.sin(cycle) * (repositioning ? 5 : 4) : 0;
    const breathe = this.state === 'idle' ? Math.sin(this.animationTime * 2.4) * .8 : 0;
    const lean = operating ? -2 : 0;

    ctx.save();
    ctx.translate(this.x, this.footY + breathe);
    ctx.fillStyle = 'rgba(4, 13, 16, .44)';
    ctx.beginPath(); ctx.ellipse(0, 1, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.scale(this.facing, 1);
    ctx.translate(lean, 0);

    const legSwing = climbing ? Math.sin(cycle) * 5 : stride;
    ctx.strokeStyle = '#303d3b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -23); ctx.lineTo(-4 + legSwing, -9);
    ctx.moveTo(3, -23); ctx.lineTo(4 - legSwing, -9);
    ctx.stroke();
    ctx.fillStyle = '#b58a57';
    ctx.beginPath();
    ctx.ellipse(-4 + legSwing, -5, 6, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(4 - legSwing, -5, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#a86d42';
    ctx.beginPath();
    ctx.moveTo(-8, -44); ctx.lineTo(7, -44); ctx.lineTo(9, -24);
    ctx.lineTo(5, -20); ctx.lineTo(-7, -21); ctx.lineTo(-10, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d1a26a';
    ctx.fillRect(-8, -42, 3, 16);
    ctx.fillStyle = '#313f3d';
    ctx.fillRect(-10, -27, 19, 4);
    ctx.fillStyle = '#d4c38f';
    ctx.fillRect(-2, -40, 4, 8);

    const armAngle = operating ? -.75 : walking ? Math.sin(cycle + Math.PI) * .38 : -.12;
    ctx.strokeStyle = '#313b39';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(6, -40);
    ctx.lineTo(10 + Math.sin(armAngle) * 7, -32 + Math.cos(armAngle) * 7);
    ctx.stroke();
    ctx.strokeStyle = '#b88450';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-7, -40);
    if (operating && this.cranking) {
      const crankReach = Math.sin(this.animationTime * 8) * 3;
      ctx.lineTo(-14, -34 + crankReach);
    } else {
      ctx.lineTo(-10 + Math.sin(armAngle) * 6, -31 + Math.cos(armAngle) * 6);
    }
    ctx.stroke();

    ctx.fillStyle = '#c99c62';
    ctx.beginPath(); ctx.arc(0, -49, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#debb77';
    ctx.beginPath(); ctx.ellipse(0, -55, 9, 4, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5c4c37';
    ctx.fillRect(-9, -56, 18, 3);
    ctx.fillStyle = '#b8d0b4';
    ctx.fillRect(-2, -50, 5, 2);
    ctx.fillStyle = 'rgba(232, 195, 115, .75)';
    ctx.beginPath(); ctx.arc(8, -55, 1.5, 0, Math.PI * 2); ctx.fill();
    if (operating && this.cranking) {
      ctx.strokeStyle = 'rgba(222, 190, 123, .72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-14, -36, 3 + Math.sin(this.animationTime * 12), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}
