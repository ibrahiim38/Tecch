/**
 * Extracts a YouTube video ID from standard watch, share, or embed URLs
 * and returns a privacy-enhanced embed URL.
 */
export function getYouTubeEmbedUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl.trim());
    let videoId: string | null = null;

    if (url.hostname === "youtu.be") {
      videoId = url.pathname.replace("/", "").split("/")[0] || null;
    } else if (
      url.hostname.endsWith("youtube.com") ||
      url.hostname.endsWith("youtube-nocookie.com")
    ) {
      if (url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.split("/embed/")[1]?.split("/")[0] || null;
      } else if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}
