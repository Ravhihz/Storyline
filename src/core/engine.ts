import type {
  Workflow,
  Step,
  StepHandlerFn,
  ExecutionContext,
  ExecutionResult,
  LogEntry,
} from "../types/index.js";

export class WorkflowEngine {
  private handlers = new Map<string, StepHandlerFn>();

  registerStepHandler(type: string, handlerFn: StepHandlerFn): void {
    this.handlers.set(type, handlerFn);
  }

  async runWorkflow(workflow: Workflow, initialInput: any): Promise<ExecutionResult> {
    const logs: LogEntry[] = [];
    let payload = initialInput;

    for (let i = 0; i < workflow.steps.length; i++) {
      const step = workflow.steps[i];
      const handler = this.handlers.get(step.type);
      const startTime = Date.now();

      if (!handler) {
        logs.push({
          stepIndex: i,
          stepType: step.type,
          startTime,
          duration: Date.now() - startTime,
          status: "failure",
        });
        return {
          status: "error",
          stepIndex: i,
          stepType: step.type,
          message: `No handler registered for step type "${step.type}"`,
          logs,
        };
      }

      const context: ExecutionContext = { payload, stepIndex: i, workflow };

      try {
        payload = await handler(step, context);
        logs.push({
          stepIndex: i,
          stepType: step.type,
          startTime,
          duration: Date.now() - startTime,
          status: "success",
        });
      } catch (err) {
        logs.push({
          stepIndex: i,
          stepType: step.type,
          startTime,
          duration: Date.now() - startTime,
          status: "failure",
        });
        return {
          status: "error",
          stepIndex: i,
          stepType: step.type,
          message: err instanceof Error ? err.message : String(err),
          logs,
        };
      }
    }

    return { status: "success", data: payload, logs };
  }
}