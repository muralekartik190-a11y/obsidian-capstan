export function intersects(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export function checkBargeHazards(barge, hazards, dt) {
  barge.damageCooldown = Math.max(0, barge.damageCooldown - dt);
  if (barge.damageCooldown > 0) return null;
  const hit = hazards.find((hazard) => !barge.hitHazards.has(hazard) && intersects(barge.bounds, hazard.bounds));
  if (!hit) return null;
  barge.hull = Math.max(0, barge.hull - hit.damage);
  barge.damageCooldown = 1.05;
  barge.hitHazards.add(hit);
  barge.vx = Math.max(barge.vx, 22);
  return hit;
}
