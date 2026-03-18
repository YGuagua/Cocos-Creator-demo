import { _decorator } from "cc";
import EventManager from "../../Runtime/EventManager";
import { ENTITY_STATE_ENUM, EVENT_ENUM } from "../../Enums";
import DataManager from "../../Runtime/DataManager";
import { WoodenSkeletonStateMachine } from "./WoodenSkeletonStateMachine";
import { EnemyManager } from "../../Base/EnemyManager";
import { IEntity } from "../../Levels";

const { ccclass } = _decorator;

@ccclass("WoodenSkeletonManager")
export class WoodenSkeletonManager extends EnemyManager {
  async init(params: IEntity) {
    this.fsm = this.addComponent(WoodenSkeletonStateMachine);
    await this.fsm.init();
    super.init(params);

    EventManager.Instance.on(EVENT_ENUM.PLAYER_MOVE_END, this.onAttack, this);

    this.onChangeDirection();
  }

  onDestroy() {
    super.onDestroy();
    EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.onAttack);
  }

  onAttack() {
    if (
      this.state === ENTITY_STATE_ENUM.DEATH ||
      this.state === ENTITY_STATE_ENUM.AIRDEATH ||
      !DataManager.Instance.player
    ) {
      return;
    }
    const {
      x: playerX,
      y: playerY,
      state: playerState,
    } = DataManager.Instance.player;

    const isPlayerAlive =
      playerState !== ENTITY_STATE_ENUM.DEATH &&
      playerState !== ENTITY_STATE_ENUM.AIRDEATH;

    if (
      isPlayerAlive &&
      ((this.x === playerX && Math.abs(this.y - playerY) <= 1) ||
        (this.y === playerY && Math.abs(this.x - playerX) <= 1))
    ) {
      this.state = ENTITY_STATE_ENUM.ATTACK;
      EventManager.Instance.emit(
        EVENT_ENUM.ATTACK_PLAYER,
        ENTITY_STATE_ENUM.DEATH
      );
    } else {
      this.state = ENTITY_STATE_ENUM.IDLE;
    }
  }
}
