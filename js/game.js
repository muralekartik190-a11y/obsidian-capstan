import { Player } from './player.js';
import { Capstan } from './capstan.js';
import { Chain } from './chain.js';
import { Barge } from './barge.js';
import { updateBargePhysics } from './physics.js';
import { checkBargeHazards } from './collision.js';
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
    this.current = new Current();
    this.fog = new Fog();
    this.hud = new HUD();
    this.progression = new Progression();
    this.elapsed = 0;
    this.time = 0;
    this.lastFrame = 0;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.resetLevel();
  }

  resetLevel() {
    const level = createLevel();
    this.capstan = new Capstan(level.capstan.x, level.capstan.y);
    this.barge = new Barge(level.start);
    this.chain = new Chain();
    this.hazards = level.hazards;
    this.dock = level.dock;
    this.elapsed = 0;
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
      this.player.update(this.input, dt);
      const nearWinch = Math.hypot(this.input.pointer.x - this.capstan.x, this.input.pointer.y - this.capstan.y) < 70;
      const cranking = this.input.isDown(' ', 'e') || (this.input.pointer.down && nearWinch);
      this.player.cranking = cranking;
      this.capstan.update(dt, cranking, this.barge);
      this.chain.update(dt, cranking);
      updateBargePhysics(this.barge, this.capstan, this.current, this.player, dt);
      checkBargeHazards(this.barge, this.hazards, dt);
      if (this.barge.hull <= 0 || this.barge.x > WIDTH + 90 || this.barge.y < 280 || this.barge.y > 460) {
        this.state = 'lost';
      } else if (this.barge.x < this.dock.x + 76 && Math.abs(this.barge.y - this.dock.y) < 56) {
        this.state = 'won';
        this.progression.record(this.elapsed);
      }
    }
  }

  handleGlobalInput() {
    if (this.input.consumePressed('escape')) {
      if (this.state === 'playing') this.state = 'paused';
      else if (this.state === 'paused') this.state = 'playing';
    }
    if (this.input.consumePressed('enter') || this.input.consumePressed(' ')) {
      if (this.state === 'menu' || this.state === 'won' || this.state === 'lost') this.begin();
      else if (this.state === 'paused') this.state = 'playing';
    }
    if (this.input.consumePressed('r') && (this.state === 'won' || this.state === 'lost')) this.begin();

    if (this.input.pointer.justPressed) {
      const action = this.hud.hitTest(this.input.pointer.x, this.input.pointer.y, this.state);
      if (action === 'start' || action === 'restart') this.begin();
      if (action === 'resume') this.state = 'playing';
    }
  }

  begin() {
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
    for (const hazard of this.hazards) hazard.render(ctx);
    const end = { x: this.barge.x - 42, y: this.barge.y - 20 };
    this.chain.render(ctx, { x: this.capstan.x + 20, y: this.capstan.y }, end, Math.max(0, this.capstan.ropeLength - Math.hypot(end.x - this.capstan.x, end.y - this.capstan.y)));
    this.capstan.render(ctx);
    this.barge.render(ctx, this.time);
    this.fog.render(ctx);
    this.renderEnvironment(ctx);
    this.hud.render(ctx, this);
  }

  renderWorld(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#243d3c'); sky.addColorStop(.42, '#31534d'); sky.addColorStop(.43, '#1b4547'); sky.addColorStop(1, '#123236');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#203b37';
    ctx.beginPath(); ctx.moveTo(0, 255); ctx.lineTo(105, 228); ctx.lineTo(210, 248); ctx.lineTo(360, 215); ctx.lineTo(485, 250); ctx.lineTo(615, 220); ctx.lineTo(760, 248); ctx.lineTo(900, 216); ctx.lineTo(960, 234); ctx.lineTo(960, 284); ctx.lineTo(0, 284); ctx.fill();
    ctx.fillStyle = '#66715c';
    ctx.beginPath(); ctx.moveTo(0, 272); ctx.lineTo(170, 257); ctx.lineTo(296, 272); ctx.lineTo(443, 247); ctx.lineTo(565, 267); ctx.lineTo(748, 250); ctx.lineTo(960, 267); ctx.lineTo(960, 293); ctx.lineTo(0, 293); ctx.fill();

    ctx.fillStyle = '#162d2c';
    ctx.beginPath(); ctx.moveTo(0, 471); ctx.lineTo(960, 471); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.fillStyle = '#344840';
    ctx.beginPath(); ctx.moveTo(0, 478); ctx.lineTo(160, 486); ctx.lineTo(294, 475); ctx.lineTo(462, 489); ctx.lineTo(590, 476); ctx.lineTo(770, 486); ctx.lineTo(960, 475); ctx.lineTo(960, 510); ctx.lineTo(0, 510); ctx.fill();
    const water = ctx.createLinearGradient(0, 282, 0, 486);
    water.addColorStop(0, '#245253'); water.addColorStop(1, '#1b4144');
    ctx.fillStyle = water; ctx.fillRect(0, 283, WIDTH, 194);

    ctx.strokeStyle = 'rgba(177, 211, 186, .1)'; ctx.lineWidth = 2;
    for (let row = 0; row < 7; row++) {
      const y = 304 + row * 25;
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 32) {
        const yy = y + Math.sin(x * .018 + this.time * .8 + row) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }

  renderDock(ctx) {
    const d = this.dock;
    ctx.save();
    ctx.fillStyle = '#4c4a3b';
    ctx.fillRect(d.x - d.width / 2, 294, d.width, 22);
    ctx.fillStyle = '#b39665';
    for (let x = d.x - d.width / 2 + 8; x < d.x + d.width / 2; x += 27) {
      ctx.fillRect(x, 293, 3, 25);
      ctx.fillRect(x, 300, 20, 2);
    }
    ctx.fillStyle = '#8f7752';
    ctx.fillRect(d.x - 75, 316, 12, 178);
    ctx.fillRect(d.x + 61, 316, 12, 178);
    ctx.fillStyle = 'rgba(213, 192, 132, .14)';
    ctx.fillRect(d.x - 63, 319, 124, 151);
    ctx.fillStyle = '#d2bc83'; ctx.font = '9px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('SAFE QUAY', d.x, 331);
    ctx.restore();
  }

  renderEnvironment(ctx) {
    ctx.save();
    ctx.fillStyle = '#4a5b48';
    for (let i = 0; i < 13; i++) {
      const x = i * 87 + (i % 2) * 20;
      const height = 12 + (i * 17) % 23;
      ctx.fillRect(x, 267 - height, 2, height);
      ctx.beginPath(); ctx.ellipse(x - 5, 266 - height, 9, 4, -.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 6, 262 - height, 8, 4, .4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(216, 228, 199, .16)';
    ctx.fillRect(0, 281, WIDTH, 2);
    ctx.restore();
  }
}
