const STATE_COLORS = {
  idle: '#65736e',
  ready: '#b7cc9d',
  rotating: '#e5c27b',
  locked: '#93aaa1',
  pulling: '#d99d62',
  released: '#89928a',
};

export class Capstan {
  constructor(x, y, options = {}) {
    this.x = x;
    this.y = y;
    this.radius = 42;
    this.interactionZone = { x, y, radius: 90 };
    this.chainAttachment = { x: x + 29, y: y + 1 };
    this.available = options.available ?? true;
    this.ropeLength = 640;
    this.minimumRopeLength = 88;
    this.state = 'idle';
    this.stateTime = 0;
    this.stateFeedback = '';
    this.feedbackTime = 0;
    this.wasEngaged = false;
    this.wasAvailable = this.available;
    this.releaseTime = 0;
    this.strokeActive = false;
    this.strokeDuration = .16;
    this.strokeElapsed = 0;
    this.strokeCooldown = 0;
    this.strokeStep = 20;
    this.strokeQuality = 1;
    this.pawlFlash = 0;
    this.strokeAngle = Math.PI / 6;
    this.rotationSteps = 0;
    this.chainFullReported = false;
    this.wheelAngle = 0;
    this.strokeStartAngle = 0;
    this.strokeTargetAngle = 0;
    this.visualWheelAngle = 0;
    this.lastTension = 0;
  }

  containsPoint(x, y) {
    return Math.hypot(x - this.x, y - this.y) <= this.radius + 13;
  }

  setFeedback(message, duration = 1) {
    this.stateFeedback = message;
    this.feedbackTime = duration;
  }

  setState(state) {
    if (this.state !== state) {
      this.state = state;
      this.stateTime = 0;
    }
  }

  update(dt, controls, barge) {
    this.stateTime += dt;
    this.feedbackTime = Math.max(0, this.feedbackTime - dt);
    this.strokeCooldown = Math.max(0, this.strokeCooldown - dt);
    this.lastTension = this.measureTension(barge);
    this.pawlFlash = Math.max(0, this.pawlFlash - dt);

    if (this.strokeActive) this.advanceStroke(dt);

    if (!this.available) {
      if (this.wasAvailable) this.setFeedback('CAPSTAN LOCKED OUT');
      this.wasAvailable = false;
      this.wasEngaged = false;
      this.setState('locked');
      return;
    }
    this.wasAvailable = true;

    const engaged = controls.nearby && controls.engaged;
    if (!engaged) {
      if (this.wasEngaged) {
        this.wasEngaged = false;
        this.releaseTime = .42;
      }
      this.chainFullReported = false;
      if (this.strokeActive) {
        this.setState('rotating');
      } else if (this.releaseTime > 0) {
        this.releaseTime = Math.max(0, this.releaseTime - dt);
        this.setState('released');
      } else {
        this.setState(controls.nearby ? 'ready' : 'idle');
      }
      return;
    }

    this.wasEngaged = true;
    this.releaseTime = 0;
    if (this.strokeActive) {
      this.setState('rotating');
      return;
    }

    if (!controls.ratchetDown) {
      this.strokeCooldown = 0;
      this.chainFullReported = false;
      this.setState(this.lastTension > 1 ? 'pulling' : this.rotationSteps ? 'locked' : 'ready');
      return;
    }

    if (this.strokeCooldown > 0) {
      this.setState(this.lastTension > 1 ? 'pulling' : this.rotationSteps ? 'locked' : 'ready');
      return;
    }

    if (this.ropeLength <= this.minimumRopeLength) {
      this.setState('locked');
      if (!this.chainFullReported) {
        this.setFeedback('CHAIN FULLY HAULED');
        this.chainFullReported = true;
      }
      this.strokeCooldown = .24;
      return;
    }

    this.startStroke(barge);
  }

  measureTension(barge) {
    const distance = Math.hypot(barge.x - 42 - this.x, barge.y - this.y);
    return Math.max(0, distance - this.ropeLength);
  }

  startStroke(barge) {
    this.strokeStartAngle = this.wheelAngle;
    this.strokeTargetAngle = this.wheelAngle + this.strokeAngle;
    this.visualWheelAngle = this.strokeStartAngle;
    this.wheelAngle = this.strokeTargetAngle;
    this.strokeElapsed = 0;
    this.strokeActive = true;
    this.strokeCooldown = .2;
    const overload = Math.min(.72, this.lastTension / 150);
    this.strokeQuality = Math.max(.28, 1 - overload);
    this.ropeLength = Math.max(this.minimumRopeLength, this.ropeLength - this.strokeStep * this.strokeQuality);
    this.rotationSteps += 1;
    this.strokeSequence = (this.strokeSequence || 0) + 1;
    this.lastTension = this.measureTension(barge);
    this.setState('rotating');
    this.pawlFlash = .18;
    this.setFeedback(`RATCHET STEP ${this.rotationSteps}  ·  CHAIN IN`, .42);
  }

