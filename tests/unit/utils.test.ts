import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("combina clases", () => {
    expect(cn("px-2", "text-sm")).toBe("px-2 text-sm");
  });

  it("resuelve conflictos de Tailwind usando la última clase", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("ignora valores falsy", () => {
    expect(cn("text-navy", false && "hidden", undefined, null)).toBe("text-navy");
  });
});
