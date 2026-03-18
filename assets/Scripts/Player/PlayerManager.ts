import { _decorator } from "cc";
import EventManager from "../../Runtime/EventManager";
import {
  CONTROLLER_ENUM,
  DIRECTION_ORDER_ENUM,
  DIRECTION_ENUM,
  ENTITY_STATE_ENUM,
  EVENT_ENUM,
  PARAMS_NAME_ENUM,
} from "../../Enums";
import { PlayerStateMachine } from "./PlayerStateMachine";
import { EntityManager } from "../../Base/EntityManager";
import DataManager from "../../Runtime/DataManager";
import { IEntity } from "../../Levels";
import { EnemyManager } from "../../Base/EnemyManager";
import { BurstManager } from "../Burst/BurstManager";

const { ccclass } = _decorator;

@ccclass("PlayerManager")
export class PlayerManager extends EntityManager {
  targetX: number = 0;
  targetY: number = 0;
  private readonly speed = 1 / 10;
  private isMoving = false;

  async init(params: IEntity) {
    this.fsm = this.addComponent(PlayerStateMachine);
    await this.fsm.init();
    super.init(params);
    this.targetX = this.x;
    this.targetY = this.y;
    EventManager.Instance.on(EVENT_ENUM.PLAYER_CTRL, this.inputHandle, this);
    EventManager.Instance.on(EVENT_ENUM.ATTACK_PLAYER, this.onDead, this);
  }

  onDestroy() {
    super.onDestroy();
    EventManager.Instance.off(EVENT_ENUM.PLAYER_CTRL, this.inputHandle);
    EventManager.Instance.off(EVENT_ENUM.ATTACK_PLAYER, this.onDead);
  }

  update() {
    this.updateXY();
    super.update();
  }

  updateXY() {
    if (this.targetX < this.x) {
      this.x -= this.speed;
    } else if (this.targetX > this.x) {
      this.x += this.speed;
    }

    if (this.targetY < this.y) {
      this.y -= this.speed;
    } else if (this.targetY > this.y) {
      this.y += this.speed;
    }

    if (Math.abs(this.targetX - this.x) <= 0.1) {
      this.x = this.targetX;
    }
    if (Math.abs(this.targetY - this.y) <= 0.1) {
      this.y = this.targetY;
    }

    if (this.isMoving && this.x === this.targetX && this.y === this.targetY) {
      this.isMoving = false;
      EventManager.Instance.emit(EVENT_ENUM.PLAYER_MOVE_END);
    }
  }

  onDead(type: ENTITY_STATE_ENUM) {
    this.isMoving = false;
    this.state = type;
  }

  resetAfterRevoke() {
    this.isMoving = false;
    this.x = this.targetX;
    this.y = this.targetY;
  }

  inputHandle(inputDirection: CONTROLLER_ENUM) {
    if (this.isMoving) {
      return;
    }
    if (
      this.state === ENTITY_STATE_ENUM.DEATH ||
      this.state === ENTITY_STATE_ENUM.AIRDEATH ||
      this.state === ENTITY_STATE_ENUM.ATTACK
    ) {
      return;
    }

    const id = this.willAttack(inputDirection);
    if (id) {
      EventManager.Instance.emit(EVENT_ENUM.RECORD_STEP);
      this.state = ENTITY_STATE_ENUM.ATTACK;
      EventManager.Instance.emit(EVENT_ENUM.ATTACK_ENEMY, id);
      EventManager.Instance.emit(EVENT_ENUM.DOOR_OPEN);
      EventManager.Instance.emit(EVENT_ENUM.PLAYER_MOVE_END);
      return;
    }
    if (this.willBlock(inputDirection)) {
      if (inputDirection === CONTROLLER_ENUM.TURNLEFT) {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNLEFT;
      } else if (inputDirection === CONTROLLER_ENUM.TURNRIGHT) {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNRIGHT;
      } else {
        this.state = this.getBlockMoveState(inputDirection);
      }
      return;
    }
    this.move(inputDirection);
  }

  private getDirectionVector(direction: DIRECTION_ENUM) {
    if (direction === DIRECTION_ENUM.TOP) {
      return { x: 0, y: -1 };
    }
    if (direction === DIRECTION_ENUM.BOTTOM) {
      return { x: 0, y: 1 };
    }
    if (direction === DIRECTION_ENUM.LEFT) {
      return { x: -1, y: 0 };
    }
    return { x: 1, y: 0 };
  }

  private getMoveVector(inputDirection: CONTROLLER_ENUM) {
    if (inputDirection === CONTROLLER_ENUM.TOP) {
      return { x: 0, y: -1 };
    }
    if (inputDirection === CONTROLLER_ENUM.BOTTOM) {
      return { x: 0, y: 1 };
    }
    if (inputDirection === CONTROLLER_ENUM.LEFT) {
      return { x: -1, y: 0 };
    }
    if (inputDirection === CONTROLLER_ENUM.RIGHT) {
      return { x: 1, y: 0 };
    }
    return null;
  }