  advanceStroke(dt) {
    this.strokeElapsed = Math.min(this.strokeDuration, this.strokeElapsed + dt);
    const linear = this.strokeElapsed / this.strokeDuration;
    const eased = 1 - (1 - linear) * (1 - linear);
    this.visualWheelAngle = this.strokeStartAngle +
      (this.strokeTargetAngle - this.strokeStartAngle) * eased;
    if (linear >= 1) {
      this.strokeActive = false;
      this.visualWheelAngle = this.strokeTargetAngle;
      this.setState(this.lastTension > 1 ? 'pulling' : 'locked');
    }
  }

  render(ctx, inRange = false) {
    const stateColor = this.available ? STATE_COLORS[this.state] : '#d77962';
    const rotating = this.state === 'rotating';
    const released = this.state === 'released';
    const pawlLift = rotating ? Math.sin(this.stateTime * 32) * 2 : released ? 6 : this.pawlFlash > 0 ? 3 : 0;

    ctx.save();
    ctx.translate(this.x, this.y);

    if (inRange) {
      const zone = ctx.createRadialGradient(0, 0, 34, 0, 0, this.interactionZone.radius);
      zone.addColorStop(0, 'rgba(187, 208, 167, .08)');
      zone.addColorStop(1, 'rgba(187, 208, 167, 0)');
      ctx.fillStyle = zone;
      ctx.beginPath(); ctx.arc(0, 0, this.interactionZone.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = this.available ? stateColor : 'rgba(215, 121, 98, .8)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(0, 0, this.interactionZone.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = 'rgba(7, 15, 18, .42)';
    ctx.beginPath(); ctx.ellipse(0, 30, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#374342';
    ctx.fillRect(-22, 16, 44, 9);
    ctx.fillStyle = '#68736c';
    ctx.fillRect(-19, 13, 38, 4);

    ctx.fillStyle = '#303d3b';
    ctx.fillRect(-19, -31, 38, 49);
    ctx.fillStyle = '#76583e';
    ctx.fillRect(-14, -34, 28, 48);
    ctx.fillStyle = '#bb925e';
    ctx.beginPath(); ctx.ellipse(0, -34, 14, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#604a35';
    ctx.beginPath(); ctx.ellipse(0, 14, 14, 5, 0, 0, Math.PI); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.rect(-14, -34, 28, 48); ctx.clip();
    ctx.translate(0, -8);
    ctx.rotate(this.visualWheelAngle * .55);
    ctx.strokeStyle = 'rgba(220, 184, 124, .78)';
    ctx.lineWidth = 2;
    for (let y = -50; y <= 35; y += 9) {
      ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y + 11); ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(0, -13);
    ctx.rotate(this.visualWheelAngle);
    ctx.fillStyle = '#303b3a';
    ctx.strokeStyle = '#c2a16a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const angle = i * Math.PI / 12;
      const radius = i % 2 === 0 ? 30 : 25;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#b18b58';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 7, Math.sin(angle) * 7);
      ctx.lineTo(Math.cos(angle) * 22, Math.sin(angle) * 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#49514c';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ddbd7b';
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#293534';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(29, -39); ctx.lineTo(17, -31 - pawlLift); ctx.lineTo(10, -27 - pawlLift); ctx.stroke();
    ctx.strokeStyle = '#b59a6b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(29, -39); ctx.lineTo(17, -31 - pawlLift); ctx.lineTo(10, -27 - pawlLift); ctx.stroke();
    ctx.fillStyle = '#48504a';
    ctx.beginPath(); ctx.arc(29, -39, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cdb179';
    ctx.beginPath(); ctx.arc(29, -39, 2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#9b7449';
    ctx.fillRect(22, -1, 8, 6);
    ctx.strokeStyle = '#d3b479';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(31, 2, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#303b3a';
    ctx.beginPath(); ctx.arc(31, 2, 2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#202a2b';
    ctx.beginPath(); ctx.arc(48, -42, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = stateColor;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(48, -42, 10, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(48 + Math.cos(angle) * 6, -42 + Math.sin(angle) * 6);
      ctx.lineTo(48 + Math.cos(angle) * 8, -42 + Math.sin(angle) * 8);
      ctx.stroke();
    }
    ctx.strokeStyle = '#e5d19c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(48, -42);
    ctx.lineTo(48 + Math.cos(this.visualWheelAngle - Math.PI / 2) * 7, -42 + Math.sin(this.visualWheelAngle - Math.PI / 2) * 7);
    ctx.stroke();
    ctx.fillStyle = '#d2bc83';
    ctx.beginPath(); ctx.arc(48, -42, 2, 0, Math.PI * 2); ctx.fill();

    if (rotating) {
      ctx.strokeStyle = 'rgba(236, 199, 123, .74)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -13, 36, this.visualWheelAngle - .25, this.visualWheelAngle + .35); ctx.stroke();
    }
    ctx.fillStyle = stateColor;
    ctx.beginPath(); ctx.arc(-22, -37, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
