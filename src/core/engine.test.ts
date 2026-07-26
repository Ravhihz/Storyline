import { describe, it, expect } from "vitest";
import { WorkflowEngine } from "./engine.js";
import type { Workflow } from "../types/index.js";

describe("WorkflowEngine", () => {
  it("runs a happy-path workflow and returns success", async () => {
    const engine = new WorkflowEngine();
    engine.registerStepHandler("double", (_step, ctx) => ctx.payload * 2);

    const workflow: Workflow = {
      name: "double twice",
      steps: [{ type: "double" }, { type: "double" }],
    };

    const result = await engine.runWorkflow(workflow, 5);

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.data).toBe(20);
      expect(result.logs).toHaveLength(2);
      expect(result.logs[0].status).toBe("success");
    }
  });

  it("fails with a clear message when step type has no registered handler", async () => {
    const engine = new WorkflowEngine();

    const workflow: Workflow = {
      name: "unknown step",
      steps: [{ type: "ghost" }],
    };

    const result = await engine.runWorkflow(workflow, {});

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.stepIndex).toBe(0);
      expect(result.stepType).toBe("ghost");
      expect(result.message).toContain("ghost");
    }
  });

  it("stops the pipeline and returns error when a handler throws mid-pipeline", async () => {
    const engine = new WorkflowEngine();
    engine.registerStepHandler("ok", (_step, ctx) => ctx.payload);
    engine.registerStepHandler("boom", () => {
      throw new Error("something broke");
    });

    const workflow: Workflow = {
      name: "fails on second step",
      steps: [{ type: "ok" }, { type: "boom" }, { type: "ok" }],
    };

    const result = await engine.runWorkflow(workflow, "start");

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.stepIndex).toBe(1);
      expect(result.stepType).toBe("boom");
      expect(result.message).toBe("something broke");
      expect(result.logs).toHaveLength(2); // step 0 success + step 1 failure logged
    }
  });

  it("allows registering a custom handler (e.g. a fake ai step) without touching core", async () => {
    const engine = new WorkflowEngine();
    engine.registerStepHandler("ai", (step) => {
      return `[mocked ai response for prompt: ${step.prompt}]`;
    });

    const workflow: Workflow = {
      name: "custom ai step",
      steps: [{ type: "ai", prompt: "say hi" }],
    };

    const result = await engine.runWorkflow(workflow, null);

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.data).toBe("[mocked ai response for prompt: say hi]");
    }
  });
});