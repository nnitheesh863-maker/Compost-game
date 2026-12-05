import { PALETTE } from '../config/gameConfig.js';
import { MATERIALS_CATALOG, SPECIAL_BONUS_ITEMS } from '../config/materials.js';
import { CompostBin } from '../entities/CompostBin.js';
import { OrganicItem } from '../entities/OrganicItem.js';

export class BaseLevel {
  constructor(config) {
    this.config = config;
    this.bins = [];
    this.obstacles = [];
    this.conveyors = [];
    this.items = [];
    this.spawnTimer = 0.6;
    this.bonusTimer = 14;
    this.nextItemUid = 1;
    this.beltScroll = 0;
    this.platformAngle = 0;
  }

  setup() {
    this.bins = this.createBins();
    this.obstacles = this.createObstacles();
    this.conveyors = this.createConveyors();
    this.items = [];
    // Pre-populate 3 initial materials so the player can act immediately
    for (let i = 0; i < 3; i++) {
      this.spawnItem(i);
    }
  }

  createBins() {
    return [
      new CompostBin({ id: 'bin-green', category: 'green', x: 270, y: 565 }),
      new CompostBin({ id: 'bin-brown', category: 'brown', x: 640, y: 565 }),
      new CompostBin({ id: 'bin-finished', category: 'finished', x: 1010, y: 565 })
    ];
  }

  createObstacles() {
    return [];
  }

  createConveyors() {
    return [];
  }

  pickMaterialData(forcedCategory = null) {
    const pool = MATERIALS_CATALOG.filter(
      (m) => this.config.materialIds.includes(m.id) && (!forcedCategory || m.category === forcedCategory)
    );
    const list = pool.length > 0 ? pool : MATERIALS_CATALOG;
    return list[Math.floor(Math.random() * list.length)];
  }

  getSpawnPoint(slotIndex = null) {
    if (this.conveyors.length > 0) {
      const belt = this.conveyors[Math.floor(Math.random() * this.conveyors.length)];
      const x = slotIndex !== null ? 260 + slotIndex * 240 : belt.startX + 40 + Math.random() * 140;
      return { x, y: belt.y - 12, onConveyor: true, belt };
    }
    const x = slotIndex !== null ? 310 + slotIndex * 330 : 210 + Math.random() * 860;
    const y = 240 + Math.random() * 120;
    return { x, y, onConveyor: false, belt: null };
  }

  spawnItem(slotIndex = null, forceBonus = false) {
    if (this.items.length >= this.config.maxActiveItems) return;

    if (forceBonus && this.config.hasBonusItems) {
      const bonus = SPECIAL_BONUS_ITEMS[Math.floor(Math.random() * SPECIAL_BONUS_ITEMS.length)];
      const pt = this.getSpawnPoint(slotIndex);
      this.items.push(
        new OrganicItem({
          id: `item-${this.nextItemUid++}`,
          data: bonus,
          x: pt.x,
          y: pt.y,
          isBonus: true,
          onConveyor: pt.onConveyor
        })
      );
      return;
    }

    const data = this.pickMaterialData();
    const pt = this.getSpawnPoint(slotIndex);
    this.items.push(
      new OrganicItem({
        id: `item-${this.nextItemUid++}`,
        data,
        x: pt.x,
        y: pt.y,
        isBonus: false,
        onConveyor: pt.onConveyor,
        conveyorLane: pt.belt ? pt.belt.lane || 0 : 0
      })
    );
  }

  update(dt, draggedItem, hoveredBin) {
    this.beltScroll += (this.config.conveyorSpeed || 0) * dt;
    if (this.config.hasRotatingPlatform) {
      this.platformAngle += dt * 0.45;
    }

    for (const bin of this.bins) {
      const isHovered = hoveredBin && hoveredBin.id === bin.id;
      const isCompatible = Boolean(
        draggedItem && (draggedItem.isBonus || draggedItem.data.category === bin.category)
      );
      bin.update(dt, isHovered, isCompatible);
    }

    for (const obs of this.obstacles) {
      obs.update(dt);
    }

    for (const item of this.items) {
      let speed = 0;
      if (item.onConveyor && this.conveyors.length > 0) {
        const belt = this.conveyors[item.conveyorLane] || this.conveyors[0];
        speed = belt.speed;
      }
      item.update(dt, speed);
      // Wrap items smoothly inside conveyor bounds
      if (item.onConveyor && this.conveyors.length > 0) {
        const belt = this.conveyors[item.conveyorLane] || this.conveyors[0];
        if (belt.speed > 0 && item.x > belt.endX - 24) {
          item.x = belt.startX + 24;
          item.homeX = item.x;
        } else if (belt.speed < 0 && item.x < belt.startX + 24) {
          item.x = belt.endX - 24;
          item.homeX = item.x;
        }
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.config.spawnInterval;
      this.spawnItem();
    }

    if (this.config.hasBonusItems) {
      this.bonusTimer -= dt;
      if (this.bonusTimer <= 0) {
        this.bonusTimer = 16;
        this.spawnItem(null, true);
      }
    }
  }

  renderEnvironmentProps(ctx, sortingSystem) {
    // Draw wooden conveyors if present
    for (const belt of this.conveyors) {
      this._drawConveyor(ctx, belt);
    }
  }

  _drawConveyor(ctx, belt) {
    const w = belt.endX - belt.startX;
    const h = 44;
    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(14, 49, 35, 0.25)';
    ctx.beginPath();
    ctx.roundRect(belt.startX, belt.y - h * 0.5 + 8, w, h, 22);
    ctx.fill();

    // Wooden frame
    ctx.fillStyle = PALETTE.richSoil;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(belt.startX, belt.y - h * 0.5, w, h, 22);
    ctx.fill();
    ctx.stroke();

    // Moving belt track
    ctx.fillStyle = '#6A4128';
    ctx.beginPath();
    ctx.roundRect(belt.startX + 10, belt.y - h * 0.34, w - 20, h * 0.68, 15);
    ctx.fill();

    // Scrolling chevrons
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(belt.startX + 12, belt.y - h * 0.32, w - 24, h * 0.64, 14);
    ctx.clip();
    const dir = belt.speed >= 0 ? 1 : -1;
    const offset = ((this.beltScroll * dir) % 44 + 44) % 44;
    ctx.strokeStyle = 'rgba(242, 198, 109, 0.45)';
    ctx.lineWidth = 3;
    for (let x = belt.startX - 44 + offset; x < belt.endX + 44; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x - 8 * dir, belt.y - 8);
      ctx.lineTo(x + 4 * dir, belt.y);
      ctx.lineTo(x - 8 * dir, belt.y + 8);
      ctx.stroke();
    }
    ctx.restore();

    // End rollers
    for (const rx of [belt.startX + 18, belt.endX - 18]) {
      ctx.fillStyle = PALETTE.harvestGold;
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(rx, belt.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}
