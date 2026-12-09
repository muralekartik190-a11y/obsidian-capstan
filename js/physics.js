export function updateBargePhysics(barge, capstan, current, dt, chain = null) {
  barge.vy += (current.verticalAt(barge.x, barge.y) - barge.vy) * 1.8 * dt;
  barge.vy *= Math.pow(0.94, dt * 60);
  barge.vy = Math.max(-118, Math.min(118, barge.vy));
  barge.y += barge.vy * dt;

  const attachX = barge.x - 42, attachY = barge.y - 20;
  const distance = Math.hypot(attachX - capstan.chainAttachment.x, attachY - capstan.chainAttachment.y);
  const tautness = Math.max(0, distance - capstan.ropeLength);
  if (tautness > 0) {
    const directionX = (attachX - capstan.chainAttachment.x) / Math.max(distance, 1);
    const tension = chain ? Math.min(tautness * 22, 220) : Math.min(tautness * 22, 220);
    const pull = tension;
    barge.vx -= directionX * pull * dt;
  }
  barge.vx += current.horizontalAt(barge.x, barge.y) * dt;
  barge.vx *= Math.pow(0.986, dt * 60);
  barge.vx = Math.max(-185, Math.min(58, barge.vx));
  barge.x += barge.vx * dt;

  if (barge.y < 292) { barge.y = 292; barge.vy = Math.max(0, barge.vy); }
  if (barge.y > 446) { barge.y = 446; barge.vy = Math.min(0, barge.vy); }
}
