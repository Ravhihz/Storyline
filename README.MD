# Storyline

Pipeline-based workflow engine buat Node.js/TypeScript. Definisiin workflow sebagai steps sequential, tiap step nerima output dari step sebelumnya sebagai input.

## Fitur

- Execute workflow yang didefinisikan sebagai JSON/JS object
- Async-first — semua step handler bisa async
- 4 built-in step: `input`, `http`, `transform`, `output`
- Extensible — register step type custom sendiri lewat `registerStepHandler`
- Logging per step (durasi, status) buat debugging
- ESM & CJS support, full TypeScript types

## Tech Stack

- TypeScript
- tsup (bundler, ESM+CJS+d.ts output)
- Vitest (testing)

## Install

```cmd
npm install storyline
```

## Cara Pakai

```typescript
import { createEngine } from "storyline";

const engine = createEngine();

const workflow = {
  name: "Fetch and transform",
  steps: [
    { type: "input" },
    { type: "http", url: "https://api.example.com/data" },
    { type: "transform", mapping: { title: "$.title", count: "$.items.length" } },
    { type: "output" },
  ],
};

const result = await engine.runWorkflow(workflow, null);

if (result.status === "success") {
  console.log(result.data);
} else {
  console.error(`Failed at step ${result.stepIndex} (${result.stepType}): ${result.message}`);
}
```

## Built-in Steps

| Type | Config | Deskripsi |
|---|---|---|
| `input` | - | Passthrough, return payload apa adanya |
| `http` | `url`, `method?`, `headers?`, `body?` | Fetch beneran, return JSON response |
| `transform` | `mapping: { key: "$.path" }` | Map payload ke bentuk baru pakai dot-path |
| `output` | `format?: { key: "$.path" }` | Step terakhir, format final atau passthrough |

## Custom Step Handler

Step type di luar 4 built-in di atas gak ada di dalam package — kamu daftarin sendiri. Ini contohnya bikin step `ai` (misalnya connect ke OpenAI/Claude API sendiri):

```typescript
import { WorkflowEngine } from "storyline";

const engine = new WorkflowEngine();
engine.registerStepHandler("input", (step, ctx) => ctx.payload);
engine.registerStepHandler("ai", async (step, ctx) => {
  // panggil API AI pilihan kamu di sini
  return `AI response for: ${step.prompt}`;
});

const result = await engine.runWorkflow(
  { name: "ai demo", steps: [{ type: "input" }, { type: "ai", prompt: "summarize this" }] },
  "some text"
);
```

Kalau step type belum di-register, `runWorkflow` langsung return error dengan `stepIndex` dan `stepType` yang jelas — gak silent-skip.

## Path Resolver

`transform` dan `output` (kalau pakai `format`) resolve path dengan notasi `$.` — contoh `$.user.address.city`. Sengaja gak pakai `eval`/`new Function` biar aman dari arbitrary code execution; cuma dot-notation, belum support array index kayak `items[0]`.

## Development

```cmd
npm install
npm run build
npm test
```