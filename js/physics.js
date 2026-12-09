export function updateBargePhysics(barge, capstan, current, dt) {
  barge.vy += (current.verticalAt(barge.x, barge.y) - barge.vy) * 1.8 * dt;
  barge.vy *= Math.pow(0.94, dt * 60);
  barge.vy = Math.max(-118, Math.min(118, barge.vy));
  barge.y += barge.vy * dt;

  const distance = Math.hypot(barge.x - 42 - capstan.x, barge.y - capstan.y);
  const tautness = distance - capstan.ropeLength;
  if (tautness > 0) {
    const directionX = (barge.x - 42 - capstan.x) / distance;
    // The moving chain constrains the hull continuously; shortening it at each
    // ratchet stroke therefore accelerates the barge through this force path.
    const pull = Math.min(tautness * 22, 220);
    barge.vx -= directionX * pull * dt;
  }
  barge.vx += current.horizontalAt(barge.x, barge.y) * dt;
  barge.vx *= Math.pow(0.986, dt * 60);
  barge.vx = Math.max(-185, Math.min(58, barge.vx));
  barge.x += barge.vx * dt;

  if (barge.y < 292) { barge.y = 292; barge.vy = Math.max(0, barge.vy); }
  if (barge.y > 446) { barge.y = 446; barge.vy = Math.min(0, barge.vy); }
}
