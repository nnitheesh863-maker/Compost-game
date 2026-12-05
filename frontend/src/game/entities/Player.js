import { PALETTE } from '../config/gameConfig.js';

export const COCO_STATES = Object.freeze({
  IDLE: 'idle',
  WALK: 'walk',
  RUN: 'run',
  PICKUP: 'pickup',
  CARRY: 'carry',
  SORT: 'sort',
  CELEBRATE: 'celebrate',
  CONFUSED: 'confused',
  WIN: 'win',
  LOSE: 'lose'
});

export class Player {
  constructor(x = 640, y = 445) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.targetX = x;
    this.targetY = y;
    this.facing = 1; // 1 right, -1 left

    this.state = COCO_STATES.IDLE;
    this._queuedState = null;
    this.stateTimer = 0;
    this.animTime = 0;
    this.timedReturnDuration = 0;
    this.isCarrying = false;
  }

  requestState(nextState, duration = 0) {
    this._queuedState = { nextState, duration };
  }

  _applyQueuedState() {
    if (!this._queuedState) return;
    const { nextState, duration } = this._queuedState;
    this._queuedState = null;
    if (this.state === nextState && duration === 0) return;
    this.state = nextState;
    this.stateTimer = 0;
    this.timedReturnDuration = duration;
  }

  moveToward(tx, ty) {
    this.targetX = Math.max(120, Math.min(1160, tx));
    this.targetY = Math.max(330, Math.min(545, ty));
  }

  setCarrying(carrying) {
    this.isCarrying = carrying;
    if (carrying) {
      this.requestState(COCO_STATES.PICKUP, 0.22);
    } else if (this.state === COCO_STATES.CARRY || this.state === COCO_STATES.PICKUP) {
      this.requestState(COCO_STATES.IDLE);
    }
  }

  triggerSort() {
    this.isCarrying = false;
    this.requestState(COCO_STATES.SORT, 0.35);
  }

  triggerCelebrate() {
    this.requestState(COCO_STATES.CELEBRATE, 0.85);
  }

  triggerConfused() {
    this.isCarrying = false;
    this.requestState(COCO_STATES.CONFUSED, 0.9);
  }

  triggerWin() {
    this.isCarrying = false;
    this.requestState(COCO_STATES.WIN, 0);
  }

  triggerLose() {
    this.isCarrying = false;
    this.requestState(COCO_STATES.LOSE, 0);
  }

  update(dt) {
    this.animTime += dt;
    this.stateTimer += dt;
    this._applyQueuedState();

    // Terminal / reaction states
    if (this.timedReturnDuration > 0 && this.stateTimer >= this.timedReturnDuration) {
      this.timedReturnDuration = 0;
      this.state = this.isCarrying ? COCO_STATES.CARRY : COCO_STATES.IDLE;
      this.stateTimer = 0;
    }

    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);

    if (this.state !== COCO_STATES.WIN && this.state !== COCO_STATES.LOSE) {
      if (dist > 6) {
        const maxSpeed = dist > 180 ? 340 : 210;
        const speed = Math.min(maxSpeed, dist * 5.2);
        this.vx = (dx / dist) * speed;
        this.vy = (dy / dist) * speed;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (Math.abs(dx) > 4) this.facing = dx > 0 ? 1 : -1;

        if (![COCO_STATES.PICKUP, COCO_STATES.SORT, COCO_STATES.CELEBRATE, COCO_STATES.CONFUSED].includes(this.state)) {
          if (this.isCarrying) {
            this.state = COCO_STATES.CARRY;
          } else {
            this.state = speed > 240 ? COCO_STATES.RUN : COCO_STATES.WALK;
          }
        }
      } else {
        this.vx *= 0.7;
        this.vy *= 0.7;
        if (this.state === COCO_STATES.WALK || this.state === COCO_STATES.RUN) {
          this.state = this.isCarrying ? COCO_STATES.CARRY : COCO_STATES.IDLE;
        }
      }
    }
  }

  render(ctx) {
    const t = this.animTime;
    const isMoving = this.state === COCO_STATES.WALK || this.state === COCO_STATES.RUN || (this.state === COCO_STATES.CARRY && Math.hypot(this.vx, this.vy) > 20);
    const walkFreq = this.state === COCO_STATES.RUN ? 14 : 9;
    const stride = isMoving ? Math.sin(t * walkFreq) : 0;

    let bobY = Math.sin(t * 2.8) * 2.5;
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;
    let jumpY = 0;
    let armAngle = 0.25;
    let sproutDroop = 0;

    switch (this.state) {
      case COCO_STATES.WALK:
        bobY = Math.abs(Math.sin(t * 9)) * -4.5;
        tilt = stride * 0.05;
        armAngle = stride * 0.45;
        break;
      case COCO_STATES.RUN:
        bobY = Math.abs(Math.sin(t * 14)) * -7;
        tilt = 0.1 * this.facing + stride * 0.07;
        armAngle = stride * 0.7;
        break;
      case COCO_STATES.PICKUP: {
        const p = Math.min(1, this.stateTimer / 0.22);
        scaleX = 1 + Math.sin(p * Math.PI) * 0.14;
        scaleY = 1 - Math.sin(p * Math.PI) * 0.12;
        armAngle = -0.9;
        break;
      }
      case COCO_STATES.CARRY:
        bobY = isMoving ? Math.abs(Math.sin(t * 10)) * -4 : Math.sin(t * 3.5) * 2;
        armAngle = -1.15;
        break;
      case COCO_STATES.SORT: {
        const p = Math.min(1, this.stateTimer / 0.35);
        tilt = Math.sin(p * Math.PI) * 0.16 * this.facing;
        armAngle = -1.4 + p * 1.2;
        scaleY = 1 + Math.sin(p * Math.PI) * 0.08;
        break;
      }
      case COCO_STATES.CELEBRATE:
      case COCO_STATES.WIN:
        jumpY = -Math.abs(Math.sin(t * 7)) * 18;
        armAngle = -2.2 + Math.sin(t * 12) * 0.25;
        tilt = Math.sin(t * 6) * 0.06;
        break;
      case COCO_STATES.CONFUSED:
        tilt = Math.sin(t * 9) * 0.12;
        armAngle = -0.35;
        sproopDroopHelper: sproutDroop = 0.25;
        break;
      case COCO_STATES.LOSE:
        bobY = 6;
        tilt = 0.08;
        armAngle = 0.55;
        sproutDroop = 0.5;
        break;
      default:
        break;
    }

    ctx.save();
    // Ambient ground contact shadow
    ctx.fillStyle = 'rgba(14, 49, 35, 0.28)';
    const shadowScale = Math.max(0.7, 1 + jumpY * 0.012);
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 4, 34 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(this.x, this.y + bobY + jumpY);
    ctx.rotate(tilt);
    ctx.scale(this.facing * scaleX, scaleY);

    // Legs / Boots
    const leftLegY = -6 + (isMoving ? Math.max(0, stride) * -7 : 0);
    const rightLegY = -6 + (isMoving ? Math.max(0, -stride) * -7 : 0);
    const leftLegX = -12 + (isMoving ? stride * 7 : 0);
    const rightLegX = 12 - (isMoving ? stride * 7 : 0);

    ctx.fillStyle = PALETTE.richSoil;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(leftLegX, leftLegY, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(rightLegX, rightLegY, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Leaf cape / cloak
    ctx.fillStyle = PALETTE.leafGreen;
    ctx.beginPath();
    ctx.moveTo(-26, -42);
    ctx.quadraticCurveTo(-31, -16, -20, -10);
    ctx.quadraticCurveTo(0, -6, 20, -10);
    ctx.quadraticCurveTo(31, -16, 26, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Body tunic
    ctx.fillStyle = PALETTE.forestGreen;
    ctx.beginPath();
    ctx.roundRect(-20, -56, 40, 44, 14);
    ctx.fill();
    ctx.stroke();

    // Satchel strap & golden pouch
    ctx.strokeStyle = PALETTE.richSoil;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-16, -50);
    ctx.lineTo(16, -24);
    ctx.stroke();

    ctx.fillStyle = PALETTE.harvestGold;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(7, -32, 16, 15, 4);
    ctx.fill();
    ctx.stroke();

    // Back arm
    this._drawArm(ctx, -18, -46, -armAngle * 0.65);

    // Leaf Collar
    ctx.fillStyle = PALETTE.leafGreen;
    ctx.beginPath();
    ctx.moveTo(-22, -55);
    ctx.quadraticCurveTo(-10, -47, 0, -54);
    ctx.quadraticCurveTo(10, -47, 22, -55);
    ctx.quadraticCurveTo(10, -61, 0, -57);
    ctx.quadraticCurveTo(-10, -61, -22, -55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = PALETTE.warmCream;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -78, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cheeks
    ctx.fillStyle = 'rgba(229, 139, 82, 0.6)';
    ctx.beginPath();
    ctx.ellipse(-12, -72, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(12, -72, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & Expression
    this._drawFace(ctx);

    // Acorn Cap Hat
    ctx.fillStyle = PALETTE.richSoil;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-27, -86);
    ctx.bezierCurveTo(-26, -108, -12, -116, 0, -116);
    ctx.bezierCurveTo(12, -116, 26, -108, 27, -86);
    ctx.quadraticCurveTo(0, -91, -27, -86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hat Gold Rim
    ctx.strokeStyle = PALETTE.harvestGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -86);
    ctx.quadraticCurveTo(0, -91, 26, -86);
    ctx.stroke();

    // Sprout on top of hat
    ctx.save();
    ctx.translate(0, -116);
    ctx.rotate(sproutDroop + Math.sin(t * 3.1) * 0.08);
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(2, -10, 6, -14);
    ctx.stroke();

    ctx.fillStyle = PALETTE.leafGreen;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(9, -14, 8, 4.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-7, -11, 7, 4, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Front arm
    this._drawArm(ctx, 18, -46, armAngle);

    // Confused question mark badge
    if (this.state === COCO_STATES.CONFUSED) {
      ctx.save();
      ctx.scale(this.facing, 1);
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.organicOrange;
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 4;
      ctx.strokeText('?', 0, -138);
      ctx.fillText('?', 0, -138);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawArm(ctx, sx, sy, angle) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.warmCream;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-4.5, 0, 9, 20, 4.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawFace(ctx) {
    const isHappy = this.state === COCO_STATES.CELEBRATE || this.state === COCO_STATES.WIN;
    const isSad = this.state === COCO_STATES.LOSE || this.state === COCO_STATES.CONFUSED;
    ctx.fillStyle = PALETTE.forestGreen;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';

    if (isHappy) {
      // Happy crescent eyes
      ctx.beginPath();
      ctx.arc(-8, -77, 4, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, -77, 4, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-8, -78, 3.2, 4.2, 0, 0, Math.PI * 2);
      ctx.ellipse(8, -78, 3.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.warmCream;
      ctx.beginPath();
      ctx.arc(-7, -79.5, 1.3, 0, Math.PI * 2);
      ctx.arc(9, -79.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.beginPath();
    if (isSad) {
      ctx.arc(0, -67, 5, Math.PI + 0.3, -0.3);
    } else {
      ctx.arc(0, -72, 5.5, 0.25, Math.PI - 0.25);
    }
    ctx.stroke();
  }
}
