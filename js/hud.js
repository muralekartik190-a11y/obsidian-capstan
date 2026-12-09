const BUTTON = { x: 362, y: 382, width: 236, height: 54 };

export class HUD {
  constructor() {
    this.actionButton = BUTTON;
  }

  hitTest(x, y, state) {
    if (state === 'level-select') {
      if (y >= 505 && x >= 350 && x <= 610) return x < 480 ? 'menu' : 'reset-progress';
      const index = Math.floor((y - 260) / 48);
      return x >= 350 && x <= 610 && index >= 0 && index < 5 ? `level-${index+1}` : null;
    }
    if (state === 'playing' && x >= 884 && y >= 18 && y <= 42) return 'restart';
    const b = this.actionButton;
    if (x < b.x || x > b.x + b.width || y < b.y || y > b.y + b.height) return null;
    if (state === 'menu') return y >= 375 && y <= 429 ? 'continue' : y >= 440 && y <= 495 ? 'levels' : null;
    if (state === 'paused') return 'resume';
    if (state === 'won' || state === 'lost') return 'restart';
    return null;
  }

  render(ctx, game) {
    if (game.state === 'playing') {
      this.renderPlaying(ctx, game);
      return;
    }
    if (game.state === 'level-select') { this.renderLevelSelect(ctx, game); return; }
    if (game.state === 'menu') { this.renderPanel(ctx, 'VITRIC-EDGE', 'CAPSTAN RUN', `Highest unlocked passage: Level ${game.progression.unlockedLevel}.`, 'CONTINUE', 'SELECT A LEVEL BELOW'); ctx.save(); ctx.fillStyle='#d1be82'; ctx.fillRect(362,440,236,54); ctx.fillStyle='#182a29'; ctx.font='800 12px Consolas, monospace'; ctx.textAlign='center'; ctx.fillText('LEVEL SELECT',480,473); ctx.restore(); }
    if (game.state === 'paused') this.renderPanel(ctx, 'PAUSED', 'THE CURRENT HOLDS', 'Take a breath. The chain is still yours.', 'RESUME VOYAGE', 'PRESS ESC TO RETURN TO THE WATER');
    if (game.state === 'won') this.renderPanel(ctx, game.finalVictory ? 'QUARRY CONQUERED' : 'PASSAGE CLEARED', game.finalVictory ? 'THE FINAL HAUL' : 'THE QUAY IS YOURS', `Haul time  ${game.elapsed.toFixed(1)}s     Hull  ${Math.ceil(game.barge.hull)}%`, 'PLAY AGAIN', 'BEST HAUL  ' + game.progression.bestTimeText());
    if (game.state === 'lost') this.renderPanel(ctx, 'CHAIN ADRIFT', 'THE BARGE IS LOST', 'The glasswater has taken its toll.', 'TRY AGAIN', 'A CLEARER LINE MAY CARRY YOU THROUGH');
  }

