const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtu.be"]);
const INVALID_YOUTUBE_URL = "Enter a valid YouTube video URL or 11-character video ID.";

export function extractYouTubeVideoId(value: string): string {
  const input = value.trim();
  if (YOUTUBE_ID_PATTERN.test(input)) return input;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new Error(INVALID_YOUTUBE_URL);
  }

  if (
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    !YOUTUBE_HOSTS.has(url.hostname.toLowerCase())
  ) {
    throw new Error(INVALID_YOUTUBE_URL);
  }

  const hostname = url.hostname.toLowerCase();
  let videoId = "";
  if (hostname === "youtu.be" || hostname === "www.youtu.be") {
    const segments = url.pathname.split("/").filter(Boolean);
    if (segments.length === 1) videoId = segments[0];
  } else if (url.pathname === "/watch") {
    videoId = url.searchParams.get("v") ?? "";
  } else {
    const segments = url.pathname.split("/").filter(Boolean);
    if (
      segments.length === 2 &&
      (segments[0] === "embed" || segments[0] === "shorts")
    ) {
      videoId = segments[1];
    }
  }

  if (!YOUTUBE_ID_PATTERN.test(videoId)) {
    throw new Error(INVALID_YOUTUBE_URL);
  }
  return videoId;
}

export function buildYouTubeEmbedUrl(videoId: string): string {
  const id = extractYouTubeVideoId(videoId);
  return `https://www.youtube.com/embed/${id}`;
}
