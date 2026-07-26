import { WorkflowEngine } from "./core/engine.js";
import {
  inputHandler,
  httpHandler,
  transformHandler,
  outputHandler,
} from "./steps/handlers.js";

export function createEngine(): WorkflowEngine {
  const engine = new WorkflowEngine();
  engine.registerStepHandler("input", inputHandler);
  engine.registerStepHandler("http", httpHandler);
  engine.registerStepHandler("transform", transformHandler);
  engine.registerStepHandler("output", outputHandler);
  return engine;
}

export { WorkflowEngine } from "./core/engine.js";
export * from "./types/index.js";
export { resolvePath } from "./steps/handlers.js";