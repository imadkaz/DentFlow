/**
 * Where the tokens live.
 * - access token: memory only (lost on reload, restored through the refresh token)
 * - refresh token + chosen clinic: localStorage (shared by tabs)
 * Every storage access is guarded: it can throw in private windows.
 */
const REFRESH_KEY = 'df.refresh';
const CLINIC_KEY = 'df.clinic';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: session lasts until reload */
  }
}

let accessToken: string | null = null;
const listeners = new Set<() => void>();

export const sessionStore = {
  getAccessToken: () => accessToken,
  getRefreshToken: () => read(REFRESH_KEY),
  getClinicId: () => read(CLINIC_KEY),

  setTokens(tokens: { accessToken: string; refreshToken: string }) {
    accessToken = tokens.accessToken;
    write(REFRESH_KEY, tokens.refreshToken);
  },
  setClinicId(clinicId: string | null) {
    write(CLINIC_KEY, clinicId);
  },
  clear() {
    accessToken = null;
    write(REFRESH_KEY, null);
    write(CLINIC_KEY, null);
    listeners.forEach((l) => l());
  },
  /** Called when the session ended because a refresh failed. */
  onCleared(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
