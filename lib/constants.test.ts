import { describe, expect, it } from "vitest";
import { styleFor, tagStyle, TYPE_STYLES } from "./constants";

describe("styleFor", () => {
  it("returns the matching type style", () => {
    expect(styleFor("database")).toBe(TYPE_STYLES.database);
  });
  it("falls back to external for unknown types", () => {
    expect(styleFor("not-a-type")).toBe(TYPE_STYLES.external);
  });
});

describe("tagStyle", () => {
  it("is deterministic for the same tag", () => {
    expect(tagStyle("redis")).toEqual(tagStyle("redis"));
  });
  it("returns a background + color pair", () => {
    const s = tagStyle("postgres");
    expect(s).toHaveProperty("background");
    expect(s).toHaveProperty("color");
  });
});