  private getBlockMoveState(
    inputDirection: CONTROLLER_ENUM
  ): ENTITY_STATE_ENUM {
    const moveVec = this.getMoveVector(inputDirection);
    const facingVec = this.getDirectionVector(this.direction);
    if (!moveVec) {
      return ENTITY_STATE_ENUM.BLOCKFRONT;
    }

    if (moveVec.x === facingVec.x && moveVec.y === facingVec.y) {
      return ENTITY_STATE_ENUM.BLOCKFRONT;
    }

    if (moveVec.x === -facingVec.x && moveVec.y === -facingVec.y) {
      return ENTITY_STATE_ENUM.BLOCKBACK;
    }

    const leftVec = { x: facingVec.y, y: -facingVec.x };
    if (moveVec.x === leftVec.x && moveVec.y === leftVec.y) {
      return ENTITY_STATE_ENUM.BLOCKLEFT;
    }

    return ENTITY_STATE_ENUM.BLOCKRIGHT;
  }

  private getTurnedDirection(
    direction: DIRECTION_ENUM,
    inputDirection: CONTROLLER_ENUM
  ) {
    const { x, y } = this.getDirectionVector(direction);

    if (inputDirection === CONTROLLER_ENUM.TURNLEFT) {
      const left = { x: y, y: -x };
      if (left.x === 0 && left.y === -1) return DIRECTION_ENUM.TOP;
      if (left.x === 0 && left.y === 1) return DIRECTION_ENUM.BOTTOM;
      if (left.x === -1 && left.y === 0) return DIRECTION_ENUM.LEFT;
      return DIRECTION_ENUM.RIGHT;
    }

    const right = { x: -y, y: x };
    if (right.x === 0 && right.y === -1) return DIRECTION_ENUM.TOP;
    if (right.x === 0 && right.y === 1) return DIRECTION_ENUM.BOTTOM;
    if (right.x === -1 && right.y === 0) return DIRECTION_ENUM.LEFT;
    return DIRECTION_ENUM.RIGHT;
  }

  private isInsideMap(x: number, y: number) {
    const { mapRowCount, mapColumnCount } = DataManager.Instance;
    return x >= 0 && x < mapRowCount && y >= 0 && y < mapColumnCount;
  }

  private isOutsideMap(x: number, y: number) {
    return !this.isInsideMap(x, y);
  }

  private isEnemyAliveAt(x: number, y: number) {
    return DataManager.Instance.enemies.some(
      (enemy) =>
        enemy.state !== ENTITY_STATE_ENUM.DEATH &&
        enemy.state !== ENTITY_STATE_ENUM.AIRDEATH &&
        enemy.x === x &&
        enemy.y === y
    );
  }

  private isDoorClosedAt(x: number, y: number) {
    const door = DataManager.Instance.door;
    return (
      !!door &&
      door.state !== ENTITY_STATE_ENUM.DEATH &&
      door.x === x &&
      door.y === y
    );
  }

  private isEntityBlockedAt(x: number, y: number) {
    return this.isEnemyAliveAt(x, y) || this.isDoorClosedAt(x, y);
  }

  move(inputDirection: CONTROLLER_ENUM) {
    EventManager.Instance.emit(EVENT_ENUM.RECORD_STEP);
    const moveVec = this.getMoveVector(inputDirection);
    if (moveVec) {
      this.targetX += moveVec.x;
      this.targetY += moveVec.y;
      this.isMoving = true;
      return;
    }

    if (
      inputDirection === CONTROLLER_ENUM.TURNLEFT ||
      inputDirection === CONTROLLER_ENUM.TURNRIGHT
    ) {
      const nextDirection = this.getTurnedDirection(
        this.direction,
        inputDirection
      );
      const nextState =
        inputDirection === CONTROLLER_ENUM.TURNLEFT
          ? ENTITY_STATE_ENUM.TURNLEFT
          : ENTITY_STATE_ENUM.TURNRIGHT;

      (this as any)._direction = nextDirection;
      (this as any)._state = nextState;
      const directionParam = this.fsm.params.get(PARAMS_NAME_ENUM.DIRECTION);
      if (directionParam) {
        directionParam.value = DIRECTION_ORDER_ENUM[nextDirection];
      }
      this.fsm.setParams(nextState, true);
      DataManager.Instance.bursts.forEach((burst) => {
        if (burst.x === this.x && burst.y === this.y) {
          burst.onBurst();
        }
      });
    }
  }
  willAttack(type: CONTROLLER_ENUM) {
    const enemies = DataManager.Instance.enemies.filter(
      (enemy) => enemy.state !== ENTITY_STATE_ENUM.DEATH
    );
    for (let i = 0; i < enemies.length; i++) {
      const { x: enemyX, y: enemyY, node } = enemies[i];
      const enemyId = node.uuid;
      if (
        type === CONTROLLER_ENUM.TOP &&
        this.direction === DIRECTION_ENUM.TOP &&
        enemyX === this.x &&
        enemyY === this.targetY - 2
      ) {
        this.state = ENTITY_STATE_ENUM.ATTACK;
        return enemyId;
      } else if (
        type === CONTROLLER_ENUM.BOTTOM &&
        this.direction === DIRECTION_ENUM.BOTTOM &&
        enemyX === this.x &&
        enemyY === this.targetY + 2
      ) {
        this.state = ENTITY_STATE_ENUM.ATTACK;
        return enemyId;
      } else if (
        type === CONTROLLER_ENUM.LEFT &&
        this.direction === DIRECTION_ENUM.LEFT &&
        enemyX === this.targetX - 2 &&
        enemyY === this.y
      ) {
        this.state = ENTITY_STATE_ENUM.ATTACK;
        return enemyId;
      } else if (
        type === CONTROLLER_ENUM.RIGHT &&
        this.direction === DIRECTION_ENUM.RIGHT &&
        enemyX === this.targetX + 2 &&
        enemyY === this.y
      ) {
        this.state = ENTITY_STATE_ENUM.ATTACK;
        return enemyId;
      }
    }
    return "";
  }

