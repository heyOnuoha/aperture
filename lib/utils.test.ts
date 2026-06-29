import { describe, expect, it } from "vitest";
import { cn, isQuestion } from "./utils";

describe("cn", () => {
  it("de-duplicates conflicting Tailwind utilities (last wins)", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });
  it("drops falsy values", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c");
  });
});

describe("isQuestion", () => {
  it("treats interrogatives and trailing ? as questions", () => {
    expect(isQuestion("what is this")).toBe(true);
    expect(isQuestion("How do I add a gateway")).toBe(true);
    expect(isQuestion("walk me through the system")).toBe(true);
    expect(isQuestion("Is this scalable?")).toBe(true);
  });
  it("treats build instructions as non-questions", () => {
    expect(isQuestion("Add an API gateway and a cache")).toBe(false);
    expect(isQuestion("Build a ride-sharing backend")).toBe(false);
  });
});
