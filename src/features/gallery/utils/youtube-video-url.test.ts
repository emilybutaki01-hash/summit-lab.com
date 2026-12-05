import { describe, expect, it } from "vitest";
import { buildYouTubeEmbedUrl, extractYouTubeVideoId } from "./youtube-video-url";

describe("extractYouTubeVideoId", () => {
  it.each([
    "https://www.youtube.com/watch?v=abcdefghijk",
    "https://youtu.be/abcdefghijk",
    "https://www.youtube.com/embed/abcdefghijk",
    "https://www.youtube.com/shorts/abcdefghijk",
    "abcdefghijk",
  ])("extracts the ID from %s", (value) => {
    expect(extractYouTubeVideoId(value)).toBe("abcdefghijk");
  });

  it.each([
    "https://example.com/watch?v=abcdefghijk",
    "https://www.youtube.com/watch?v=short",
    "https://www.youtube.com/embed/abcdefghijk/extra",
    "not a YouTube URL",
  ])("rejects invalid input %s", (value) => {
    expect(() => extractYouTubeVideoId(value)).toThrow(
      "Enter a valid YouTube video URL or 11-character video ID.",
    );
  });
});

describe("buildYouTubeEmbedUrl", () => {
  it("builds the canonical embed URL from a validated ID", () => {
    expect(buildYouTubeEmbedUrl("abcdefghijk")).toBe(
      "https://www.youtube.com/embed/abcdefghijk",
    );
  });
});