  willBlock(inputDirection: CONTROLLER_ENUM) {
    const { targetX: x, targetY: y, direction } = this;
    const { tileInfo } = DataManager.Instance;
    const bursts: BurstManager[] = DataManager.Instance.bursts.filter(
      (enemy: BurstManager) => enemy.state !== ENTITY_STATE_ENUM.DEATH
    );
    const moveVec = this.getMoveVector(inputDirection);
    if (moveVec) {
      const nextPlayerX = x + moveVec.x;
      const nextPlayerY = y + moveVec.y;
      if (!this.isInsideMap(nextPlayerX, nextPlayerY)) {
        return true;
      }

      const facingVec = this.getDirectionVector(direction);
      const nextWeaponX = nextPlayerX + facingVec.x;
      const nextWeaponY = nextPlayerY + facingVec.y;

      const nextPlayerTile = tileInfo[nextPlayerX]?.[nextPlayerY];
      const nextWeaponTile = tileInfo[nextWeaponX]?.[nextWeaponY];
      if (!nextPlayerTile || !nextPlayerTile.moveable) {
        return true;
      }
      if (
        !this.isOutsideMap(nextWeaponX, nextWeaponY) &&
        nextWeaponTile &&
        !nextWeaponTile.turnable
      ) {
        return true;
      }
      if (this.isEntityBlockedAt(nextPlayerX, nextPlayerY)) {
        return true;
      }
      if (
        !this.isOutsideMap(nextWeaponX, nextWeaponY) &&
        this.isEntityBlockedAt(nextWeaponX, nextWeaponY)
      ) {
        return true;
      }

      return false;
    }

    if (
      inputDirection === CONTROLLER_ENUM.TURNLEFT ||
      inputDirection === CONTROLLER_ENUM.TURNRIGHT
    ) {
      const oldFacingVec = this.getDirectionVector(direction);
      const nextDirection = this.getTurnedDirection(direction, inputDirection);
      const nextFacingVec = this.getDirectionVector(nextDirection);

      const oldWeaponX = x + oldFacingVec.x;
      const oldWeaponY = y + oldFacingVec.y;
      const nextWeaponX = x + nextFacingVec.x;
      const nextWeaponY = y + nextFacingVec.y;
      const sweepCornerX = x + oldFacingVec.x + nextFacingVec.x;
      const sweepCornerY = y + oldFacingVec.y + nextFacingVec.y;

      const oldWeaponTile = tileInfo[oldWeaponX]?.[oldWeaponY];
      const nextWeaponTile = tileInfo[nextWeaponX]?.[nextWeaponY];
      const sweepCornerTile = tileInfo[sweepCornerX]?.[sweepCornerY];

      if (
        !this.isOutsideMap(oldWeaponX, oldWeaponY) &&
        oldWeaponTile &&
        !oldWeaponTile.turnable
      ) {
        return true;
      }
      if (
        !this.isOutsideMap(nextWeaponX, nextWeaponY) &&
        nextWeaponTile &&
        !nextWeaponTile.turnable
      ) {
        return true;
      }
      if (
        !this.isOutsideMap(sweepCornerX, sweepCornerY) &&
        sweepCornerTile &&
        !sweepCornerTile.turnable
      ) {
        return true;
      }
      if (
        !this.isOutsideMap(oldWeaponX, oldWeaponY) &&
        this.isEntityBlockedAt(oldWeaponX, oldWeaponY)
      ) {
        return true;
      }
      if (
        !this.isOutsideMap(nextWeaponX, nextWeaponY) &&
        this.isEntityBlockedAt(nextWeaponX, nextWeaponY)
      ) {
        return true;
      }
      if (
        !this.isOutsideMap(sweepCornerX, sweepCornerY) &&
        this.isEntityBlockedAt(sweepCornerX, sweepCornerY)
      ) {
        return true;
      }

      return false;
    }

    return false;
  }
}
