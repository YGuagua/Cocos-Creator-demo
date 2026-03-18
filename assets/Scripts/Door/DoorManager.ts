import { _decorator } from "cc";
import EventManager from "../../Runtime/EventManager";
import { ENTITY_STATE_ENUM, EVENT_ENUM } from "../../Enums";
import { EntityManager } from "../../Base/EntityManager";
import DataManager from "../../Runtime/DataManager";
import { DoorStateMachine } from "./DoorStateMachine";
import { IEntity } from "../../Levels";

const { ccclass } = _decorator;

@ccclass("DoorManager")
export class DoorManager extends EntityManager {
  async init(params: IEntity) {
    this.fsm = this.addComponent(DoorStateMachine);
    await this.fsm.init();
    super.init(params);

    EventManager.Instance.on(EVENT_ENUM.PLAYER_BORN, this.onOpen, this);
    EventManager.Instance.on(EVENT_ENUM.DOOR_OPEN, this.onOpen, this);
  }

  onDestroy() {
    super.onDestroy();
    EventManager.Instance.off(EVENT_ENUM.PLAYER_BORN, this.onOpen);
    EventManager.Instance.off(EVENT_ENUM.DOOR_OPEN, this.onOpen);
  }

  onOpen() {
    const aliveEnemies = DataManager.Instance.enemies.filter(
      (enemy) => enemy.state !== ENTITY_STATE_ENUM.DEATH
    );

    if (
      DataManager.Instance.enemies.length > 0 &&
      aliveEnemies.length === 0 &&
      this.state !== ENTITY_STATE_ENUM.DEATH
    ) {
      this.state = ENTITY_STATE_ENUM.DEATH;
    }
  }
}
