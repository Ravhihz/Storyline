import type { Step, ExecutionContext } from "../types/index.js";

// resolves a simple dot-path like "$.data.items.length" against an object
function resolvePath(payload: any, path: string): any {
  if (!path.startsWith("$.")) {
    throw new Error(`Invalid path "${path}" — must start with "$."`);
  }

  const keys = path.slice(2).split(".");
  let current = payload;

  for (const key of keys) {
    if (current == null) return undefined;
    current = current[key];
  }

  return current;
}

export const inputHandler = (step: Step, context: ExecutionContext) => {
  return context.payload;
};

export const httpHandler = async (step: Step, context: ExecutionContext) => {
  const { url, method = "GET", headers, body } = step;

  if (!url) throw new Error(`"http" step requires a "url"`);

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    throw new Error(`HTTP request failed: ${res.status} ${res.statusText}`);
  }

  return res.json();
};

export const transformHandler = (step: Step, context: ExecutionContext) => {
  const { mapping } = step;

  if (!mapping || typeof mapping !== "object") {
    throw new Error(`"transform" step requires a "mapping" object`);
  }

  const result: Record<string, any> = {};
  for (const key of Object.keys(mapping)) {
    result[key] = resolvePath(context.payload, mapping[key]);
  }

  return result;
};

export const outputHandler = (step: Step, context: ExecutionContext) => {
  const { format } = step;

  if (!format) return context.payload;

  const result: Record<string, any> = {};
  for (const key of Object.keys(format)) {
    result[key] = resolvePath(context.payload, format[key]);
  }
  return result;
};

// exported so it's testable in isolation
export { resolvePath };