import { API_BASE_URL } from "~/utilities/apiBaseUrl";
import { refreshSession } from "~/utilities/refreshSession";
import { clearTokens, setTokens } from "~/redux/features/auth/tokenSlice";
import { logout } from "~/redux/features/auth/authSlice";

const triggerBlobDownload = (url, filename) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export async function downloadAuthenticatedFile({
  path,
  filename,
  accessToken,
  dispatch,
  openInNewTab = false,
  mimeType = "application/pdf",
}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const requestUrl = `${API_BASE_URL}${normalizedPath}`;

  const executeFetch = (token) =>
    fetch(requestUrl, {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

  let response = await executeFetch(accessToken);

  if (response.status === 401) {
    const refreshed = await refreshSession(API_BASE_URL);
    if (refreshed?.accessToken) {
      if (dispatch) {
        dispatch(setTokens(refreshed));
      }
      response = await executeFetch(refreshed.accessToken);
    } else if (dispatch) {
      dispatch(clearTokens());
      dispatch(logout());
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const payload = await response.json();
        message = payload?.message || message;
      } else {
        const text = await response.text();
        if (text) message = text.slice(0, 200);
      }
    } catch {
      // keep default status message
    }
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  const rawBlob = await response.blob();
  if (!rawBlob || rawBlob.size === 0) {
    throw new Error("The downloaded file was empty.");
  }

  const blob = mimeType ? new Blob([rawBlob], { type: mimeType }) : rawBlob;
  const blobUrl = window.URL.createObjectURL(blob);

  if (openInNewTab) {
    const opened = window.open(blobUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      triggerBlobDownload(blobUrl, filename);
    }
  } else {
    triggerBlobDownload(blobUrl, filename);
  }

  window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60_000);
}
