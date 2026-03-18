import { StateMachine } from "../../Base/StateMachine";
import DirectionSubStateMachine from "../../Base/DirectionSubStateMachine";
import {
  DIRECTION_ENUM,
  PARAMS_NAME_ENUM,
  SPIKE_COUNT_ENUM,
  SPIKES_COUNT_MAP_NUMBER_ENUM,
} from "../../Enums";
import State from "../../Base/State";
import { SubStateMachine } from "../../Base/SubStateMachine";
import SpikesSubStateMachine from "./SpikesSubStateMachine";

const BASE_URL = "texture/spikes/spikesfour";

export default class SpikesFourSubStateMachine extends SpikesSubStateMachine {
  init(): void {
    // no-op
  }

  constructor(fsm: StateMachine) {
    super(fsm);
    this.stateMachines.set(
      SPIKE_COUNT_ENUM.ZERO,
      new State(fsm, `${BASE_URL}/zero`)
    );
    this.stateMachines.set(
      SPIKE_COUNT_ENUM.ONE,
      new State(fsm, `${BASE_URL}/one`)
    );
    this.stateMachines.set(
      SPIKE_COUNT_ENUM.TWO,
      new State(fsm, `${BASE_URL}/two`)
    );
    this.stateMachines.set(
      SPIKE_COUNT_ENUM.THREE,
      new State(fsm, `${BASE_URL}/three`)
    );
    this.stateMachines.set(
      SPIKE_COUNT_ENUM.FOUR,
      new State(fsm, `${BASE_URL}/four`)
    );
    this.stateMachines.set(
      SPIKE_COUNT_ENUM.FIVE,
      new State(fsm, `${BASE_URL}/five`)
    );
  }
}
