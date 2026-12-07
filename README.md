# Pane states: two panes, one status source

A small working sample in Vue 3, TypeScript and Vitest. Two panes show the status of a live preview. Both read one composable, so their text and buttons always match.

- `src/preview/status.ts`: `describePreview(probe, store)`, one pure function that decides the state, text and button.
- `src/preview/usePreviewStatus.ts`: the composable both panes use, with one restart action.
- `src/panes/`: the preview pane, the design pane, and the design pane as it behaved before, for comparison.
- `src/panes/panes.test.ts`: component tests. Both panes are mounted with the same probe result and store state and must show the same text and buttons, for every state; plus the restart click.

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
