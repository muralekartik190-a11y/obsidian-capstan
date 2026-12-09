const BUTTON = { x: 362, y: 382, width: 236, height: 54 };

export class HUD {
  constructor() {
    this.actionButton = BUTTON;
  }

  hitTest(x, y, state) {
    const b = this.actionButton;
    if (x < b.x || x > b.x + b.width || y < b.y || y > b.y + b.height) return null;
    if (state === 'menu') return 'start';
    if (state === 'paused') return 'resume';
    if (state === 'won' || state === 'lost') return 'restart';
    return null;
  }

  render(ctx, game) {
    if (game.state === 'playing') {
      this.renderPlaying(ctx, game);
      return;
    }
    if (game.state === 'menu') this.renderPanel(ctx, 'VITRIC-EDGE', 'CAPSTAN RUN', 'Haul the barge through the obsidian quarry.', 'BEGIN THE HAUL', 'A / D MOVE  ·  E ENGAGE  ·  SPACE RATCHET');
    if (game.state === 'paused') this.renderPanel(ctx, 'PAUSED', 'THE CURRENT HOLDS', 'Take a breath. The chain is still yours.', 'RESUME VOYAGE', 'PRESS ESC TO RETURN TO THE WATER');
    if (game.state === 'won') this.renderPanel(ctx, 'PASSAGE CLEARED', 'THE QUAY IS YOURS', `Haul time  ${game.elapsed.toFixed(1)}s     Hull  ${Math.ceil(game.barge.hull)}%`, 'HAUL AGAIN', 'BEST HAUL  ' + game.progression.bestTimeText());
    if (game.state === 'lost') this.renderPanel(ctx, 'CHAIN ADRIFT', 'THE BARGE IS LOST', 'The glasswater has taken its toll.', 'TRY AGAIN', 'A CLEARER LINE MAY CARRY YOU THROUGH');
  }

  renderPlaying(ctx, game) {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 22, 25, .66)';
    ctx.fillRect(24, 22, 290, 76);
    ctx.fillStyle = '#e6e9d8';
    ctx.font = '700 11px Consolas, monospace';
    ctx.fillText('HULL INTEGRITY', 40, 43);
    ctx.fillStyle = '#526762'; ctx.fillRect(40, 54, 170, 8);
    ctx.fillStyle = game.barge.hull > 40 ? '#c1d19a' : '#d7795d';
    ctx.fillRect(40, 54, 170 * game.barge.hull / 100, 8);
    ctx.fillStyle = '#9eb2a4'; ctx.font = '10px Consolas, monospace';
    ctx.fillText('LINE', 40, 82);
    ctx.fillText(`${Math.round(game.capstan.ropeLength)}m`, 78, 82);
    ctx.fillText('HAUL', 143, 82);
    ctx.fillText(`${game.elapsed.toFixed(1)}s`, 188, 82);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a9b8a9';
    ctx.fillText('ESC  PAUSE', 930, 38);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(8, 22, 25, .78)';
    ctx.fillRect(225, 510, 510, 36);
    ctx.strokeStyle = 'rgba(171, 190, 160, .24)';
    ctx.lineWidth = 1;
    ctx.strokeRect(225, 510, 510, 36);
    ctx.fillStyle = game.player.interacting ? '#e2c58a' : '#d2ddc7';
    ctx.font = '10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(game.interactionPrompt(), 480, 533);
    ctx.restore();
  }

  renderPanel(ctx, eyebrow, title, description, buttonLabel, footer) {
    ctx.save();
    ctx.fillStyle = 'rgba(7, 19, 23, .79)';
    ctx.fillRect(0, 0, 960, 600);
    ctx.fillStyle = '#d2c080'; ctx.font = '500 11px Consolas, monospace';
    ctx.textAlign = 'center'; ctx.fillText(eyebrow, 480, 208);
    ctx.fillStyle = '#eef0df'; ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText(title, 480, 257);
    ctx.fillStyle = '#b0c0b3'; ctx.font = '14px "Segoe UI", Arial, sans-serif';
    ctx.fillText(description, 480, 294);
    const b = this.actionButton;
    ctx.fillStyle = '#d1be82';
    ctx.fillRect(b.x, b.y, b.width, b.height);
    ctx.fillStyle = '#182a29'; ctx.font = '800 12px Consolas, monospace';
    ctx.fillText(buttonLabel, 480, b.y + 33);
    ctx.fillStyle = '#91a69b'; ctx.font = '10px Consolas, monospace';
    ctx.fillText(footer, 480, 468);
    ctx.fillStyle = '#788f85'; ctx.font = '10px Consolas, monospace';
    ctx.fillText('VITRIC-EDGE   /   OBSIDIAN GLASS QUARRY', 480, 500);
    ctx.restore();
  }
}
