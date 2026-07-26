import { describe, it, expect } from "vitest";
import { resolvePath, transformHandler, inputHandler, outputHandler } from "./handlers.js";
import type { ExecutionContext, Workflow } from "../types/index.js";

const fakeContext = (payload: any): ExecutionContext => ({
  payload,
  stepIndex: 0,
  workflow: { name: "test", steps: [] } as Workflow,
});

describe("resolvePath", () => {
  it("resolves nested dot paths", () => {
    const data = { user: { name: "Budi", address: { city: "Bandung" } } };
    expect(resolvePath(data, "$.user.name")).toBe("Budi");
    expect(resolvePath(data, "$.user.address.city")).toBe("Bandung");
  });

  it("returns undefined for missing paths instead of throwing", () => {
    const data = { user: { name: "Budi" } };
    expect(resolvePath(data, "$.user.age")).toBeUndefined();
  });

  it("throws if path doesn't start with $.", () => {
    expect(() => resolvePath({}, "user.name")).toThrow();
  });
});

describe("inputHandler", () => {
  it("passes payload through unchanged", () => {
    const ctx = fakeContext({ foo: "bar" });
    expect(inputHandler({ type: "input" }, ctx)).toEqual({ foo: "bar" });
  });
});

describe("transformHandler", () => {
  it("maps payload fields according to mapping config", () => {
    const ctx = fakeContext({ title: "Hello", items: [1, 2, 3] });
    const result = transformHandler(
      { type: "transform", mapping: { heading: "$.title", count: "$.items.length" } },
      ctx
    );
    expect(result).toEqual({ heading: "Hello", count: 3 });
  });

  it("throws if mapping is missing", () => {
    const ctx = fakeContext({});
    expect(() => transformHandler({ type: "transform" }, ctx)).toThrow();
  });
});

describe("outputHandler", () => {
  it("passes payload through when no format given", () => {
    const ctx = fakeContext({ result: 42 });
    expect(outputHandler({ type: "output" }, ctx)).toEqual({ result: 42 });
  });

  it("formats payload when format mapping given", () => {
    const ctx = fakeContext({ data: { value: 99 } });
    const result = outputHandler(
      { type: "output", format: { final: "$.data.value" } },
      ctx
    );
    expect(result).toEqual({ final: 99 });
  });
});