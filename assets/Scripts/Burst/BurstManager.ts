import { _decorator, UITransform } from "cc";
import EventManager from "../../Runtime/EventManager";
import { ENTITY_STATE_ENUM, EVENT_ENUM, TILE_TYPE_ENUM } from "../../Enums";
import { EntityManager } from "../../Base/EntityManager";
import DataManager from "../../Runtime/DataManager";
import { IEntity } from "../../Levels";
import { BurstStateMachine } from "./BurstStateMachine";
import { TILE_HEIGHT, TILE_WIDTH } from "../Tile/TileManager";

const { ccclass } = _decorator;

@ccclass("BurstManager")
export class BurstManager extends EntityManager {
  private syncTileState() {
    const tile = DataManager.Instance.tileInfo?.[this.x]?.[this.y];
    const mapTile = DataManager.Instance.mapInfo?.[this.x]?.[this.y];
    if (!tile || !mapTile) {
      return;
    }

    if (this.state === ENTITY_STATE_ENUM.DEATH) {
      tile.type = TILE_TYPE_ENUM.CLIFF_CENTER;
      tile.moveable = false;
      tile.turnable = true;
      mapTile.type = TILE_TYPE_ENUM.CLIFF_CENTER;
      mapTile.src = null;
      return;
    }

    tile.type = TILE_TYPE_ENUM.BURST;
    tile.moveable = true;
    tile.turnable = true;
    mapTile.type = TILE_TYPE_ENUM.BURST;
    mapTile.src = null;
  }

  async init(params: IEntity) {
    this.fsm = this.addComponent(BurstStateMachine);
    await this.fsm.init();
    super.init(params);
    const transform = this.getComponent(UITransform);
    transform.setContentSize(TILE_WIDTH, TILE_HEIGHT);
    this.syncTileState();

    EventManager.Instance.on(EVENT_ENUM.PLAYER_MOVE_END, this.onBurst, this);
  }

  onDestroy() {
    super.onDestroy();
    EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.onBurst);
  }

  update() {
    this.node.setPosition(this.x * TILE_WIDTH, -this.y * TILE_HEIGHT);
  }

  onBurst() {
    if (
      this.state === ENTITY_STATE_ENUM.DEATH ||
      !DataManager.Instance.player
    ) {
      return;
    }
    const { x: playerX, y: playerY } = DataManager.Instance.player;

    if (
      this.x === playerX &&
      this.y === playerY &&
      this.state === ENTITY_STATE_ENUM.IDLE
    ) {
      this.state = ENTITY_STATE_ENUM.ATTACK;
      this.syncTileState();
    } else if (this.state === ENTITY_STATE_ENUM.ATTACK) {
      this.state = ENTITY_STATE_ENUM.DEATH;
      this.syncTileState();
      if (this.x === playerX && this.y === playerY) {
        EventManager.Instance.emit(
          EVENT_ENUM.ATTACK_PLAYER,
          ENTITY_STATE_ENUM.AIRDEATH
        );
      }
    }
  }

  syncAfterRevoke() {
    this.syncTileState();
  }
}
