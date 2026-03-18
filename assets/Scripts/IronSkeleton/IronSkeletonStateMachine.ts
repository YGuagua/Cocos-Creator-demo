import { _decorator, Animation } from "cc";
import EventManager from "../../Runtime/EventManager";
import { EVENT_ENUM, PARAMS_NAME_ENUM } from "../../Enums";
import {
  getInitParamsNumber,
  getInitParamsTrigger,
  StateMachine,
} from "../../Base/StateMachine";
import IdleSubStateMachine from "./IdleSubStateMachine";
import DeathSubStateMachine from "./DeathSubStateMachine";

const { ccclass } = _decorator;

@ccclass("IronSkeletonStateMachine")
export class IronSkeletonStateMachine extends StateMachine {
  async init() {
    this.animationComponent = this.addComponent(Animation);
    this.initParams();
    this.initStateMachines();
    this.initAnimationEvent();

    await Promise.all(this.waitingList);
  }
  initParams() {
    this.params.set(PARAMS_NAME_ENUM.IDLE, getInitParamsTrigger());
    this.params.set(PARAMS_NAME_ENUM.DIRECTION, getInitParamsNumber());
    this.params.set(PARAMS_NAME_ENUM.DEATH, getInitParamsTrigger());
  }

  initStateMachines() {
    this.stateMachines.set(
      PARAMS_NAME_ENUM.IDLE,
      new IdleSubStateMachine(this)
    );
    this.stateMachines.set(
      PARAMS_NAME_ENUM.DEATH,
      new DeathSubStateMachine(this)
    );
  }

  initAnimationEvent() {
    this.animationComponent.on(Animation.EventType.FINISHED, () => {
      const name = this.animationComponent.defaultClip.name;
      if (name.includes("death")) {
        EventManager.Instance.emit(EVENT_ENUM.DOOR_OPEN);
      }
    });
  }

  run() {
    switch (this.currentState) {
      case this.stateMachines.get(PARAMS_NAME_ENUM.IDLE):
      case this.stateMachines.get(PARAMS_NAME_ENUM.DEATH):
        if (this.params.get(PARAMS_NAME_ENUM.IDLE)?.value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.IDLE);
        } else if (this.params.get(PARAMS_NAME_ENUM.DEATH)?.value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.DEATH);
        } else {
          this.currentState = this.currentState;
        }
        break;
      default:
        this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.IDLE);
    }
  }
}
