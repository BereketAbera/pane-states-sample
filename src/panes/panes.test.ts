import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { reactive } from "vue";
import PreviewPane from "./PreviewPane.vue";
import DesignPane from "./DesignPane.vue";
import { scenarios } from "../scenarios";

const shown = (w: ReturnType<typeof mount>) => {
  const s = w.find(".status");
  return s.exists() ? { text: s.text(), buttons: s.findAll("button").map((b) => b.text()) } : { text: "running", buttons: [] };
};

describe("preview pane and design pane", () => {
  for (const s of scenarios) {
    it(`show the same text and buttons when the probe says: ${s.label}`, () => {
      const a = mount(PreviewPane, { props: { probe: s.probe, store: reactive({ ...s.store }) } });
      const b = mount(DesignPane, { props: { probe: s.probe, store: reactive({ ...s.store }) } });
      expect(shown(b)).toEqual(shown(a));
    });
  }

  it("the design pane shows restarting, failed start and no access", () => {
    const text = (id: string) => {
      const s = scenarios.find((x) => x.id === id)!;
      return mount(DesignPane, { props: { probe: s.probe, store: reactive({ ...s.store }) } }).text();
    };
    expect(text("restarting")).toContain("Restarting the dev server");
    expect(text("failed")).toContain("The dev server failed to start");
    expect(text("failed")).toContain("EADDRINUSE");
    expect(text("no-access")).toContain("You don't have access to this devbox");
  });

  it("a restart click in the design pane asks for one restart and shows restarting", async () => {
    const s = scenarios.find((x) => x.id === "failed")!;
    const store = reactive({ restartRequested: false });
    const w = mount(DesignPane, { props: { probe: s.probe, store } });
    await w.find("button").trigger("click");
    expect(w.emitted("restart")).toHaveLength(1);
    expect(store.restartRequested).toBe(true);
    expect(w.text()).toContain("Restarting the dev server");
    expect(w.findAll(".status button")).toHaveLength(0);
  });

  it("no access offers no restart", () => {
    const s = scenarios.find((x) => x.id === "no-access")!;
    const w = mount(DesignPane, { props: { probe: s.probe, store: reactive({ ...s.store }) } });
    expect(w.findAll("button")).toHaveLength(0);
  });
});
