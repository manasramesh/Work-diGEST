import { describe, expect, it } from "vitest";
import { resolveRelativeDate } from "../src/date";

describe("resolveRelativeDate", () => {
  it("flags tomorrow as ambiguous", () => {
    const result = resolveRelativeDate("tomorrow");
    expect(result.ambiguous).toBe(true);
    expect(result.resolved).toContain("T");
  });

  it("flags next week as ambiguous", () => {
    const result = resolveRelativeDate("next week");
    expect(result.ambiguous).toBe(true);
    expect(result.resolved).toContain("->");
  });
});