  renderPlaying(ctx, game) {
    ctx.save();
    ctx.fillStyle='rgba(8,22,25,.76)'; ctx.fillRect(24,106,290,25);
    ctx.fillStyle='#d2c080'; ctx.font='bold 10px Consolas, monospace'; ctx.fillText(`LEVEL ${game.levelNumber}  ·  ${['QUARRY INTRO','MULTI-NODE','CURRENT PRESSURE','SHATTERING QUARRY','FINAL QUARRY'][game.levelNumber-1]}`,40,123);
    const lesson = ['Move toward the capstan','Interact with the capstan','Operate the ratchet','Observe chain tension','Haul the barge','Compensate for the current','Reach the target'];
    if (game.levelNumber === 1 && game.tutorialStep < lesson.length) {
      ctx.fillStyle='rgba(8,22,25,.82)'; ctx.fillRect(326,22,330,48);
      ctx.strokeStyle='rgba(209,190,130,.55)'; ctx.strokeRect(326,22,330,48);
      ctx.fillStyle='#d2c080'; ctx.font='9px Consolas, monospace'; ctx.textAlign='center'; ctx.fillText(`LESSON ${game.tutorialStep+1} / 7`,491,39);
      ctx.fillStyle='#eef0df'; ctx.font='12px Consolas, monospace'; ctx.fillText(lesson[game.tutorialStep],491,58); ctx.textAlign='left';
    }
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
    const haul = Math.max(0, Math.min(1, (640 - game.capstan.ropeLength) / (640 - game.capstan.minimumRopeLength)));
    ctx.fillStyle = '#526762'; ctx.fillRect(40, 91, 170, 4);
    ctx.fillStyle = '#d2bc83'; ctx.fillRect(40, 91, 170 * haul, 4);
    ctx.fillStyle = '#9eb2a4'; ctx.font = '8px Consolas, monospace';
    ctx.fillText(`RATCHET ${Math.round(haul * 100)}%`, 216, 95);
    if (game.barge.chainTension > game.barge.maxChainForce * .72) {
      ctx.fillStyle = '#e59a7d'; ctx.font = 'bold 9px Consolas, monospace';
      ctx.fillText('CHAIN TENSION HIGH', 40, 108);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a9b8a9';
    ctx.fillText('ESC  PAUSE', 930, 38);
    ctx.fillStyle='rgba(8,22,25,.75)'; ctx.fillRect(884,43,52,20); ctx.textAlign='center'; ctx.fillStyle='#d2ddc7'; ctx.font='8px Consolas, monospace'; ctx.fillText('RESTART R',910,57);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(8, 22, 25, .75)'; ctx.fillRect(748, 101, 188, 30);
    ctx.strokeStyle = 'rgba(171,190,160,.24)'; ctx.strokeRect(748, 101, 188, 30);
    ctx.fillStyle = '#b9cfb8'; ctx.font = '9px Consolas, monospace';
    ctx.fillText(`CURRENT ${game.current.directionText()}  ${Math.round(game.current.magnitude)} u`, 760, 120);
    if (game.current.surge > game.current.profile.surge * .35) {
      ctx.fillStyle = '#e5c27b'; ctx.fillText('SURGE', 883, 120);
    }
    ctx.fillStyle = 'rgba(8,22,25,.75)'; ctx.fillRect(748, 137, 188, 27);
    ctx.strokeStyle = 'rgba(171,190,160,.24)'; ctx.strokeRect(748,137,188,27);
    ctx.fillStyle = game.fog.warning ? '#e5c27b' : '#b9cfb8'; ctx.font = '9px Consolas, monospace';
    ctx.fillText(`VISIBILITY ${Math.round(game.fog.visibility)}%`,760,155);
    if (game.fog.warning) { ctx.fillStyle='#e5c27b'; ctx.fillText('FOG BANK',867,155); }
    const targetVisible = game.fog.targetVisibilityAt(game.target.x, game.target.y);
    ctx.fillStyle = 'rgba(8,22,25,.75)'; ctx.fillRect(748,170,188,42);
    ctx.strokeStyle = 'rgba(171,190,160,.24)'; ctx.strokeRect(748,170,188,42);
    ctx.fillStyle = '#d9c788'; ctx.font = '9px Consolas, monospace';
    ctx.fillText(`TARGET ${Math.round(game.targetDistance)}m  VIS ${Math.round(targetVisible)}%`,760,187);
    ctx.fillStyle = '#526762'; ctx.fillRect(760,196,164,5);
    ctx.fillStyle = '#d9c788'; ctx.fillRect(760,196,164*game.targetProgress,5);
    ctx.fillText(game.targetProgress > 0 ? `ALIGN ${Math.round(game.targetProgress*100)}%` : 'ALIGN BARGE IN ZONE',760,209);
    if (game.levelNumber === 2) {
      ctx.fillStyle='#e5c27b'; ctx.font='9px Consolas, monospace';
      ctx.fillText(`STATION ${game.stationIndex+1}/3  ·  HAUL TO NEXT WINCH`,760,224);
      ctx.fillText(`FOG LIMIT ${Math.max(0,Math.round(game.fog.visibility-28))}%`,760,237);
    }
    if (game.levelNumber === 4) {
      const plane = game.hazards.find(h => h.kind === 'cleavage' && (h.warning || h.dangerous));
      if (plane) { ctx.fillStyle=plane.dangerous?'#ef8065':'#e5c27b'; ctx.font='bold 9px Consolas, monospace'; ctx.fillText(plane.dangerous?'CLEAVAGE ACTIVE — CLEAR THE LINE':'FRACTURE WARNING — REPOSITION',760,224); }
    }
    if (game.levelNumber === 5) {
      ctx.fillStyle='#e5c27b'; ctx.font='bold 9px Consolas, monospace';
      ctx.fillText(`FINAL QUARRY · TARGET ${game.targetStage+1}/${game.targets.length} · STATION ${game.stationIndex+1}/3`,760,224);
      ctx.fillText(game.current.surgeWarning>0 ? `SURGE IN ${game.current.surgeWarning.toFixed(1)}s — TIME YOUR STROKE` : 'WATCH TENSION · MOVE BETWEEN WINCHES',760,237);
    }

    const stateColors = {
      idle: '#65736e',
      ready: '#b7cc9d',
      rotating: '#e5c27b',
      locked: '#93aaa1',
      pulling: '#d99d62',
      released: '#89928a',
    };
    const stateColor = game.capstan.available ? stateColors[game.capstan.state] : '#d77962';
    ctx.fillStyle = 'rgba(8, 22, 25, .75)';
    ctx.fillRect(748, 51, 188, 42);
    ctx.strokeStyle = `${stateColor}88`;
    ctx.lineWidth = 1;
    ctx.strokeRect(748, 51, 188, 42);
    ctx.fillStyle = stateColor;
    ctx.beginPath(); ctx.arc(763, 72, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9eb2a4';
    ctx.font = '9px Consolas, monospace';
    ctx.fillText('CAPSTAN', 775, 68);
    ctx.fillStyle = stateColor;
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.fillText(game.capstan.state.toUpperCase(), 775, 82);

    ctx.fillStyle = 'rgba(8, 22, 25, .78)';
    ctx.fillRect(225, 510, 510, 36);
    ctx.strokeStyle = 'rgba(171, 190, 160, .24)';
    ctx.lineWidth = 1;
    ctx.strokeRect(225, 510, 510, 36);
    ctx.fillStyle = game.player.noticeTime > 0 ? '#e59a7d' : game.capstan.state === 'rotating' ? '#e5c27b' : '#d2ddc7';
    ctx.font = '10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(game.interactionPrompt(), 480, 533);
    ctx.restore();
  }

  renderLevelSelect(ctx, game) {
    this.renderPanel(ctx,'VOYAGE CHART','SELECT A QUARRY','Complete each passage to unlock the next level.','BACK TO MENU','CLICK AN UNLOCKED PASSAGE');
    ctx.save();
    const names=['Quarry Introduction','Multi-Node Quarry','Current Pressure','Shattering Quarry','Final Quarry Challenge'];
    for(let i=0;i<5;i++) { const y=260+i*48, unlocked=i<=(game.unlockedLevel||1); ctx.fillStyle=unlocked?'#334844':'#202c2c'; ctx.fillRect(350,y,260,38); ctx.strokeStyle=unlocked?'#bdad72':'#59625d'; ctx.strokeRect(350,y,260,38); ctx.fillStyle=unlocked?'#eef0df':'#89918a'; ctx.textAlign='left'; ctx.font='11px Consolas, monospace'; ctx.fillText(`${i+1}. ${names[i]}${unlocked?'':'  ·  LOCKED'}`,364,y+24); }
    ctx.fillStyle='#334844'; ctx.fillRect(350,505,125,36); ctx.fillRect(485,505,125,36); ctx.fillStyle='#eef0df'; ctx.textAlign='center'; ctx.font='10px Consolas, monospace'; ctx.fillText('MAIN MENU',412,528); ctx.fillText('RESET PROGRESS',547,528);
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
