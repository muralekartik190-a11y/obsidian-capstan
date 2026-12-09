const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export function updateBargePhysics(barge, capstan, current, dt, chain = null, obstacles = []) {
  if (dt <= 0) return;
  const mass = barge.mass;
  const attachX = barge.x - 42, attachY = barge.y - 20;
  const dx = attachX - capstan.chainAttachment.x, dy = attachY - capstan.chainAttachment.y;
  const distance = Math.hypot(dx, dy) || 1;
  const extension = Math.max(0, distance - capstan.ropeLength);
  const tension = extension > 0 ? Math.min(extension * barge.chainStiffness, barge.maxChainForce) : 0;
  barge.chainTension = tension;
  const forceX = (current.horizontalAt(barge.x, barge.y) * barge.currentScale) - dx / distance * tension;
  const forceY = (current.verticalAt(barge.x, barge.y) * barge.currentScale) - dy / distance * tension;
  barge.accelerationX = forceX / mass;
  barge.accelerationY = forceY / mass;
  barge.vx += barge.accelerationX * dt;
  barge.vy += barge.accelerationY * dt;
  const drag = Math.exp(-barge.waterResistance * dt);
  const friction = Math.exp(-barge.friction * dt);
  barge.vx *= drag * friction; barge.vy *= drag * friction;
  barge.vx = clamp(barge.vx, -150, 65); barge.vy = clamp(barge.vy, -65, 65);
  const oldX = barge.x, oldY = barge.y;
  barge.x += barge.vx * dt; barge.y += barge.vy * dt;
  barge.x = Math.max(70, Math.min(1030, barge.x));
  barge.y = clamp(barge.y, 292, 446);
  for (const obstacle of obstacles) {
    if (obstacle.kind === 'cleavage' && !obstacle.dangerous) continue;
    const b = obstacle.bounds || { left: obstacle.x-obstacle.width/2, right: obstacle.x+obstacle.width/2, top: obstacle.y-obstacle.height/2, bottom: obstacle.y+obstacle.height/2 };
    const a = barge.bounds;
    if (a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom) {
      const px = Math.min(a.right-b.left, b.right-a.left), py = Math.min(a.bottom-b.top, b.bottom-a.top);
      if (px < py) { barge.x = oldX; barge.vx = 0; }
      else { barge.y = oldY; barge.vy = 0; }
    }
  }
  // A chain cannot exceed its paid-out length: apply a unilateral positional
  // constraint and remove only outward radial velocity at the hard limit.
  const finalX = barge.x - 42 - capstan.chainAttachment.x;
  const finalY = barge.y - 20 - capstan.chainAttachment.y;
  const finalDistance = Math.hypot(finalX, finalY);
  if (finalDistance > capstan.ropeLength && finalDistance > 0) {
    const nx = finalX / finalDistance, ny = finalY / finalDistance;
    const excess = finalDistance - capstan.ropeLength;
    barge.x -= nx * excess; barge.y -= ny * excess;
    const outward = barge.vx * nx + barge.vy * ny;
    if (outward > 0) { barge.vx -= nx * outward; barge.vy -= ny * outward; }
  }
  barge.wakeStrength += (Math.min(1, Math.hypot(barge.vx, barge.vy) / 100) - barge.wakeStrength) * Math.min(1, dt * 3);
  if (chain) { chain.tension = tension; chain.slack = Math.max(0, capstan.ropeLength - distance); }
}
