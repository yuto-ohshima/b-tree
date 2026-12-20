import type { StateMachine as _StateMachine } from "./state-machine";
import { Step } from "./step";

export namespace Workflow {
  export namespace StateMachine {
    export type RemoveNode = _StateMachine.RemoveNode;
  }
}

export const Workflow = { Step } as const;
