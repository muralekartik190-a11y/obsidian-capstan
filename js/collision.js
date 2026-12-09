export const CollisionCategory = Object.freeze({
  PLAYER: 1, PLATFORM: 2, OBSTACLE: 4, BARGE: 8, TARGET: 16, CHAIN: 32, CAPSTAN: 64, HAZARD: 128,
});

export function aabb(left, top, right, bottom, category = 0, layer = 0) {
  return { left, top, right, bottom, category, layer };
}
export function intersects(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
export function spriteBounds(sprite) { return sprite.bounds; }
export function queryAABB(bounds, candidates, categoryMask = 0xffffffff) {
  return candidates.filter((item) => (item.category ?? CollisionCategory.OBSTACLE) & categoryMask && intersects(bounds, item.bounds || item));
}

export class CollisionSystem {
  constructor() { this.layers = new Map(); }
  register(layer, category, bounds, object = null) {
    if (!this.layers.has(layer)) this.layers.set(layer, []);
    const entry = { layer, category, bounds, object };
    this.layers.get(layer).push(entry); return entry;
  }
  clear() { this.layers.clear(); }
  query(bounds, mask = 0xffffffff, layers = null) {
    const entries = layers ? layers.flatMap((l) => this.layers.get(l) || []) : [...this.layers.values()].flat();
    return entries.filter((e) => (e.category & mask) && intersects(bounds, e.bounds));
  }
  overlaps(a, b) { return intersects(a, b); }
  resolveAxis(sprite, dx, dy, solids) {
    const startX = sprite.x, startY = sprite.y;
    sprite.x += dx;
    let b = sprite.bounds;
    for (const s of solids) if (intersects(b, s.bounds || s)) {
      const q = s.bounds || s;
      sprite.x = dx > 0 ? q.left - sprite.width / 2 : q.right + sprite.width / 2;
      if ('velocityX' in sprite) sprite.velocityX = 0;
      b = sprite.bounds;
    }
    sprite.y += dy; b = sprite.bounds;
    for (const s of solids) if (intersects(b, s.bounds || s)) {
      const q = s.bounds || s;
      sprite.y = dy > 0 ? q.top - sprite.height / 2 : q.bottom + sprite.height / 2;
      if ('velocityY' in sprite) sprite.velocityY = 0;
      b = sprite.bounds;
    }
    return { x: sprite.x - startX, y: sprite.y - startY };
  }
}

export function checkBargeHazards(barge, hazards, dt) {
  barge.damageCooldown = Math.max(0, barge.damageCooldown - dt);
  if (barge.damageCooldown > 0) return null;
  const hit = hazards.find((hazard) => (!barge.hitHazards.has(hazard)) && (hazard.kind !== 'cleavage' || hazard.dangerous) && intersects(barge.bounds, hazard.bounds));
  if (!hit) return null;
  barge.hull = Math.max(0, barge.hull - hit.damage);
  barge.damageCooldown = 1.05; barge.hitHazards.add(hit); barge.vx = Math.max(barge.vx, 22);
  return hit;
}
