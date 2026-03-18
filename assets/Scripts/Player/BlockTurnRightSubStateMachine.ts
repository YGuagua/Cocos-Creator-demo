import { StateMachine } from "../../Base/StateMachine";
import DirectionSubStateMachine from "../../Base/DirectionSubStateMachine";
import { DIRECTION_ENUM } from "../../Enums";
import State from "../../Base/State";

const BASE_URL = "texture/player/blockturnright";

export default class BlockTurnRightSubStateMachine extends DirectionSubStateMachine {
  init(): void {
    // no-op
  }

  constructor(fsm: StateMachine) {
    super(fsm);
    this.stateMachines.set(
      DIRECTION_ENUM.TOP,
      new State(fsm, `${BASE_URL}/top`)
    );
    this.stateMachines.set(
      DIRECTION_ENUM.BOTTOM,
      new State(fsm, `${BASE_URL}/bottom`)
    );
    this.stateMachines.set(
      DIRECTION_ENUM.LEFT,
      new State(fsm, `${BASE_URL}/left`)
    );
    this.stateMachines.set(
      DIRECTION_ENUM.RIGHT,
      new State(fsm, `${BASE_URL}/right`)
    );
  }
}
