import {
  PARAMS_NAME_ENUM,
  SPIKES_COUNT_MAP_NUMBER_ENUM,
} from "../../Enums";
import { SubStateMachine } from "../../Base/SubStateMachine";

export default class SpikesSubStateMachine extends SubStateMachine {
  init(): void {
    throw new Error("Method not implemented.");
  }

  run() {
    const value = this.fsm.getParams(PARAMS_NAME_ENUM.SPIKES_CUR_COUNT);
    this.currentState = this.stateMachines.get(
      SPIKES_COUNT_MAP_NUMBER_ENUM[value as number]
    );
  }
}
