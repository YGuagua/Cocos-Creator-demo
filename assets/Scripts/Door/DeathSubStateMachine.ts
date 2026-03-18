import { StateMachine } from "../../Base/StateMachine";
import DirectionSubStateMachine from "../../Base/DirectionSubStateMachine";
import { DIRECTION_ENUM } from "../../Enums";
import State from "../../Base/State";

const BASE_URL = "texture/door/death";

export default class DeathSubStateMachine extends DirectionSubStateMachine {
  init(): void {
    // no-opzz
  }

  constructor(fsm: StateMachine) {
    super(fsm);
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}`));
    this.stateMachines.set(
      DIRECTION_ENUM.BOTTOM,
      new State(fsm, `${BASE_URL}`)
    );
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}`));
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}`));
  }
}
