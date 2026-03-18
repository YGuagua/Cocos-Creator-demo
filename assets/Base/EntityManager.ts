import { _decorator, Component, Sprite, UITransform } from "cc";
import {
  DIRECTION_ENUM,
  DIRECTION_ORDER_ENUM,
  ENTITY_STATE_ENUM,
  ENTITY_TYPE_ENUM,
  PARAMS_NAME_ENUM,
} from "db://assets/Enums";
import { TILE_HEIGHT, TILE_WIDTH } from "db://assets/Scripts/Tile/TileManager";
import { PlayerStateMachine } from "db://assets/Scripts/Player/PlayerStateMachine";
import { IEntity } from "db://assets/Levels";
import { StateMachine } from "./StateMachine";
import { randomByLen } from "../Utils";
const { ccclass } = _decorator;

@ccclass("EntityManager")
export class EntityManager extends Component {
  id: string = randomByLen(12);
  x: number = 0;
  y: number = 0;
  fsm: StateMachine;
  private _direction: DIRECTION_ENUM;
  private _state: ENTITY_STATE_ENUM;
  type: ENTITY_TYPE_ENUM;
  static Instance: any;

  get direction() {
    return this._direction;
  }

  set direction(newDirection) {
    this._direction = newDirection;
    this.fsm.setParams(
      PARAMS_NAME_ENUM.DIRECTION,
      DIRECTION_ORDER_ENUM[this._direction]
    );
  }

  get state() {
    return this._state;
  }

  set state(newState) {
    this._state = newState;
    this.fsm.setParams(this._state, true);
  }

  async init(params: IEntity) {
    const sprite = this.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;

    const transform = this.getComponent(UITransform);
    transform.setContentSize(TILE_WIDTH * 4, TILE_HEIGHT * 4);

    this.x = params.x;
    this.y = params.y;

    this.direction = params.direction;
    this.state = params.state;
  }

  update() {
    this.node.setPosition(
      this.x * TILE_WIDTH - TILE_WIDTH * 1.5,
      -this.y * TILE_HEIGHT + 1.5 * TILE_HEIGHT
    );
  }

  onDestroy() {
    // Subclasses may extend cleanup through super.onDestroy().
  }
}
