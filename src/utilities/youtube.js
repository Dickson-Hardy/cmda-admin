const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function isYouTubeUrl(url) {
  if (!url || typeof url !== "string") return false;
  return /(?:youtube\.com|youtu\.be|youtube-nocookie\.com)/i.test(url);
}

export function extractYouTubeVideoId(sourceUrl, slug) {
  const tryExtractFromString = (raw) => {
    if (!raw || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    if (YOUTUBE_ID_REGEX.test(trimmed)) {
      return trimmed;
    }

    try {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      const parsed = new URL(normalized);
      const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();

      if (host === "youtu.be") {
        const id = parsed.pathname.split("/").filter(Boolean)[0]?.split(/[&?#]/)[0];
        if (id && YOUTUBE_ID_REGEX.test(id)) return id;
      }

      if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
        const vParam = parsed.searchParams.get("v")?.split(/[&?#]/)[0];
        if (vParam && YOUTUBE_ID_REGEX.test(vParam)) return vParam;

        const parts = parsed.pathname.split("/").filter(Boolean);
        if (parts.length >= 2 && ["embed", "live", "shorts", "v"].includes(parts[0])) {
          const id = parts[1].split(/[&?#]/)[0];
          if (id && YOUTUBE_ID_REGEX.test(id)) return id;
        }
      }
    } catch {
      // fall through to regex extraction
    }

    const beforeQuery = trimmed.split(/[&?#]/)[0];
    if (YOUTUBE_ID_REGEX.test(beforeQuery)) {
      return beforeQuery;
    }

    const match = trimmed.match(/(?:v=|youtu\.be\/|\/embed\/|\/live\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
    if (match?.[1]) {
      return match[1];
    }

    return null;
  };

  return tryExtractFromString(sourceUrl) || tryExtractFromString(slug);
}

export function getYouTubeEmbedUrl(videoId) {
  if (!videoId) return "";
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1`;
}

export function getYouTubeWatchUrl(videoId, sourceUrl) {
  if (sourceUrl && isYouTubeUrl(sourceUrl)) return sourceUrl;
  if (videoId) return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  return "";
}
