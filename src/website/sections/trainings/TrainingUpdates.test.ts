import { describe, expect, it } from "vitest";
import { getTrainingPreview } from "./TrainingUpdates";

describe("getTrainingPreview", () => {
  it("uses the concise introduction before the full description", () => {
    expect(
      getTrainingPreview({
        shortDescription: "A concise programme introduction.",
        description: "The complete programme description.",
      }),
    ).toBe("A concise programme introduction.");
  });

  it("limits a long fallback description to a readable excerpt", () => {
    const description = "Programme content ".repeat(30);
    const preview = getTrainingPreview({
      shortDescription: "",
      description,
    });

    expect(preview.length).toBeLessThan(description.length);
    expect(preview.endsWith("…")).toBe(true);
    expect(description.startsWith(preview.slice(0, -1))).toBe(true);
  });
});
