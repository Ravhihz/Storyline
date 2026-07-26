export interface Step {
  type: string;
  [key: string]: any; // step-specific config, e.g. url, mapping, prompt
}

export interface Workflow {
  name: string;
  steps: Step[];
}

export interface ExecutionContext {
  payload: any;      // current data flowing through the pipeline
  stepIndex: number;
  workflow: Workflow;
}

export type StepHandlerFn = (
  step: Step,
  context: ExecutionContext
) => Promise<any> | any;

export interface LogEntry {
  stepIndex: number;
  stepType: string;
  startTime: number;
  duration: number;
  status: "success" | "failure";
}

export type ExecutionResult =
  | {
      status: "success";
      data: any;
      logs: LogEntry[];
    }
  | {
      status: "error";
      stepIndex: number;
      stepType: string;
      message: string;
      logs: LogEntry[];
    };