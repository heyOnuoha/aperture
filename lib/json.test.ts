import { describe, expect, it } from "vitest";
import { extractHTML, extractJSON } from "./json";

describe("extractJSON", () => {
  it("parses clean JSON", () => {
    expect(extractJSON('{"a":1}')).toEqual({ a: 1 });
  });
  it("strips ```json fences", () => {
    expect(extractJSON('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });
  it("skips leading prose", () => {
    expect(extractJSON('Here is the diagram: {"a":1} — enjoy')).toEqual({ a: 1 });
  });
  it("repairs trailing commas", () => {
    expect(extractJSON('{"a":1,"b":2,}')).toEqual({ a: 1, b: 2 });
  });
  it("repairs truncated output by closing brackets", () => {
    expect(extractJSON('{"a":1,"b":[1,2')).toEqual({ a: 1, b: [1, 2] });
  });
  it("throws when there is no object", () => {
    expect(() => extractJSON("no json here")).toThrow();
  });
});

describe("extractHTML", () => {
  it("extracts a fenced document", () => {
    expect(extractHTML("```html\n<!doctype html><html></html>\n```")).toBe("<!doctype html><html></html>");
  });
  it("trims prose around the document", () => {
    expect(extractHTML("Sure!\n<html><body>hi</body></html>\nDone")).toBe("<html><body>hi</body></html>");
  });
});
