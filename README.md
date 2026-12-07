# Pane states: two panes, one status source

A small working sample in Vue 3, TypeScript and Vitest. Two panes show the status of a live preview. Both read one composable, so their text and buttons always match.

- `src/preview/status.ts`: `describePreview(probe, store)`, one pure function that decides the state, text and button.
- `src/preview/usePreviewStatus.ts`: the composable both panes use, with one restart action.
- `src/panes/`: the preview pane, the design pane, and the design pane as it behaved before, for comparison.
- `src/panes/panes.test.ts`: 20 component tests. The preview pane's text and buttons are pinned first with literal strings, one test per state. The design pane must then equal the same strings for the same probe result and store state. The rest cover the restart click in each pane, a restart that fails again, one that succeeds, one that hangs, and the retry click.

```bash
pnpm install
pnpm test
pnpm dev
```

Everything here is mocked. No real workspace, devbox or user is involved.

## Pages

- **Try it** (`#/`): pick a mocked probe result; the preview pane, the design pane and the design pane as it behaved before sit side by side. Below: the exit criteria with where each one is shown, and the shared code.
- **Every state** (`#/states`): one row per state, both panes, for screenshots.

Tests run on every push (`.github/workflows/test.yml`).

## Assumptions

- This is built without the real codebase. The shapes of the probe result and the store are my guess.
- Only the text "Preview service is starting in devbox" comes from the task description. The other texts stand in for the preview pane's real ones.
- In a real codebase `restart` and `retry` would be the store's existing actions, called from the composable. Here each pane passes them in.
- Whether an existing pane's behaviour is unchanged cannot be shown without its code. The approach is the first test block: pin today's behaviour with literal strings, then extract.
