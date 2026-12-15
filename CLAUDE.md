# Good News Globe

React 18 + TypeScript + Vite, shadcn/ui, Tailwind, Vitest. Serverless handler in `api/`.

## Working rules
- Create a new branch for each task. Never work on `main`.
- Plan before coding and wait for approval.
- Do not commit, push or merge. Give the commands; the user runs them.
- Before saying a task is done, run `npm run check` and `npm run build` and show the result.
- Only change what the task needs. Mention unrelated problems, do not fix them.

## Coding rules
- No `!!`; use an explicit comparison or `Boolean(value)`.
- No `any`; no inline `style` attributes (use Tailwind classes).
- Guard clauses over nesting; no `else` after `return`.
- Clean up listeners, timers and subscriptions.
- Never commit `.env` / `.env.local` or API keys. The NewsAPI key belongs in env vars only.
- Tests live next to the code (`*.test.ts(x)`); new behavior gets a test.
