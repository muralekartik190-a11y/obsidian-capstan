import { Player } from './player.js';
import { Capstan } from './capstan.js';
import { Chain } from './chain.js';
import { Barge } from './barge.js';
import { updateBargePhysics } from './physics.js';
import { checkBargeHazards } from './collision.js';
import { CollisionSystem, CollisionCategory } from './collision.js';
import { Current } from './current.js';
import { Fog } from './fog.js';
import { HUD } from './hud.js';
import { createLevel } from './levels.js';
import { Progression } from './progression.js';

const WIDTH = 960;
const HEIGHT = 600;

export class Game {
  constructor(canvas, input) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) throw new Error('A 2D canvas context is not available.');
    this.input = input;
    this.state = 'menu';
    this.player = new Player();
    this.levelNumber = 1;
    this.current = new Current(this.levelNumber);
    this.fog = new Fog(this.levelNumber);
    this.hud = new HUD();
    this.progression = new Progression();
    this.unlockedLevel = this.progression.unlockedLevel;
    this.collisions = new CollisionSystem();
    this.elapsed = 0;
    this.time = 0;
    this.lastRatchetSoundStep = 0;
    this.audioContext = null;
    this.lastFrame = 0;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.resetLevel();
  }

  resetLevel() {
    const level = createLevel(this.levelNumber);
    this.current = new Current(this.levelNumber);
    this.fog = new Fog(this.levelNumber);
    this.player = new Player();
    this.capstan = new Capstan(level.capstan.x, level.capstan.y);
    this.capstans = (level.capstans || [level.capstan]).map((p) => new Capstan(p.x, p.y));
    this.stationIndex = 0;
    this.barge = new Barge(level.start);
    const initialAttach = { x: this.barge.x - 42, y: this.barge.y - 20 };
    const initialSpan = Math.hypot(initialAttach.x-this.capstan.chainAttachment.x, initialAttach.y-this.capstan.chainAttachment.y);
    this.capstan.ropeLength = Math.max(this.capstan.ropeLength, initialSpan + 12);
    this.chain = new Chain();
    this.hazards = level.hazards;
    this.tutorialStep = 0;
    this.dock = level.dock;
    this.target = level.target;
    this.targets = level.targets || [level.target];
    this.targetStage = 0;
    this.finalVictory = false;
    this.targetHold = 0;
    this.completionTime = 0;
    this.targetDistance = Infinity;
    this.targetProgress = 0;
    this.platforms = level.platforms;
    if (this.levelNumber >= 2) this.platforms = [{ id:'haul-route', left:22, right:938, top:388 }, { id:'upper-route', left:88, right:900, top:288 }];
    this.ladder = level.ladder;
    this.elapsed = 0;
    this.lastRatchetSoundStep = 0;
  }

  startLoop() {
    requestAnimationFrame((time) => this.frame(time));
  }

  frame(timestamp) {
    const dt = this.lastFrame ? Math.min((timestamp - this.lastFrame) / 1000, 0.033) : 0;
    this.lastFrame = timestamp;
    this.update(dt);
    this.render();
    this.input.clearFrame();
    requestAnimationFrame((time) => this.frame(time));
  }

  update(dt) {
    this.time += dt;
    this.current.update(dt);
    this.fog.update(dt);
    this.handleGlobalInput();
    if (this.state === 'playing') {
      this.elapsed += dt;
      for (const hazard of this.hazards) hazard.update?.(dt);
      this.player.update(this.input, dt, this.platforms, this.ladder, this.capstan);
      if (this.levelNumber >= 2) {
        const next = this.levelNumber === 3 ? (this.barge.x < 300 ? 2 : this.barge.x < 650 ? 1 : 0) : (this.barge.x < 350 ? 2 : this.barge.x < 610 ? 1 : 0);
        if (next !== this.stationIndex) {
          this.stationIndex = next;
          this.player.interacting = false;
          this.player.notice = 'MOVE TO THE NEXT CAPSTAN STATION'; this.player.noticeTime = 2.5;
        }
        this.capstan = this.capstans[this.stationIndex];
        this.player.interacting = this.player.interacting && this.player.isNear(this.capstan);
      }
      this.collisions.clear();
      this.hazards.forEach((h) => this.collisions.register('world', CollisionCategory.OBSTACLE | CollisionCategory.HAZARD, h.bounds, h));
      this.platforms.forEach((p) => this.collisions.register('platforms', CollisionCategory.PLATFORM, { left:p.left, right:p.right, top:p.top, bottom:p.top+6 }, p));
      const nearCapstan = this.collisions.overlaps(this.player.bounds, { left:this.capstan.x-this.capstan.interactionZone.radius, right:this.capstan.x+this.capstan.interactionZone.radius, top:this.capstan.y-this.capstan.interactionZone.radius, bottom:this.capstan.y+this.capstan.interactionZone.radius });
      if (this.tutorialStep === 0 && nearCapstan) this.tutorialStep = 1;
      const pointerOnCapstan = this.capstan.containsPoint(this.input.pointer.x, this.input.pointer.y);

      if (this.input.consumePressed('e')) {
        if (!this.capstan.available) {
          this.player.notice = 'CAPSTAN LOCKED OUT';
          this.player.noticeTime = 1.6;
        } else if (nearCapstan) {
          this.player.interacting = !this.player.interacting;
        } else {
          this.player.notice = 'MOVE CLOSER TO THE CAPSTAN';
          this.player.noticeTime = 1.6;
        }
      }
      if (this.player.interacting) this.tutorialStep = Math.max(this.tutorialStep, 2);
      if (this.input.isDown('s', 'arrowdown')) this.player.interacting = false;
      if (this.input.pointer.justPressed) {
        if (!pointerOnCapstan) {
          this.player.notice = 'NO CAPSTAN AT THIS LOCATION';
          this.player.noticeTime = 1.6;
        } else if (!nearCapstan) {
          this.player.notice = 'MOVE CLOSER TO THE CAPSTAN';
          this.player.noticeTime = 1.6;
        } else if (!this.capstan.available) {
          this.player.notice = 'CAPSTAN LOCKED OUT';
          this.player.noticeTime = 1.6;
        } else {
          this.player.interacting = true;
        }
      }
      if (!nearCapstan || this.player.onLadder) this.player.interacting = false;
      const threatened = this.hazards.find(h => h.kind === 'cleavage' && h.dangerous && this.collisions.overlaps(this.player.bounds,h.bounds));
      if (threatened) { this.player.interacting=false; this.player.notice='CLEAVAGE ACTIVE — MOVE TO SAFE GROUND'; this.player.noticeTime=1; }
      if (!this.capstan.available) this.player.interacting = false;

      const repositioning = this.input.isDown('a', 'd', 'arrowleft', 'arrowright');
      const operating = this.player.interacting && !repositioning;
      this.player.cranking = operating &&
        (this.input.isDown(' ') || (this.input.pointer.down && pointerOnCapstan));
      this.player.nearCapstan = nearCapstan;
      this.player.state = operating ? 'operate' : this.player.state;
      this.capstan.update(dt, {
        nearby: nearCapstan,
        engaged: this.player.interacting,
        ratchetDown: this.player.cranking,
      }, this.barge);
      if (this.capstan.rotationSteps > 0) this.tutorialStep = Math.max(this.tutorialStep, 3);
      if (this.capstan.rotationSteps > this.lastRatchetSoundStep) {
        this.lastRatchetSoundStep = this.capstan.rotationSteps;
        this.playRatchetSound();
      }
      updateBargePhysics(this.barge, this.capstan, this.current, dt, this.chain, this.hazards);
      if (this.barge.chainTension > 5) this.tutorialStep = Math.max(this.tutorialStep, 4);
      if (this.barge.x < 650) this.tutorialStep = Math.max(this.tutorialStep, 5);
      if (this.current.magnitude > 1 && this.barge.x < 500) this.tutorialStep = Math.max(this.tutorialStep, 6);
      const chainEnd = { x: this.barge.x - 42, y: this.barge.y - 20 };
      this.chain.update(dt, this.capstan.chainAttachment, chainEnd, this.capstan.ropeLength, this.player.cranking, this.hazards);
      checkBargeHazards(this.barge, this.hazards, dt);
      this.target = this.targets[this.targetStage];
      this.targetDistance = Math.hypot(this.barge.x - this.target.x, this.barge.y - this.target.y);
      const aligned = this.target.width >= this.barge.width && this.target.height >= this.barge.height &&
        Math.abs(this.barge.x-this.target.x) <= (this.target.width-this.barge.width)/2 + 5 &&
        Math.abs(this.barge.y-this.target.y) <= (this.target.height-this.barge.height)/2 + 5;
      const settled = Math.hypot(this.barge.vx,this.barge.vy) <= this.target.requiredSpeed;
      this.targetHold = aligned && settled ? this.targetHold + dt : Math.max(0, this.targetHold - dt * 2);
      this.targetProgress = Math.min(1, this.targetHold / this.target.settleTime);
      if (this.levelNumber === 5 && this.fog.targetVisibilityAt(this.target.x,this.target.y) < 18) { this.state='lost'; this.player.notice='TARGET LOST IN FOG'; }
      if (this.barge.hull <= 0 || this.barge.x > WIDTH + 90 || this.barge.y < 280 || this.barge.y > 460) {
        this.state = 'lost';
      } else if (this.state === 'playing' && this.targetProgress >= 1) {
        if (this.levelNumber === 5 && this.targetStage < this.targets.length - 1) {
          this.targetStage++; this.target = this.targets[this.targetStage]; this.targetHold=0; this.targetProgress=0;
          this.player.notice='STAGE 1 SECURED — FINAL TARGET'; this.player.noticeTime=3;
          this.stationIndex=2; this.capstan=this.capstans[this.stationIndex];
        } else {
        this.tutorialStep = 7;
        this.state = 'won';
        this.finalVictory = this.levelNumber === 5;
        this.completionTime = 0;
        this.progression.complete(this.levelNumber, this.elapsed);
        this.unlockedLevel = this.progression.unlockedLevel;
        }
      }
    }
    if (this.state === 'won') this.completionTime += dt;
  }

  playRatchetSound() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      this.audioContext ||= new Audio();
      if (this.audioContext.state === 'suspended') this.audioContext.resume();
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1150, this.audioContext.currentTime);
      osc.frequency.exponentialRampToValueAtTime(420, this.audioContext.currentTime + .045);
      gain.gain.setValueAtTime(.045, this.audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, this.audioContext.currentTime + .055);
      osc.connect(gain); gain.connect(this.audioContext.destination);
      osc.start(); osc.stop(this.audioContext.currentTime + .06);
    } catch { /* Audio is optional; gameplay remains fully functional. */ }
  }

  handleGlobalInput() {
    if (this.input.consumePressed('escape')) {
      if (this.state === 'playing') this.state = 'paused';
      else if (this.state === 'paused') this.state = 'playing';
    }
    if (this.input.consumePressed('enter') || this.input.consumePressed(' ')) {
      if (this.state === 'menu') this.state = 'level-select';
      else if (this.state === 'won' || this.state === 'lost') this.begin();
      else if (this.state === 'paused') this.state = 'playing';
    }
    if (this.input.consumePressed('r') && (this.state === 'won' || this.state === 'lost')) this.begin();

    if (this.input.pointer.justPressed) {
      const action = this.hud.hitTest(this.input.pointer.x, this.input.pointer.y, this.state);
      if (action === 'levels') this.state = 'level-select';
      if (action === 'reset-progress' && window.confirm('Reset all completed levels and return to Level 1?')) { this.progression.reset(); this.unlockedLevel=1; this.levelNumber=1; }
      if (action === 'menu') this.state='menu';
      if (action === 'continue') { this.levelNumber=this.progression.unlockedLevel; this.resetLevel(); this.state='playing'; }
      if (action?.startsWith('level-')) { const n=Number(action.slice(6)); if(this.progression.isUnlocked(n)){this.levelNumber=n;this.resetLevel();this.state='playing';} }
      if (action === 'start' || action === 'restart') this.begin();
      if (action === 'restart' && this.state === 'playing') { this.resetLevel(); this.state='playing'; }
      if (action === 'resume') this.state = 'playing';
    }
  }

  begin() {
    if (this.state === 'won' && this.levelNumber < 5 && this.progression.isUnlocked(this.levelNumber+1)) this.levelNumber++;
    this.resetLevel();
    this.state = 'playing';
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(WIDTH * dpr);
    this.canvas.height = Math.round(HEIGHT * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render() {
    const ctx = this.ctx;
    this.renderWorld(ctx);
    this.current.render(ctx);
    this.renderDock(ctx);
    this.renderTarget(ctx);
    for (const hazard of this.hazards) hazard.render(ctx);
    this.chain.render(ctx);
    this.capstan.render(ctx, this.player.nearCapstan, this.player.cranking);
    if (this.levelNumber >= 2) this.capstans.forEach((station, i) => { if (i !== this.stationIndex) station.render(ctx, false); });
    this.barge.render(ctx, this.time);
    this.player.render(ctx);
    this.fog.render(ctx);
    this.renderEnvironment(ctx);
    this.hud.render(ctx, this);
  }

  interactionPrompt() {
    if (this.player.noticeTime > 0) return this.player.notice;
    if (this.capstan.feedbackTime > 0) return this.capstan.stateFeedback;
    if (!this.capstan.available) return 'CAPSTAN LOCKED OUT  ·  USE THE QUAY WINCH';
    if (this.player.onLadder) return 'W / ↑ CLIMB  ·  S / ↓ DESCEND';
    if (this.player.cranking) return 'RATCHET IN MOTION  ·  RELEASE SPACE TO REST';
    if (this.player.interacting) return 'CAPSTAN ENGAGED  ·  HOLD SPACE TO RATCHET  ·  S RELEASES';
    if (this.capstan.state === 'released') return 'PAWL RELEASED  ·  E RE-ENGAGE THE CAPSTAN';
    if (this.player.nearCapstan) return 'READY  ·  E ENGAGE  ·  HOLD SPACE TO RATCHET  ·  CLICK WINCH';
    return 'A / D MOVE  ·  W / ↑ CLIMB AT LADDER  ·  APPROACH THE CAPSTAN';
  }

  renderWorld(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 300);
    sky.addColorStop(0, '#111923');
    sky.addColorStop(.62, '#26363b');
    sky.addColorStop(1, '#526057');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const quarryGlow = ctx.createRadialGradient(515, 205, 8, 515, 205, 300);
    quarryGlow.addColorStop(0, 'rgba(199, 157, 91, .2)');
    quarryGlow.addColorStop(1, 'rgba(199, 157, 91, 0)');
    ctx.fillStyle = quarryGlow;
    ctx.fillRect(180, 0, 660, 300);

    const cliff = ctx.createLinearGradient(0, 20, 0, 292);
    cliff.addColorStop(0, '#111820');
    cliff.addColorStop(.55, '#202a30');
    cliff.addColorStop(1, '#293638');
    ctx.fillStyle = cliff;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(220, 0); ctx.lineTo(204, 42); ctx.lineTo(244, 78);
    ctx.lineTo(225, 119); ctx.lineTo(284, 165); ctx.lineTo(273, 203); ctx.lineTo(324, 253);
    ctx.lineTo(365, 276); ctx.lineTo(0, 282); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(960, 0); ctx.lineTo(740, 0); ctx.lineTo(760, 39); ctx.lineTo(716, 79);
    ctx.lineTo(746, 118); ctx.lineTo(686, 159); ctx.lineTo(706, 200); ctx.lineTo(650, 252);
    ctx.lineTo(612, 276); ctx.lineTo(960, 282); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.moveTo(0, 203); ctx.lineTo(106, 182); ctx.lineTo(191, 207); ctx.lineTo(294, 191);
    ctx.lineTo(385, 218); ctx.lineTo(482, 188); ctx.lineTo(584, 210); ctx.lineTo(690, 183);
    ctx.lineTo(810, 211); ctx.lineTo(914, 181); ctx.lineTo(960, 194); ctx.lineTo(960, 282);
    ctx.lineTo(0, 282); ctx.closePath(); ctx.fill();

    const glass = ctx.createLinearGradient(0, 135, 0, 275);
    glass.addColorStop(0, 'rgba(72, 111, 112, .05)');
    glass.addColorStop(.55, 'rgba(86, 145, 145, .3)');
    glass.addColorStop(1, 'rgba(32, 63, 68, .06)');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(0, 205); ctx.lineTo(104, 183); ctx.lineTo(174, 202); ctx.lineTo(141, 238);
    ctx.lineTo(57, 259); ctx.lineTo(0, 250); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(960, 196); ctx.lineTo(858, 183); ctx.lineTo(794, 207); ctx.lineTo(824, 244);
    ctx.lineTo(909, 261); ctx.lineTo(960, 248); ctx.closePath(); ctx.fill();

    const glassFace = ctx.createLinearGradient(170, 72, 336, 245);
    glassFace.addColorStop(0, 'rgba(86, 133, 138, .42)');
    glassFace.addColorStop(.48, 'rgba(46, 79, 87, .3)');
    glassFace.addColorStop(1, 'rgba(19, 34, 41, .12)');
    ctx.fillStyle = glassFace;
    ctx.beginPath();
    ctx.moveTo(174, 28); ctx.lineTo(231, 51); ctx.lineTo(213, 91); ctx.lineTo(256, 124);
    ctx.lineTo(234, 162); ctx.lineTo(303, 210); ctx.lineTo(324, 254); ctx.lineTo(272, 242);
    ctx.lineTo(219, 204); ctx.lineTo(239, 162); ctx.lineTo(194, 128); ctx.lineTo(211, 89);
    ctx.lineTo(166, 57); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(112, 165, 163, .16)';
    ctx.beginPath();
    ctx.moveTo(188, 60); ctx.lineTo(215, 83); ctx.lineTo(197, 123); ctx.lineTo(229, 151);
    ctx.lineTo(209, 184); ctx.lineTo(263, 225); ctx.lineTo(220, 199); ctx.lineTo(237, 161);
    ctx.lineTo(194, 130); ctx.lineTo(211, 90); ctx.closePath(); ctx.fill();

    const rightGlassFace = ctx.createLinearGradient(766, 57, 606, 247);
    rightGlassFace.addColorStop(0, 'rgba(87, 130, 132, .36)');
    rightGlassFace.addColorStop(.55, 'rgba(43, 74, 81, .25)');
    rightGlassFace.addColorStop(1, 'rgba(17, 31, 39, .1)');
    ctx.fillStyle = rightGlassFace;
    ctx.beginPath();
    ctx.moveTo(761, 34); ctx.lineTo(719, 69); ctx.lineTo(744, 107); ctx.lineTo(702, 142);
    ctx.lineTo(727, 177); ctx.lineTo(660, 218); ctx.lineTo(630, 255); ctx.lineTo(687, 241);
    ctx.lineTo(741, 201); ctx.lineTo(715, 164); ctx.lineTo(758, 132); ctx.lineTo(736, 95);
    ctx.lineTo(779, 63); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = 'rgba(144, 190, 185, .3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(179, 52); ctx.lineTo(223, 86); ctx.lineTo(204, 124); ctx.lineTo(246, 157);
    ctx.moveTo(752, 55); ctx.lineTo(724, 94); ctx.lineTo(744, 132); ctx.lineTo(703, 165);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 181, 169, .24)';
    ctx.lineWidth = 1;
    const fractures = [
      [[32, 38], [71, 72], [56, 111], [91, 145]],
      [[187, 83], [158, 115], [178, 149], [147, 177]],
      [[926, 54], [888, 91], [907, 128], [866, 166]],
      [[764, 98], [792, 126], [775, 156]],
      [[360, 226], [391, 239], [402, 266]],
      [[540, 212], [564, 230], [552, 252]],
    ];
    for (const fracture of fractures) {
      ctx.beginPath();
      fracture.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(108, 157, 155, .2)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(23, 222); ctx.lineTo(102, 207); ctx.lineTo(145, 223); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(813, 222); ctx.lineTo(871, 205); ctx.lineTo(938, 216); ctx.stroke();

    this.renderDistantStructures(ctx);

    ctx.fillStyle = '#171d20';
    ctx.beginPath();
    ctx.moveTo(0, 260); ctx.lineTo(126, 265); ctx.lineTo(245, 257); ctx.lineTo(352, 269);
    ctx.lineTo(480, 259); ctx.lineTo(596, 269); ctx.lineTo(716, 256); ctx.lineTo(843, 268);
    ctx.lineTo(960, 258); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#343b37';
    ctx.beginPath();
    ctx.moveTo(0, 271); ctx.lineTo(117, 277); ctx.lineTo(239, 268); ctx.lineTo(359, 281);
    ctx.lineTo(470, 270); ctx.lineTo(601, 280); ctx.lineTo(729, 268); ctx.lineTo(852, 280);
    ctx.lineTo(960, 270); ctx.lineTo(960, 297); ctx.lineTo(0, 297); ctx.closePath(); ctx.fill();

    const water = ctx.createLinearGradient(0, 280, 0, 493);
    water.addColorStop(0, '#28565a');
    water.addColorStop(.22, '#1c454b');
    water.addColorStop(.7, '#12343c');
    water.addColorStop(1, '#0d2832');
    ctx.fillStyle = water;
    ctx.fillRect(0, 282, WIDTH, 203);

    const reflection = ctx.createLinearGradient(0, 296, 0, 465);
    reflection.addColorStop(0, 'rgba(211, 173, 105, .13)');
    reflection.addColorStop(.35, 'rgba(124, 160, 143, .045)');
    reflection.addColorStop(1, 'rgba(15, 35, 40, 0)');
    ctx.fillStyle = reflection;
    ctx.fillRect(60, 296, 810, 169);

    ctx.lineWidth = 1;
    for (let row = 0; row < 13; row++) {
      const baseY = 298 + row * 14;
      const phase = this.time * (1.05 + row * .025) + row * 1.7;
      ctx.strokeStyle = row % 3 === 0 ? 'rgba(175, 206, 184, .17)' : 'rgba(139, 184, 173, .1)';
      ctx.beginPath();
      for (let x = -12; x <= WIDTH + 12; x += 24) {
        const y = baseY + Math.sin(x * .016 + phase) * (1.6 + row * .08);
        if (x === -12) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    for (let i = 0; i < 7; i++) {
      const x = (i * 163 + 76 + this.time * (9 + i)) % 1080 - 60;
      const y = 316 + (i % 4) * 38;
      const shimmer = .12 + (Math.sin(this.time * 2 + i * 2) + 1) * .07;
      ctx.strokeStyle = `rgba(207, 183, 130, ${shimmer})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 25 + (i % 3) * 13, y + Math.sin(this.time + i) * 1.5);
      ctx.stroke();
    }

    const nearBank = ctx.createLinearGradient(0, 466, 0, 540);
    nearBank.addColorStop(0, '#39423e');
    nearBank.addColorStop(.18, '#242d30');
    nearBank.addColorStop(1, '#151e25');
    ctx.fillStyle = nearBank;
    ctx.beginPath();
    ctx.moveTo(0, 472); ctx.lineTo(111, 479); ctx.lineTo(229, 469); ctx.lineTo(364, 481);
    ctx.lineTo(503, 472); ctx.lineTo(650, 484); ctx.lineTo(778, 470); ctx.lineTo(900, 482);
    ctx.lineTo(960, 474); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = 'rgba(112, 147, 141, .18)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const x = i * 119 + 12;
      const y = 493 + (i % 3) * 22;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 55, y + 3); ctx.lineTo(x + 78, y - 4); ctx.stroke();
    }
  }

  renderDistantStructures(ctx) {
    ctx.save();
    ctx.lineCap = 'square';
    ctx.strokeStyle = 'rgba(22, 32, 34, .9)';
    ctx.fillStyle = 'rgba(20, 29, 32, .94)';
    ctx.lineWidth = 5;

    ctx.fillRect(470, 207, 163, 8);
    ctx.fillRect(486, 215, 5, 49);
    ctx.fillRect(616, 215, 5, 46);
    ctx.strokeStyle = 'rgba(125, 139, 121, .5)';
    ctx.lineWidth = 2;
    for (let x = 496; x < 615; x += 25) {
      ctx.beginPath(); ctx.moveTo(x, 215); ctx.lineTo(x, 259); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, 231); ctx.lineTo(x + 24, 246); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 24, 231); ctx.lineTo(x, 246); ctx.stroke();
    }
    ctx.fillStyle = '#c58e50';
    ctx.fillRect(550, 216, 11, 4);
    ctx.fillStyle = 'rgba(234, 178, 104, .28)';
    ctx.beginPath(); ctx.arc(556, 220, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(194, 146, 86, .65)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(556, 219); ctx.lineTo(556, 245); ctx.lineTo(550, 251); ctx.stroke();
    ctx.beginPath(); ctx.arc(550, 253, 4, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = 'rgba(21, 30, 32, .95)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(778, 260); ctx.lineTo(778, 207); ctx.lineTo(852, 207); ctx.lineTo(852, 260); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(768, 207); ctx.lineTo(862, 207); ctx.moveTo(785, 219); ctx.lineTo(846, 219); ctx.stroke();
    ctx.fillStyle = 'rgba(180, 126, 69, .65)';
    ctx.fillRect(789, 231, 15, 11);
    ctx.fillRect(825, 231, 15, 11);
    ctx.fillStyle = 'rgba(241, 177, 94, .36)';
    ctx.beginPath(); ctx.arc(797, 236, 19, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(833, 236, 19, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(18, 27, 30, .95)';
    ctx.beginPath(); ctx.moveTo(68, 252); ctx.lineTo(68, 218); ctx.lineTo(105, 194);
    ctx.lineTo(144, 218); ctx.lineTo(144, 252); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(118, 134, 121, .52)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(64, 218); ctx.lineTo(105, 191); ctx.lineTo(149, 218);
    ctx.moveTo(81, 217); ctx.lineTo(81, 251); ctx.moveTo(131, 217); ctx.lineTo(131, 251);
    ctx.moveTo(82, 231); ctx.lineTo(130, 231); ctx.stroke();
    ctx.fillStyle = 'rgba(205, 151, 84, .8)';
    ctx.fillRect(96, 235, 17, 15);
    ctx.fillStyle = 'rgba(235, 167, 87, .28)';
    ctx.beginPath(); ctx.arc(105, 241, 22, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  renderDock(ctx) {
    const d = this.dock;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 16, 20, .52)';
    ctx.fillRect(d.x - 97, 309, 194, 152);
    ctx.fillStyle = '#3b3028';
    ctx.fillRect(d.x - 91, 297, 182, 13);
    ctx.fillStyle = '#826345';
    ctx.fillRect(d.x - 88, 288, 176, 10);
    for (let x = d.x - 82; x < d.x + 83; x += 24) {
      ctx.fillStyle = (Math.floor(x / 24) % 2) ? '#a47b50' : '#98704a';
      ctx.fillRect(x, 289, 21, 8);
      ctx.strokeStyle = 'rgba(46, 37, 31, .75)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 3, 292); ctx.lineTo(x + 18, 292); ctx.stroke();
    }
    ctx.fillStyle = '#303d3b';
    ctx.fillRect(d.x - 91, 303, 182, 5);
    ctx.fillStyle = '#85918a';
    ctx.fillRect(d.x - 91, 307, 182, 2);
    for (const x of [d.x - 79, d.x - 13, d.x + 72]) {
      ctx.fillStyle = '#4e4b40';
      ctx.fillRect(x - 5, 306, 10, 161);
      ctx.fillStyle = '#9b7952';
      ctx.fillRect(x - 2, 310, 5, 151);
      ctx.fillStyle = '#65736e';
      ctx.fillRect(x - 7, 334, 14, 4);
      ctx.fillRect(x - 7, 427, 14, 4);
      ctx.fillStyle = '#b18a58';
      ctx.beginPath(); ctx.arc(x, 301, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#273433';
      ctx.beginPath(); ctx.arc(x, 301, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(13, 30, 31, .8)';
    ctx.fillRect(d.x - 47, 314, 96, 18);
    ctx.strokeStyle = '#9e8058';
    ctx.lineWidth = 1;
    ctx.strokeRect(d.x - 47, 314, 96, 18);
    ctx.fillStyle = '#e0c58a';
    ctx.font = 'bold 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SAFE QUAY', d.x, 326);
    ctx.fillStyle = '#c8a772';
    for (const x of [d.x - 59, d.x + 59]) {
      ctx.fillRect(x - 4, 279, 8, 17);
      ctx.beginPath(); ctx.ellipse(x, 278, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ead39d';
      ctx.beginPath(); ctx.arc(x, 275, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8a772';
    }

    ctx.strokeStyle = '#252f31';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(238, 292); ctx.lineTo(238, 389); ctx.moveTo(250, 292); ctx.lineTo(250, 389); ctx.stroke();
    ctx.strokeStyle = '#9b8a69';
    ctx.lineWidth = 2;
    for (let y = 299; y < 388; y += 13) {
      ctx.beginPath(); ctx.moveTo(238, y); ctx.lineTo(250, y); ctx.stroke();
    }

    const platformY = 399;
    ctx.fillStyle = 'rgba(5, 15, 19, .45)';
    ctx.fillRect(19, platformY + 9, 228, 77);
    for (const x of [34, 88, 176, 230]) {
      ctx.fillStyle = '#3a3028';
      ctx.fillRect(x - 6, platformY + 2, 12, 82);
      ctx.fillStyle = '#71583e';
      ctx.fillRect(x - 3, platformY + 4, 6, 74);
      ctx.fillStyle = '#78827b';
      ctx.fillRect(x - 8, platformY + 19, 16, 4);
      ctx.fillRect(x - 8, platformY + 62, 16, 4);
      ctx.fillStyle = '#c5a36d';
      ctx.beginPath(); ctx.arc(x, platformY + 1, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#4a392d';
    ctx.fillRect(22, platformY - 5, 224, 10);
    for (let x = 25; x < 245; x += 28) {
      ctx.fillStyle = (Math.floor(x / 28) % 2) ? '#a27a4e' : '#906b47';
      ctx.fillRect(x, platformY - 11, 26, 7);
      ctx.strokeStyle = 'rgba(48, 37, 28, .85)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 4, platformY - 8); ctx.lineTo(x + 21, platformY - 8); ctx.stroke();
    }
    ctx.fillStyle = '#87918a';
    ctx.fillRect(22, platformY - 4, 224, 3);
    ctx.fillStyle = '#303a39';
    for (const x of [44, 222]) {
      ctx.fillRect(x - 8, platformY - 5, 16, 5);
      ctx.strokeStyle = '#b99b6a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, platformY - 16, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#202b2d';
      ctx.beginPath(); ctx.arc(x, platformY - 16, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#303a39';
    }
    ctx.restore();
  }

  renderTarget(ctx) {
    const t = this.target;
    const visibility = this.fog.targetVisibilityAt(t.x, t.y) / 100;
    const pulse = 1 + Math.sin(this.time * 4) * .08;
    ctx.save(); ctx.globalAlpha = .25 + visibility * .75;
    ctx.strokeStyle = '#d5c080'; ctx.lineWidth = 2; ctx.setLineDash([7,5]);
    ctx.beginPath(); ctx.ellipse(t.x, t.y + 8, t.width/2, t.height/2, 0, 0, Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(221,196,126,.12)'; ctx.beginPath(); ctx.ellipse(t.x,t.y+8,t.width/2,t.height/2,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#f0d68e'; ctx.beginPath(); ctx.arc(t.x,t.y-34,8*pulse,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle = '#efd18a'; ctx.beginPath(); ctx.arc(t.x,t.y-34,3,0,Math.PI*2); ctx.fill();
    ctx.restore();
    if (this.state === 'won') {
      const a = Math.min(1, this.completionTime);
      ctx.save(); ctx.globalAlpha = Math.max(0, 1-this.completionTime/1.8);
      ctx.strokeStyle = '#f3d88f'; ctx.lineWidth = 3;
      for (let i=0;i<3;i++) { ctx.beginPath(); ctx.arc(t.x,t.y,24+this.completionTime*85+i*12,0,Math.PI*2); ctx.stroke(); }
      ctx.fillStyle = '#f3d88f';
      for (let i=0;i<12;i++) { const ang=i*Math.PI/6+this.completionTime; const rad=28+this.completionTime*75; ctx.beginPath(); ctx.arc(t.x+Math.cos(ang)*rad,t.y+Math.sin(ang)*rad,2.5,0,Math.PI*2); ctx.fill(); }
      ctx.restore();
    }
  }

  renderEnvironment(ctx) {
    ctx.save();
    ctx.fillStyle = '#101a20';
    const foregroundRocks = [
      [0, 526, 106, 598], [151, 538, 243, 600], [326, 530, 417, 598],
      [548, 541, 626, 600], [730, 526, 835, 600], [886, 538, 960, 600],
    ];
    for (const [left, top, right, bottom] of foregroundRocks) {
      ctx.beginPath();
      ctx.moveTo(left, bottom); ctx.lineTo(left + 15, top + 18);
      ctx.lineTo(left + 38, top); ctx.lineTo(left + 59, top + 12);
      ctx.lineTo(right - 12, top + 9); ctx.lineTo(right, bottom); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(101, 139, 139, .34)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(left + 16, top + 19); ctx.lineTo(left + 38, top + 2); ctx.lineTo(left + 59, top + 14); ctx.stroke();
      ctx.strokeStyle = 'rgba(190, 166, 115, .3)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left + 42, top + 8); ctx.lineTo(left + 35, top + 35); ctx.lineTo(left + 49, top + 50); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(129, 174, 170, .3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const x = (i * 71 + 24 + this.time * (4 + i % 4)) % WIDTH;
      const y = 505 + (i * 37) % 86;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(221, 193, 128, .48)' : 'rgba(121, 177, 169, .42)';
      ctx.fillRect(x, y, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
    }
    ctx.restore();
  }
}
