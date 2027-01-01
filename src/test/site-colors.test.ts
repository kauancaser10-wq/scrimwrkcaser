import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  applySiteColor,
  isSiteColorId,
  readSiteColor,
  SITE_COLOR_KEY,
  SITE_COLORS,
} from "@/lib/site-colors";

describe("site color preferences", () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    });
    document.documentElement.removeAttribute("style");
  });

  afterEach(() => {
    storage.clear();
    document.documentElement.removeAttribute("style");
  });

  it("keeps the original blue palette as the default example", () => {
    expect(readSiteColor()).toBe("blue");
    expect(isSiteColorId("violet")).toBe(true);
    expect(isSiteColorId("unknown")).toBe(false);
    expect(SITE_COLORS[0]?.name).toBe("Azul original");
  });

  it("applies and restores the chosen primary and highlight colors", () => {
    window.localStorage.setItem(SITE_COLOR_KEY, "emerald");
    const emerald = SITE_COLORS.find((color) => color.id === "emerald");
    expect(emerald).toBeDefined();
    if (!emerald) throw new Error("Esmeralda não está disponível.");

    applySiteColor("emerald");
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe(emerald.primary);
    expect(document.documentElement.style.getPropertyValue("--ring")).toBe(emerald.primary);
    expect(document.documentElement.style.getPropertyValue("--side-blue")).toBe(emerald.sideBlue);
    expect(document.documentElement.style.getPropertyValue("--background")).toBe(
      emerald.background,
    );
    expect(document.documentElement.style.getPropertyValue("--card")).toBe(emerald.card);
    expect(document.documentElement.style.getPropertyValue("--card-hover")).toBe(emerald.cardHover);
    expect(document.documentElement.style.getPropertyValue("--border")).toBe(emerald.border);
    expect(document.documentElement.style.getPropertyValue("--input")).toBe(emerald.border);
    expect(document.documentElement.style.getPropertyValue("--muted-foreground")).toBe(
      emerald.mutedForeground,
    );

    window.localStorage.setItem(SITE_COLOR_KEY, "not-a-color");
    expect(readSiteColor()).toBe("blue");
  });
});
