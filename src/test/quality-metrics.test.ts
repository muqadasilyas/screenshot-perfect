import { describe, expect, it } from "vitest";

import { summarizeTestResults, type TestCase } from "@/data/mock-data";

describe("test result summary", () => {
  it("calculates pass rate from executed cases and excludes cases not yet run", () => {
    const cases = ["Passed", "Passed", "Failed", "Blocked", "Not Run"].map((lastStatus, index) => ({
      id: `TC-${index}`,
      lastStatus,
    })) as TestCase[];

    expect(summarizeTestResults(cases)).toEqual({ total: 5, passed: 2, failed: 1, blocked: 1, notRun: 1, passRate: 50 });
  });

  it("returns zero when no test case has been executed", () => {
    expect(summarizeTestResults([{ id: "TC-1", lastStatus: "Not Run" } as TestCase]).passRate).toBe(0);
  });
});