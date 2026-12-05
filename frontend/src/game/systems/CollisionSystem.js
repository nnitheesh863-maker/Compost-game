export class CollisionSystem {
  static pointInRect(px, py, rect) {
    return (
      px >= rect.x - rect.width * 0.5 &&
      px <= rect.x + rect.width * 0.5 &&
      py >= rect.y - rect.height * 0.5 &&
      py <= rect.y + rect.height * 0.5
    );
  }

  static pointInCircle(px, py, cx, cy, radius) {
    const dx = px - cx;
    const dy = py - cy;
    return dx * dx + dy * dy <= radius * radius;
  }

  static circleIntersectsRect(cx, cy, radius, rect) {
    const halfW = rect.width * 0.5;
    const halfH = rect.height * 0.5;
    const closestX = Math.max(rect.x - halfW, Math.min(cx, rect.x + halfW));
    const closestY = Math.max(rect.y - halfH, Math.min(cy, rect.y + halfH));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= radius * radius;
  }

  static findHoveredBin(x, y, bins, padding = 18) {
    for (const bin of bins) {
      if (
        x >= bin.x - bin.width * 0.5 - padding &&
        x <= bin.x + bin.width * 0.5 + padding &&
        y >= bin.y - bin.height * 0.55 - padding &&
        y <= bin.y + bin.height * 0.5 + padding
      ) {
        return bin;
      }
    }
    return null;
  }

  static hitsObstacle(x, y, radius, obstacles) {
    for (const obs of obstacles) {
      if (!obs.active) continue;
      if (this.circleIntersectsRect(x, y, radius, obs.getBounds())) {
        return obs;
      }
    }
    return null;
  }
}
