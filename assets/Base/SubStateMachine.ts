import State from "./State";
import { StateMachine } from "./StateMachine";

export abstract class SubStateMachine {
  private _currentState: State = null;
  stateMachines: Map<string, State> = new Map();

  constructor(public fsm: StateMachine) {}

  get currentState() {
    return this._currentState;
  }

  set currentState(newState) {
    this._currentState = newState;
    this._currentState.run();
  }

  abstract init(): void;
  abstract run(): void;
}
