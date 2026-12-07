import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { reactive } from "vue";
import PreviewPane from "./PreviewPane.vue";
import DesignPane from "./DesignPane.vue";
import { scenarios } from "../scenarios";
import type { ProbeResult } from "../preview/status";

type Pane = typeof PreviewPane | typeof DesignPane;
const mountPane = (pane: Pane, probe: ProbeResult, restartRequested = false) => {
  const store = reactive({ restartRequested });
  return { store, w: mount(pane, { props: { probe, store } }) };
};
const byId = (id: string) => scenarios.find((s) => s.id === id)!;
// What a user reads and can click in the pane body: no fallback value, so two panes cannot match by default.
const shown = (w: ReturnType<typeof mount>) => {
  const s = w.find(".status");
  return {
    running: w.find(".frame").exists(),
    title: s.exists() ? s.find(".title").text() : null,
    detail: s.exists() && s.find(".detail").exists() ? s.find(".detail").text() : null,
    buttons: s.exists() ? s.findAll("button").map((b) => b.text()) : [],
  };
};

// Written first: the preview pane's text and buttons, as literal strings. In a real repository these
// would be today's behaviour, pinned before any logic is extracted, so the extraction cannot change it.
const pinned: Record<string, ReturnType<typeof shown>> = {
  starting: { running: false, title: "Preview service is starting in devbox", detail: null, buttons: [] },
  "long-wait": { running: false, title: "Preview service is starting in devbox", detail: "This is taking longer than usual.", buttons: ["Retry"] },
  restarting: { running: false, title: "Restarting the dev server", detail: "This usually takes a few seconds.", buttons: [] },
  failed: { running: false, title: "The dev server failed to start", detail: "Error: listen EADDRINUSE: address already in use :::5173", buttons: ["Restart dev server"] },
  "no-access": { running: false, title: "You don't have access to this devbox", detail: "Ask the workspace owner to share it with you.", buttons: [] },
  ready: { running: true, title: null, detail: null, buttons: [] },
};

describe("the preview pane's behaviour is pinned", () => {
  for (const s of scenarios) {
    it(`${s.label}: exact text and buttons`, () => {
      expect(shown(mountPane(PreviewPane, s.probe, s.store.restartRequested).w)).toEqual(pinned[s.id]);
    });
  }
});

describe("the design pane matches the pinned preview pane", () => {
  for (const s of scenarios) {
    it(`${s.label}: same text and buttons for the same probe result and store state`, () => {
      expect(shown(mountPane(DesignPane, s.probe, s.store.restartRequested).w)).toEqual(pinned[s.id]);
    });
  }
});

describe("restart and retry", () => {
  for (const [name, pane] of [["preview", PreviewPane], ["design", DesignPane]] as const) {
    it(`a restart click in the ${name} pane asks for one restart and shows restarting`, async () => {
      const { w, store } = mountPane(pane, byId("failed").probe);
      await w.find(".status button").trigger("click");
      expect(w.emitted("restart")).toHaveLength(1);
      expect(store.restartRequested).toBe(true);
      expect(shown(w)).toEqual(pinned.restarting);
      // The button is gone while restarting, so a second click cannot ask again.
      expect(w.findAll(".status button")).toHaveLength(0);
    });

    it(`a restart that fails again shows the new error and the restart button again (${name} pane)`, async () => {
      const { w, store } = mountPane(pane, byId("failed").probe);
      await w.find(".status button").trigger("click");
      await w.setProps({ probe: { kind: "failed", message: "Error: second failure" } });
      expect(store.restartRequested).toBe(false);
      expect(shown(w)).toEqual({ running: false, title: "The dev server failed to start", detail: "Error: second failure", buttons: ["Restart dev server"] });
    });
  }

  it("a restart that succeeds shows the running app", async () => {
    const { w, store } = mountPane(DesignPane, byId("failed").probe);
    await w.find(".status button").trigger("click");
    await w.setProps({ probe: { kind: "pending", waitedMs: 0 } });
    expect(shown(w).title).toBe("Restarting the dev server");
    await w.setProps({ probe: { kind: "ready" } });
    expect(store.restartRequested).toBe(false);
    expect(shown(w)).toEqual(pinned.ready);
  });

  it("a restart that hangs offers a retry instead of waiting for good", async () => {
    const { w } = mountPane(DesignPane, { kind: "pending", waitedMs: 45_000 }, true);
    expect(shown(w)).toEqual({ running: false, title: "Restarting the dev server", detail: "This is taking longer than usual.", buttons: ["Retry"] });
  });

  it("a retry click asks for a retry and does not ask for a restart", async () => {
    const { w, store } = mountPane(DesignPane, byId("long-wait").probe);
    await w.find(".status button").trigger("click");
    expect(w.emitted("retry")).toHaveLength(1);
    expect(w.emitted("restart")).toBeUndefined();
    expect(store.restartRequested).toBe(false);
  });

  it("no access offers no button", () => {
    expect(mountPane(DesignPane, byId("no-access").probe).w.findAll(".status button")).toHaveLength(0);
  });
});
